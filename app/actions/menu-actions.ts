"use server";

import { revalidatePath } from "next/cache";
import { requireSubscribedOwnerUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { menuItemSchema, menuPackageSchema } from "@/lib/schemas/admin";
import type { MenuCategory, MenuItem, MenuPackage } from "@/types";

/**
 * MENU ITEMS (DISHES)
 */

export async function createMenuItemAction(formData: FormData) {
  try {
    const user = await requireSubscribedOwnerUser();
    const supabase = await createClient();

    const venueId = formData.get("venueId") as string;
    const categoryId = formData.get("categoryId") as string;
    const name = formData.get("name") as string;
    const description = formData.get("description") as string;
    const rawImage = formData.get("dishImage");

    const parsed = menuItemSchema.safeParse({
      venueId,
      categoryId,
      name,
      description: description || undefined,
    });

    if (!parsed.success) {
      return { error: `Validation failed: ${parsed.error.message}` };
    }

    // Security: Verify user owns the venue
    const { data: venue } = await supabase
      .from("venues")
      .select("id")
      .eq("id", venueId)
      .eq("owner_id", user.id)
      .single();

    if (!venue) {
      return { error: "Unauthorized" };
    }

    let imageUrl = "";

    // Handle Image Upload
    if (rawImage instanceof File && rawImage.size > 0) {
      const file = rawImage;
      const fileExt = file.name.split(".").pop();
      const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
      const filePath = `${venueId}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("dishes")
        .upload(filePath, file);

      // If "dishes" bucket doesn't exist, try "venues" as fallback
      if (uploadError) {
        if (uploadError.message.includes("not found")) {
           const { error: venueBucketError } = await supabase.storage
            .from("venues")
            .upload(filePath, file);
           
           if (venueBucketError) throw venueBucketError;
           
           const { data: { publicUrl } } = supabase.storage
            .from("venues")
            .getPublicUrl(filePath);
           imageUrl = publicUrl;
        } else {
          throw uploadError;
        }
      } else {
        const { data: { publicUrl } } = supabase.storage
          .from("dishes")
          .getPublicUrl(filePath);
        imageUrl = publicUrl;
      }
    }

    const { error } = await supabase.from("menu_items").insert({
      venue_id: venueId,
      category_id: categoryId,
      name: parsed.data.name,
      description: parsed.data.description,
      image_url: imageUrl || null,
    });

    if (error) throw error;

    revalidatePath("/menu");
    return { success: true };
  } catch (error: any) {
    console.error("Action error:", error);
    return { error: error.message || "Failed to create menu item" };
  }
}

export async function updateMenuItemAction(formData: FormData) {
  try {
    const user = await requireSubscribedOwnerUser();
    const supabase = await createClient();

    const id = formData.get("id") as string;
    const categoryId = formData.get("categoryId") as string;
    const name = formData.get("name") as string;
    const description = formData.get("description") as string;
    const rawImage = formData.get("dishImage");

    if (!id) return { error: "Item ID is required" };

    const parsed = menuItemSchema.safeParse({
      venueId: "00000000-0000-0000-0000-000000000000", // Dummy for partial parse
      categoryId,
      name,
      description: description || undefined,
    });

    if (!parsed.success) {
      return { error: `Validation failed: ${parsed.error.message}` };
    }

    // Security: Join with venues to check ownership
    const { data: item } = await supabase
      .from("menu_items")
      .select("id, venue_id, image_url, venues!inner(owner_id)")
      .eq("id", id)
      .single();

    if (!item) return { error: "Item not found" };
    // @ts-ignore - Supabase type-gen can be tricky with inner joins
    const itemOwnerId = Array.isArray(item.venues) ? item.venues[0]?.owner_id : item.venues?.owner_id;
    
    if (itemOwnerId !== user.id) {
      return { error: "Unauthorized" };
    }

    let imageUrl = item.image_url;

    // Handle Optional Image Upload
    if (rawImage instanceof File && rawImage.size > 0) {
      const file = rawImage;
      const fileExt = file.name.split(".").pop();
      const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
      const filePath = `${item.venue_id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("dishes")
        .upload(filePath, file);

      // Fallback same as create
      if (uploadError) {
        if (uploadError.message.includes("not found")) {
           const { error: venueBucketError } = await supabase.storage
            .from("venues")
            .upload(filePath, file);
           
           if (venueBucketError) throw venueBucketError;
           
           const { data: { publicUrl } } = supabase.storage
            .from("venues")
            .getPublicUrl(filePath);
           imageUrl = publicUrl;
        } else {
          throw uploadError;
        }
      } else {
        const { data: { publicUrl } } = supabase.storage
          .from("dishes")
          .getPublicUrl(filePath);
        imageUrl = publicUrl;
      }
    }

    const { error } = await supabase
      .from("menu_items")
      .update({
        category_id: categoryId,
        name: parsed.data.name,
        description: parsed.data.description,
        image_url: imageUrl,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) throw error;

    revalidatePath("/menu");
    return { success: true };
  } catch (error: any) {
    console.error("Action error:", error);
    return { error: error.message || "Failed to update menu item" };
  }
}

export async function deleteMenuItemAction(formData: FormData) {
  try {
    const user = await requireSubscribedOwnerUser();
    const supabase = await createClient();

    const id = formData.get("id") as string;
    if (!id) return { error: "Item ID is required" };

    // Security check same as update
    const { data: item } = await supabase
      .from("menu_items")
      .select("id, venues!inner(owner_id)")
      .eq("id", id)
      .single();

    if (!item) return { error: "Item not found" };
    // @ts-ignore
    const itemOwnerId = Array.isArray(item.venues) ? item.venues[0]?.owner_id : item.venues?.owner_id;

    if (itemOwnerId !== user.id) {
      return { error: "Unauthorized" };
    }

    const { error } = await supabase.from("menu_items").delete().eq("id", id);
    if (error) throw error;

    revalidatePath("/menu");
    return { success: true };
  } catch (error: any) {
    console.error("Action error:", error);
    return { error: error.message || "Failed to delete menu item" };
  }
}

/**
 * MENU PACKAGES & SLOTS
 */

export async function upsertPackageAction(data: any) {
  try {
    const user = await requireSubscribedOwnerUser();
    const supabase = await createClient();

    const parsed = menuPackageSchema.safeParse(data);
    if (!parsed.success) {
      return { error: `Validation failed: ${parsed.error.message}` };
    }

    const { venueId, name, pricePerHead, slots } = parsed.data;
    const { id } = data; // id is not in the creation schema usually or handled separately

    // Security: Check venue ownership
    const { data: venue } = await supabase
      .from("venues")
      .select("id")
      .eq("id", venueId)
      .eq("owner_id", user.id)
      .single();

    if (!venue) {
      return { error: "Unauthorized" };
    }

    let packageId = id;

    if (id) {
      // Update existing
      const { error } = await supabase
        .from("menu_packages")
        .update({
          name,
          price_per_head: pricePerHead,
        })
        .eq("id", id);
      if (error) throw error;

      // Delete old slots to replace with new ones
      await supabase.from("package_slots").delete().eq("package_id", id);
    } else {
      // Create new
      const { data: newPkg, error } = await supabase
        .from("menu_packages")
        .insert({
          venue_id: venueId,
          name,
          price_per_head: pricePerHead,
        })
        .select()
        .single();
      if (error) throw error;
      packageId = newPkg.id;
    }

    // Insert new slots
    if (slots && slots.length > 0) {
      const slotsToInsert = slots.map((s: any) => ({
        package_id: packageId,
        category_id: s.categoryId,
        quantity: s.quantity,
      }));

      const { error: slotError } = await supabase
        .from("package_slots")
        .insert(slotsToInsert);
      if (slotError) throw slotError;
    }

    revalidatePath("/menu");
    return { success: true, id: packageId };
  } catch (error: any) {
    console.error("Action error:", error);
    return { error: error.message || "Failed to save package" };
  }
}

/**
 * DATA FETCHERS
 */

export async function getHallMenuData(venueId: string) {
  try {
    const user = await requireSubscribedOwnerUser();
    const supabase = await createClient();

    const { data: venue } = await supabase
      .from("venues")
      .select("id")
      .eq("id", venueId)
      .eq("owner_id", user.id)
      .single();

    if (!venue) {
      return { categories: [], items: [], packages: [] };
    }

    // 1. Get Categories (Public)
    const { data: categories } = await supabase
      .from("menu_categories")
      .select("*")
      .order("name");

    // 2. Get Items for this Venue
    const { data: items } = await supabase
      .from("menu_items")
      .select("*, category:menu_categories(*)")
      .eq("venue_id", venueId)
      .order("name");

    // 3. Get Packages for this Venue (with slots)
    const { data: packages } = await supabase
      .from("menu_packages")
      .select("*, slots:package_slots(*, category:menu_categories(*))")
      .eq("venue_id", venueId)
      .order("name");

    return {
      categories: (categories || []) as MenuCategory[],
      items: (items || []).map((row: any) => ({
        id: row.id,
        venueId: row.venue_id,
        categoryId: row.category_id,
        name: row.name,
        description: row.description,
        imageUrl: row.image_url,
        createdAt: row.created_at,
        category: row.category,
      })) as MenuItem[],
      packages: (packages || []).map((row: any) => ({
        id: row.id,
        venueId: row.venue_id,
        name: row.name,
        pricePerHead: row.price_per_head,
        createdAt: row.created_at,
        slots: (row.slots || []).map((slot: any) => ({
          id: slot.id,
          packageId: slot.package_id,
          categoryId: slot.category_id,
          quantity: slot.quantity,
          category: slot.category,
        })),
      })) as MenuPackage[],
    };
  } catch (error) {
    console.error("Fetch error:", error);
    return { categories: [], items: [], packages: [] };
  }
}
