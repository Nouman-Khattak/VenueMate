"use server";

import { revalidatePath } from "next/cache";

import { requireSubscribedOwnerUser } from "@/lib/auth/session";
import { decorPackageSchema } from "@/lib/schemas/admin";
import { createClient } from "@/lib/supabase/server";
import type { DecorPackage } from "@/types";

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

async function uploadDecorImage(
  supabase: Awaited<ReturnType<typeof createClient>>,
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
      throw new Error(
        getDecorActionErrorMessage(uploadError, uploadError.message, "storage")
      );
    }

    const { error: venueBucketError } = await supabase.storage
      .from("venues")
      .upload(filePath, file);

    if (venueBucketError) {
      throw new Error(
        getDecorActionErrorMessage(venueBucketError, venueBucketError.message, "storage")
      );
    }

    return supabase.storage.from("venues").getPublicUrl(filePath).data.publicUrl;
  }

  return supabase.storage.from("decor").getPublicUrl(filePath).data.publicUrl;
}

export async function createDecorPackageAction(formData: FormData) {
  try {
    const user = await requireSubscribedOwnerUser();
    const supabase = await createClient();

    const venueId = formData.get("venueId") as string;
    const name = formData.get("name") as string;
    const description = formData.get("description") as string;
    const rawImage = formData.get("decorImage");

    const parsed = decorPackageSchema.safeParse({
      venueId,
      name,
      description: description || undefined,
      price: formData.get("price"),
    });

    if (!parsed.success) {
      return { error: `Validation failed: ${parsed.error.message}` };
    }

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

    if (rawImage instanceof File && rawImage.size > 0) {
      imageUrl = await uploadDecorImage(supabase, user.id, venueId, rawImage);
    }

    const { error } = await supabase.from("decor_packages").insert({
      venue_id: venueId,
      name: parsed.data.name,
      description: parsed.data.description,
      price: parsed.data.price,
      image_url: imageUrl || null,
    });

    if (error) {
      throw error;
    }

    revalidatePath("/decor");
    return { success: true };
  } catch (error: any) {
    console.error("Decor action error:", error);
    return {
      error: getDecorActionErrorMessage(error, "Failed to create decor package"),
    };
  }
}

export async function updateDecorPackageAction(formData: FormData) {
  try {
    const user = await requireSubscribedOwnerUser();
    const supabase = await createClient();

    const id = formData.get("id") as string;
    const name = formData.get("name") as string;
    const description = formData.get("description") as string;
    const price = formData.get("price");
    const rawImage = formData.get("decorImage");

    if (!id) {
      return { error: "Decor package ID is required" };
    }

    const { data: existingPackage } = await supabase
      .from("decor_packages")
      .select("id, venue_id, image_url, venues!inner(owner_id)")
      .eq("id", id)
      .single();

    if (!existingPackage) {
      return { error: "Decor package not found" };
    }

    const existingPackageRecord = existingPackage as any;
    const ownerId = Array.isArray(existingPackageRecord.venues)
      ? existingPackageRecord.venues[0]?.owner_id
      : existingPackageRecord.venues?.owner_id;

    if (ownerId !== user.id) {
      return { error: "Unauthorized" };
    }

    const parsed = decorPackageSchema.safeParse({
      venueId: existingPackage.venue_id,
      name,
      description: description || undefined,
      price,
    });

    if (!parsed.success) {
      return { error: `Validation failed: ${parsed.error.message}` };
    }

    let imageUrl = existingPackage.image_url;

    if (rawImage instanceof File && rawImage.size > 0) {
      imageUrl = await uploadDecorImage(
        supabase,
        user.id,
        existingPackage.venue_id,
        rawImage
      );
    }

    const { error } = await supabase
      .from("decor_packages")
      .update({
        name: parsed.data.name,
        description: parsed.data.description,
        price: parsed.data.price,
        image_url: imageUrl,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      throw error;
    }

    revalidatePath("/decor");
    return { success: true };
  } catch (error: any) {
    console.error("Decor action error:", error);
    return {
      error: getDecorActionErrorMessage(error, "Failed to update decor package"),
    };
  }
}

export async function deleteDecorPackageAction(formData: FormData) {
  try {
    const user = await requireSubscribedOwnerUser();
    const supabase = await createClient();

    const id = formData.get("id") as string;
    if (!id) {
      return { error: "Decor package ID is required" };
    }

    const { data: decorPackage } = await supabase
      .from("decor_packages")
      .select("id, venues!inner(owner_id)")
      .eq("id", id)
      .single();

    if (!decorPackage) {
      return { error: "Decor package not found" };
    }

    const decorPackageRecord = decorPackage as any;
    const ownerId = Array.isArray(decorPackageRecord.venues)
      ? decorPackageRecord.venues[0]?.owner_id
      : decorPackageRecord.venues?.owner_id;

    if (ownerId !== user.id) {
      return { error: "Unauthorized" };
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
      error: getDecorActionErrorMessage(error, "Failed to delete decor package"),
    };
  }
}

export async function getVenueDecorData(venueId: string): Promise<DecorPackage[]> {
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
      return [];
    }

    const { data } = await supabase
      .from("decor_packages")
      .select("*")
      .eq("venue_id", venueId)
      .order("name");

    return (data || []).map((row: any) => ({
      id: row.id,
      venueId: row.venue_id,
      name: row.name,
      description: row.description,
      price: row.price,
      imageUrl: row.image_url,
      createdAt: row.created_at,
    })) as DecorPackage[];
  } catch (error) {
    console.error("Decor fetch error:", error);
    return [];
  }
}
