"use server";

import { revalidatePath } from "next/cache";

import { requireSubscribedOwnerUser } from "@/lib/auth/session";
import {
  decorAddonInputSchema,
  decorCustomizationOptionInputSchema,
  decorItemInputSchema,
  decorPackageSchema
} from "@/lib/schemas/admin";
import { createClient } from "@/lib/supabase/server";
import type { DecorPackage } from "@/types";

type SupabaseClient = Awaited<ReturnType<typeof createClient>>;

function getDecorActionErrorMessage(
  error: unknown,
  fallback: string,
  context: "decor-package" | "storage" = "decor-package"
) {
  if (!(error instanceof Error)) {
    return fallback;
  }

  if (error.message.toLowerCase().includes("row-level security")) {
    if (context === "storage") {
      return "Unable to upload decor image. Please confirm the latest decor storage policies have been applied in Supabase.";
    }

    return "Unable to save decor package. Please confirm the selected venue belongs to your owner account and the latest decor RLS migration has been applied.";
  }

  return error.message || fallback;
}

function parseJsonArray<T>(value: FormDataEntryValue | null): T[] {
  if (typeof value !== "string" || !value.trim()) {
    return [];
  }

  const parsed = JSON.parse(value);
  return Array.isArray(parsed) ? parsed : [];
}

function cleanOptional(value?: string | null) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function getDraftClientKey(value: unknown, fallback: number) {
  if (value && typeof value === "object" && "clientKey" in value) {
    const clientKey = (value as { clientKey?: unknown }).clientKey;
    if (typeof clientKey === "string" && clientKey.trim()) {
      return clientKey;
    }
  }

  return String(fallback);
}

function getFormImage(formData: FormData, name: string) {
  const file = formData.get(name);
  return file instanceof File && file.size > 0 ? file : null;
}

function mapDecorPackage(row: any): DecorPackage {
  return {
    id: row.id,
    venueId: row.venue_id,
    name: row.name,
    description: row.description ?? undefined,
    price: Number(row.price ?? row.base_price ?? 0),
    imageUrl: row.image_url ?? row.cover_image_url ?? undefined,
    themeType: row.theme_type ?? undefined,
    suitableEventType: row.suitable_event_type ?? undefined,
    basePrice: Number(row.base_price ?? row.price ?? 0),
    coverImageUrl: row.cover_image_url ?? row.image_url ?? undefined,
    shortDescription: row.short_description ?? row.description ?? undefined,
    status: row.status ?? "active",
    galleryImages: row.gallery_images ?? [],
    items: (row.items ?? [])
      .map((link: any) => ({
        id: link.id,
        packageId: link.package_id,
        itemId: link.item_id,
        displayOrder: link.display_order ?? 0,
        includedNote: link.included_note ?? undefined,
        item: {
          id: link.item?.id,
          venueId: link.item?.venue_id,
          name: link.item?.name,
          category: link.item?.category,
          description: link.item?.description ?? undefined,
          imageUrl: link.item?.image_url ?? undefined,
          isActive: link.item?.is_active ?? true,
          createdAt: link.item?.created_at
        }
      }))
      .filter((link: any) => link.item?.id)
      .sort((a: any, b: any) => a.displayOrder - b.displayOrder),
    addons: (row.addons ?? [])
      .map((link: any) => ({
        id: link.id,
        packageId: link.package_id,
        addonId: link.addon_id,
        displayOrder: link.display_order ?? 0,
        addon: {
          id: link.addon?.id,
          venueId: link.addon?.venue_id,
          name: link.addon?.name,
          category: link.addon?.category,
          description: link.addon?.description ?? undefined,
          extraPrice: Number(link.addon?.extra_price ?? 0),
          imageUrl: link.addon?.image_url ?? undefined,
          isActive: link.addon?.is_active ?? true,
          createdAt: link.addon?.created_at
        }
      }))
      .filter((link: any) => link.addon?.id)
      .sort((a: any, b: any) => a.displayOrder - b.displayOrder),
    customizationOptions: (row.customizationOptions ?? [])
      .map((option: any) => ({
        id: option.id,
        packageId: option.package_id,
        optionName: option.option_name,
        optionType: option.option_type,
        isRequired: option.is_required,
        displayOrder: option.display_order ?? 0,
        values: (option.values ?? [])
          .map((value: any) => ({
            id: value.id,
            optionId: value.option_id,
            valueLabel: value.value_label,
            priceDelta: Number(value.price_delta ?? 0),
            displayOrder: value.display_order ?? 0,
            isActive: value.is_active ?? true
          }))
          .sort((a: any, b: any) => a.displayOrder - b.displayOrder)
      }))
      .sort((a: any, b: any) => a.displayOrder - b.displayOrder),
    createdAt: row.created_at
  };
}

function mapLegacyDecorPackages(rows: any[]): DecorPackage[] {
  return rows.map((row) => mapDecorPackage({
    ...row,
    items: [],
    addons: [],
    customizationOptions: []
  }));
}

async function uploadDecorImage(
  supabase: SupabaseClient,
  ownerId: string,
  venueId: string,
  file: File
) {
  const fileExt = file.name.split(".").pop();
  const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
  const filePath = `${ownerId}/${venueId}/${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from("decor")
    .upload(filePath, file);

  if (uploadError) {
    if (!uploadError.message.includes("not found")) {
      throw new Error(getDecorActionErrorMessage(uploadError, uploadError.message, "storage"));
    }

    const { error: venueBucketError } = await supabase.storage
      .from("venues")
      .upload(filePath, file);

    if (venueBucketError) {
      throw new Error(getDecorActionErrorMessage(venueBucketError, venueBucketError.message, "storage"));
    }

    return supabase.storage.from("venues").getPublicUrl(filePath).data.publicUrl;
  }

  return supabase.storage.from("decor").getPublicUrl(filePath).data.publicUrl;
}

async function assertVenueOwner(supabase: SupabaseClient, venueId: string, ownerId: string) {
  const { data: venue } = await supabase
    .from("venues")
    .select("id")
    .eq("id", venueId)
    .eq("owner_id", ownerId)
    .single();

  return Boolean(venue);
}

async function assertPackageOwner(supabase: SupabaseClient, packageId: string, ownerId: string) {
  const { data: existingPackage } = await supabase
    .from("decor_packages")
    .select("id, venue_id, image_url, cover_image_url, venues!inner(owner_id)")
    .eq("id", packageId)
    .single();

  if (!existingPackage) {
    return null;
  }

  const record = existingPackage as any;
  const packageOwnerId = Array.isArray(record.venues)
    ? record.venues[0]?.owner_id
    : record.venues?.owner_id;

  return packageOwnerId === ownerId ? record : null;
}

async function savePackageItems(
  supabase: SupabaseClient,
  ownerId: string,
  venueId: string,
  packageId: string,
  rawItems: unknown[],
  formData: FormData
) {
  const items = rawItems
    .map((item, index) => {
      const result = decorItemInputSchema.safeParse(item);
      if (!result.success) {
        return null;
      }

      const clientKey = getDraftClientKey(item, index);
      return {
        data: result.data,
        displayOrder: index,
        image: getFormImage(formData, `itemImage-${clientKey}`) || getFormImage(formData, `itemImage-${index}`)
      };
    })
    .filter((result): result is NonNullable<typeof result> => Boolean(result));

  await supabase.from("decor_package_items").delete().eq("package_id", packageId);

  for (const itemConfig of items) {
    const item = itemConfig.data;
    let itemId = item.id;
    const uploadedImageUrl = itemConfig.image
      ? await uploadDecorImage(supabase, ownerId, venueId, itemConfig.image)
      : item.imageUrl;

    if (itemId) {
      const { data, error } = await supabase
        .from("decor_items")
        .update({
          name: item.name,
          category: item.category,
          description: cleanOptional(item.description),
          image_url: cleanOptional(uploadedImageUrl),
          is_active: item.isActive,
          updated_at: new Date().toISOString()
        })
        .eq("id", itemId)
        .eq("venue_id", venueId)
        .select("id")
        .single();

      if (error || !data) {
        itemId = undefined;
      }
    }

    if (!itemId) {
      const { data, error } = await supabase
        .from("decor_items")
        .insert({
          venue_id: venueId,
          name: item.name,
          category: item.category,
          description: cleanOptional(item.description),
          image_url: cleanOptional(uploadedImageUrl),
          is_active: item.isActive
        })
        .select("id")
        .single();

      if (error) {
        throw error;
      }

      itemId = data.id;
    }

    const { error } = await supabase.from("decor_package_items").insert({
      package_id: packageId,
      item_id: itemId,
      display_order: itemConfig.displayOrder,
      included_note: cleanOptional(item.includedNote)
    });

    if (error) {
      throw error;
    }
  }
}

async function savePackageAddons(
  supabase: SupabaseClient,
  ownerId: string,
  venueId: string,
  packageId: string,
  rawAddons: unknown[],
  formData: FormData
) {
  const addons = rawAddons
    .map((addon, index) => {
      const result = decorAddonInputSchema.safeParse(addon);
      if (!result.success) {
        return null;
      }

      const clientKey = getDraftClientKey(addon, index);
      return {
        data: result.data,
        displayOrder: index,
        image: getFormImage(formData, `addonImage-${clientKey}`) || getFormImage(formData, `addonImage-${index}`)
      };
    })
    .filter((result): result is NonNullable<typeof result> => Boolean(result));

  await supabase.from("decor_package_addons").delete().eq("package_id", packageId);

  for (const addonConfig of addons) {
    const addon = addonConfig.data;
    let addonId = addon.id;
    const uploadedImageUrl = addonConfig.image
      ? await uploadDecorImage(supabase, ownerId, venueId, addonConfig.image)
      : addon.imageUrl;

    if (addonId) {
      const { data, error } = await supabase
        .from("decor_addons")
        .update({
          name: addon.name,
          category: addon.category,
          description: cleanOptional(addon.description),
          extra_price: addon.extraPrice,
          image_url: cleanOptional(uploadedImageUrl),
          is_active: addon.isActive,
          updated_at: new Date().toISOString()
        })
        .eq("id", addonId)
        .eq("venue_id", venueId)
        .select("id")
        .single();

      if (error || !data) {
        addonId = undefined;
      }
    }

    if (!addonId) {
      const { data, error } = await supabase
        .from("decor_addons")
        .insert({
          venue_id: venueId,
          name: addon.name,
          category: addon.category,
          description: cleanOptional(addon.description),
          extra_price: addon.extraPrice,
          image_url: cleanOptional(uploadedImageUrl),
          is_active: addon.isActive
        })
        .select("id")
        .single();

      if (error) {
        throw error;
      }

      addonId = data.id;
    }

    const { error } = await supabase.from("decor_package_addons").insert({
      package_id: packageId,
      addon_id: addonId,
      display_order: addonConfig.displayOrder
    });

    if (error) {
      throw error;
    }
  }
}

async function saveCustomizationOptions(
  supabase: SupabaseClient,
  packageId: string,
  rawOptions: unknown[]
) {
  const options = rawOptions
    .map((option) => decorCustomizationOptionInputSchema.safeParse(option))
    .filter((result) => result.success)
    .map((result) => result.data)
    .filter((option) => option.optionType === "text" || option.values.length > 0);

  await supabase.from("decor_customization_options").delete().eq("package_id", packageId);

  for (const [index, option] of options.entries()) {
    const { data: optionRow, error: optionError } = await supabase
      .from("decor_customization_options")
      .insert({
        package_id: packageId,
        option_name: option.optionName,
        option_type: option.optionType,
        is_required: option.isRequired,
        display_order: index
      })
      .select("id")
      .single();

    if (optionError) {
      throw optionError;
    }

    if (option.optionType === "text") {
      continue;
    }

    const valueRows = option.values.map((value, valueIndex) => ({
      option_id: optionRow.id,
      value_label: value.valueLabel,
      price_delta: value.priceDelta,
      display_order: valueIndex,
      is_active: value.isActive
    }));

    if (valueRows.length > 0) {
      const { error } = await supabase.from("decor_customization_values").insert(valueRows);
      if (error) {
        throw error;
      }
    }
  }
}

export async function saveDecorPackageAction(formData: FormData) {
  try {
    const user = await requireSubscribedOwnerUser();
    const supabase = await createClient();

    const id = formData.get("id") as string | null;
    const venueId = formData.get("venueId") as string;
    const rawImage = formData.get("decorImage");
    const galleryImages = String(formData.get("galleryImages") || "")
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean);

    const existingPackage = id ? await assertPackageOwner(supabase, id, user.id) : null;
    const resolvedVenueId = existingPackage?.venue_id || venueId;

    if (!(await assertVenueOwner(supabase, resolvedVenueId, user.id))) {
      return { error: "Unauthorized" };
    }

    const parsed = decorPackageSchema.safeParse({
      venueId: resolvedVenueId,
      name: formData.get("name"),
      description: cleanOptional(formData.get("description") as string | null) || undefined,
      shortDescription: cleanOptional(formData.get("shortDescription") as string | null) || undefined,
      themeType: cleanOptional(formData.get("themeType") as string | null) || undefined,
      suitableEventType: cleanOptional(formData.get("suitableEventType") as string | null) || undefined,
      status: formData.get("status") || "active",
      price: formData.get("basePrice") || formData.get("price"),
      galleryImages
    });

    if (!parsed.success) {
      return { error: `Validation failed: ${parsed.error.message}` };
    }

    let imageUrl = existingPackage?.cover_image_url || existingPackage?.image_url || "";

    if (rawImage instanceof File && rawImage.size > 0) {
      imageUrl = await uploadDecorImage(supabase, user.id, resolvedVenueId, rawImage);
    }

    const uploadedGalleryImages: string[] = [];
    for (const galleryImage of formData.getAll("galleryImageFiles")) {
      if (galleryImage instanceof File && galleryImage.size > 0) {
        uploadedGalleryImages.push(await uploadDecorImage(supabase, user.id, resolvedVenueId, galleryImage));
      }
    }

    const resolvedGalleryImages = [...(parsed.data.galleryImages || []), ...uploadedGalleryImages];

    let packageId = id || "";
    const packagePayload = {
      venue_id: resolvedVenueId,
      name: parsed.data.name,
      description: parsed.data.description,
      short_description: parsed.data.shortDescription,
      theme_type: parsed.data.themeType,
      suitable_event_type: parsed.data.suitableEventType,
      price: parsed.data.price,
      base_price: parsed.data.price,
      image_url: imageUrl || null,
      cover_image_url: imageUrl || null,
      status: parsed.data.status,
      gallery_images: resolvedGalleryImages,
      updated_at: new Date().toISOString()
    };

    if (packageId) {
      const { error } = await supabase
        .from("decor_packages")
        .update(packagePayload)
        .eq("id", packageId);

      if (error) {
        throw error;
      }
    } else {
      const { data, error } = await supabase
        .from("decor_packages")
        .insert(packagePayload)
        .select("id")
        .single();

      if (error) {
        throw error;
      }

      packageId = data.id;
    }

    await savePackageItems(supabase, user.id, resolvedVenueId, packageId, parseJsonArray(formData.get("items")), formData);
    await savePackageAddons(supabase, user.id, resolvedVenueId, packageId, parseJsonArray(formData.get("addons")), formData);
    await saveCustomizationOptions(supabase, packageId, parseJsonArray(formData.get("customizationOptions")));

    revalidatePath("/decor");
    return { success: true, id: packageId };
  } catch (error: any) {
    console.error("Decor action error:", error);
    return {
      error: getDecorActionErrorMessage(error, "Failed to save decor package")
    };
  }
}

export async function createDecorPackageAction(formData: FormData) {
  return saveDecorPackageAction(formData);
}

export async function updateDecorPackageAction(formData: FormData) {
  return saveDecorPackageAction(formData);
}

export async function deleteDecorPackageAction(formData: FormData) {
  try {
    const user = await requireSubscribedOwnerUser();
    const supabase = await createClient();

    const id = formData.get("id") as string;
    if (!id) {
      return { error: "Decor package ID is required" };
    }

    const decorPackage = await assertPackageOwner(supabase, id, user.id);
    if (!decorPackage) {
      return { error: "Decor package not found" };
    }

    const { error } = await supabase.from("decor_packages").delete().eq("id", id);
    if (error) {
      throw error;
    }

    revalidatePath("/decor");
    return { success: true };
  } catch (error: any) {
    console.error("Decor action error:", error);
    return {
      error: getDecorActionErrorMessage(error, "Failed to delete decor package")
    };
  }
}

export async function getVenueDecorData(venueId: string): Promise<DecorPackage[]> {
  try {
    const user = await requireSubscribedOwnerUser();
    const supabase = await createClient();

    if (!(await assertVenueOwner(supabase, venueId, user.id))) {
      return [];
    }

    const { data: packages, error } = await supabase
      .from("decor_packages")
      .select("*")
      .eq("venue_id", venueId)
      .order("name");

    if (error) {
      throw error;
    }

    const packageRows = packages || [];
    const packageIds = packageRows.map((row: any) => row.id);

    if (packageIds.length === 0) {
      return [];
    }

    const [packageItems, packageAddons, customizationOptions] = await Promise.all([
      supabase.from("decor_package_items").select("*").in("package_id", packageIds).order("display_order"),
      supabase.from("decor_package_addons").select("*").in("package_id", packageIds).order("display_order"),
      supabase.from("decor_customization_options").select("*").in("package_id", packageIds).order("display_order")
    ]);

    if (packageItems.error || packageAddons.error || customizationOptions.error) {
      console.error("Decor structure fetch error:", {
        items: packageItems.error,
        addons: packageAddons.error,
        customizationOptions: customizationOptions.error
      });
      return mapLegacyDecorPackages(packageRows);
    }

    const itemIds = Array.from(new Set((packageItems.data || []).map((row: any) => row.item_id).filter(Boolean)));
    const addonIds = Array.from(new Set((packageAddons.data || []).map((row: any) => row.addon_id).filter(Boolean)));
    const optionIds = (customizationOptions.data || []).map((row: any) => row.id);

    const [items, addons, customizationValues] = await Promise.all([
      itemIds.length > 0
        ? supabase.from("decor_items").select("*").in("id", itemIds)
        : Promise.resolve({ data: [], error: null }),
      addonIds.length > 0
        ? supabase.from("decor_addons").select("*").in("id", addonIds)
        : Promise.resolve({ data: [], error: null }),
      optionIds.length > 0
        ? supabase.from("decor_customization_values").select("*").in("option_id", optionIds).order("display_order")
        : Promise.resolve({ data: [], error: null })
    ]);

    if (items.error || addons.error || customizationValues.error) {
      console.error("Decor detail fetch error:", {
        items: items.error,
        addons: addons.error,
        customizationValues: customizationValues.error
      });
      return mapLegacyDecorPackages(packageRows);
    }

    const itemById = new Map((items.data || []).map((row: any) => [row.id, row]));
    const addonById = new Map((addons.data || []).map((row: any) => [row.id, row]));
    const valuesByOptionId = new Map<string, any[]>();

    for (const value of customizationValues.data || []) {
      const current = valuesByOptionId.get(value.option_id) || [];
      current.push(value);
      valuesByOptionId.set(value.option_id, current);
    }

    return packageRows.map((row: any) =>
      mapDecorPackage({
        ...row,
        items: (packageItems.data || [])
          .filter((link: any) => link.package_id === row.id)
          .map((link: any) => ({
            ...link,
            item: itemById.get(link.item_id)
          })),
        addons: (packageAddons.data || [])
          .filter((link: any) => link.package_id === row.id)
          .map((link: any) => ({
            ...link,
            addon: addonById.get(link.addon_id)
          })),
        customizationOptions: (customizationOptions.data || [])
          .filter((option: any) => option.package_id === row.id)
          .map((option: any) => ({
            ...option,
            values: valuesByOptionId.get(option.id) || []
          }))
      })
    );
  } catch (error) {
    console.error("Decor fetch error:", error);
    return [];
  }
}
