"use server";

import { revalidatePath } from "next/cache";

import { requireOwnerUser, requireSubscribedOwnerUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import {
  bookingReviewSchema,
  extraServiceSchema,
  hallSchema,
  menuPackageSchema,
  paymentSchema,
  paymentVerificationSchema,
  venueSchema
} from "@/lib/schemas/admin";

function stringToList(value: string) {
  return value
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

export async function createVenueAction(prevState: any, formData: FormData) {
  try {
    const user = await requireSubscribedOwnerUser();
  const rawCoverImage = formData.get("coverImage");
  
  const parsed = venueSchema.safeParse({
    name: formData.get("name"),
    city: formData.get("city"),
    address: formData.get("address"),
    description: formData.get("description"),
    coverImage: rawCoverImage,
    status: formData.get("status")
  });

    if (!parsed.success) {
      return { 
        error: `Validation failed: ${Object.values(parsed.error.flatten().fieldErrors).flat().join(", ")}` 
      };
    }

    const supabase = await createClient();
    let coverImageUrl = "";

    // Handle Image Upload
    if (rawCoverImage instanceof File && rawCoverImage.size > 0) {
      const file = rawCoverImage;
      const fileExt = file.name.split(".").pop();
      const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
      const filePath = `${user.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("venues")
        .upload(filePath, file);

      if (uploadError) {
        console.error("Upload Error:", uploadError);
        return { error: "Failed to upload image" };
      }

      const { data: { publicUrl } } = supabase.storage
        .from("venues")
        .getPublicUrl(filePath);

      coverImageUrl = publicUrl;
    } else if (typeof rawCoverImage === "string") {
      coverImageUrl = rawCoverImage;
    }

    if (!coverImageUrl) {
      return { error: "Cover image is required" };
    }

    const { error } = await supabase.from("venues").insert({
      owner_id: user.id,
      name: parsed.data.name,
      city: parsed.data.city,
      address: parsed.data.address,
      description: parsed.data.description,
      cover_image: coverImageUrl,
      gallery: [coverImageUrl],
      status: parsed.data.status
    });

    if (error) {
      console.error("Database Error:", error);
      return { error: "Failed to save venue to database" };
    }

    revalidatePath("/venues");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err: any) {
    console.error("Action Error:", err);
    return { error: err.message || "An unexpected error occurred" };
  }
}

export async function updateVenueAction(prevState: any, formData: FormData) {
  try {
    const user = await requireSubscribedOwnerUser();
    const venueId = formData.get("venueId") as string;
    if (!venueId) return { error: "Venue ID is required" };

    const rawCoverImage = formData.get("coverImage");
    
    const parsed = venueSchema.safeParse({
      name: formData.get("name"),
      city: formData.get("city"),
      address: formData.get("address"),
      description: formData.get("description"),
      coverImage: rawCoverImage,
      status: formData.get("status")
    });

    if (!parsed.success) {
      return { 
        error: `Validation failed: ${Object.values(parsed.error.flatten().fieldErrors).flat().join(", ")}` 
      };
    }

    const supabase = await createClient();

    // Security check
    const { data: existingVenue } = await supabase
      .from("venues")
      .select("id, owner_id, cover_image")
      .eq("id", venueId)
      .single();

    if (!existingVenue) return { error: "Venue not found" };
    if (existingVenue.owner_id !== user.id) return { error: "Unauthorized" };

    let coverImageUrl = existingVenue.cover_image;

    // Handle Image Upload if new one provided
    if (rawCoverImage instanceof File && rawCoverImage.size > 0) {
      const file = rawCoverImage;
      const fileExt = file.name.split(".").pop();
      const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
      const filePath = `${user.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("venues")
        .upload(filePath, file);

      if (uploadError) {
        console.error("Upload Error:", uploadError);
        return { error: "Failed to upload image" };
      }

      const { data: { publicUrl } } = supabase.storage
        .from("venues")
        .getPublicUrl(filePath);

      coverImageUrl = publicUrl;
    }

    const { error } = await supabase.from("venues").update({
      name: parsed.data.name,
      city: parsed.data.city,
      address: parsed.data.address,
      description: parsed.data.description,
      cover_image: coverImageUrl,
      status: parsed.data.status
    }).eq("id", venueId);

    if (error) {
      console.error("Database Error:", error);
      return { error: "Failed to update venue" };
    }

    revalidatePath("/venues");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err: any) {
    console.error("Action Error:", err);
    return { error: err.message || "An unexpected error occurred" };
  }
}

export async function createHallAction(formData: FormData) {
  try {
    const user = await requireSubscribedOwnerUser();
    const parsed = hallSchema.safeParse({
      venueId: formData.get("venueId"),
      name: formData.get("name"),
      capacity: formData.get("capacity"),
      hallRent: formData.get("hallRent"),
      status: formData.get("status")
    });

    if (!parsed.success) {
      console.error("Validation error:", parsed.error.flatten());
      revalidatePath("/halls");
      throw new Error(`Validation failed: ${Object.values(parsed.error.flatten().fieldErrors).flat().join(", ")}`);
    }

    const supabase = await createClient();

    const { data: venue } = await supabase
      .from("venues")
      .select("id")
      .eq("id", parsed.data.venueId)
      .eq("owner_id", user.id)
      .single();
    if (!venue) throw new Error("Unauthorized: You don't own this venue");

    const { error } = await supabase.from("halls").insert({
      venue_id: parsed.data.venueId,
      name: parsed.data.name,
      capacity: parsed.data.capacity,
      hall_rent: parsed.data.hallRent,
      status: parsed.data.status
    });

    if (error) {
      console.error("Database error:", error);
      throw new Error(`Failed to create hall: ${error.message}`);
    }

    revalidatePath("/halls");
  } catch (err: any) {
    console.error("createHallAction error:", err);
    throw err;
  }
}

export async function updateHallAction(formData: FormData) {
  try {
    const user = await requireSubscribedOwnerUser();
    const hallId = formData.get("hallId") as string;
    if (!hallId) throw new Error("Hall ID is required");

    const parsed = hallSchema.safeParse({
      venueId: formData.get("venueId"),
      name: formData.get("name"),
      capacity: formData.get("capacity"),
      hallRent: formData.get("hallRent"),
      status: formData.get("status")
    });

    if (!parsed.success) {
      console.error("Validation error:", parsed.error.flatten());
      revalidatePath("/halls");
      throw new Error(`Validation failed: ${Object.values(parsed.error.flatten().fieldErrors).flat().join(", ")}`);
    }

    const supabase = await createClient();

    // 1. Fetch existing hall to verify ownership
    const { data: existingHall, error: fetchError } = await supabase
      .from("halls")
      .select("*, venues!inner(owner_id)")
      .eq("id", hallId)
      .single();

    if (fetchError || !existingHall) throw new Error("Hall not found");

    // Multi-tenant check
    if (existingHall.venues.owner_id !== user.id) {
      throw new Error("Unauthorized: You don't own this hall");
    }

    // 2. Perform Update
    const { error } = await supabase
      .from("halls")
      .update({
        venue_id: parsed.data.venueId,
        name: parsed.data.name,
        capacity: parsed.data.capacity,
        hall_rent: parsed.data.hallRent,
        status: parsed.data.status
      })
      .eq("id", hallId);

    if (error) {
      console.error("Database error:", error);
      throw new Error(`Failed to update hall: ${error.message}`);
    }

    revalidatePath("/halls");
  } catch (err: any) {
    console.error("updateHallAction error:", err);
    throw err;
  }
}

export async function createMenuPackageAction(formData: FormData) {
  const user = await requireSubscribedOwnerUser();
  const parsed = menuPackageSchema.safeParse({
    venueId: formData.get("venueId"),
    name: formData.get("name"),
    pricePerHead: formData.get("pricePerHead")
  });

  if (!parsed.success) {
    revalidatePath("/halls");
    return { error: "Validation failed" };
  }

  const supabase = await createClient();
  const { data: venue } = await supabase
    .from("venues")
    .select("id")
    .eq("id", parsed.data.venueId)
    .eq("owner_id", user.id)
    .single();

  if (!venue) {
    return { error: "Unauthorized" };
  }

  const { error } = await supabase.from("menu_packages").insert({
    venue_id: parsed.data.venueId,
    name: parsed.data.name,
    price_per_head: parsed.data.pricePerHead
  });

  if (error) throw error;

  revalidatePath("/halls");
  return { success: true };
}

export async function createExtraServiceAction(formData: FormData) {
  const user = await requireSubscribedOwnerUser();
  const parsed = extraServiceSchema.safeParse({
    venueId: formData.get("venueId"),
    name: formData.get("name"),
    price: formData.get("price"),
    pricingModel: formData.get("pricingModel")
  });

  if (!parsed.success) {
    revalidatePath("/halls");
    return;
  }

  const supabase = await createClient();
  const { data: venue } = await supabase
    .from("venues")
    .select("id")
    .eq("id", parsed.data.venueId)
    .eq("owner_id", user.id)
    .single();

  if (!venue) {
    return { error: "Unauthorized" };
  }

  const { error } = await supabase.from("extra_services").insert({
    venue_id: parsed.data.venueId,
    name: parsed.data.name,
    price: parsed.data.price,
    pricing_model: parsed.data.pricingModel
  });

  if (error) throw error;

  revalidatePath("/halls");
}

export async function reviewBookingAction(formData: FormData) {
  const user = await requireSubscribedOwnerUser();
  const parsed = bookingReviewSchema.safeParse({
    bookingId: formData.get("bookingId"),
    action: formData.get("action"),
    reason: formData.get("reason") || undefined
  });

  if (!parsed.success) {
    revalidatePath("/bookings");
    return;
  }

  const supabase = await createClient();
  
  // 1. Fetch booking to verify permission
  const { data: booking, error: fetchError } = await supabase
    .from("bookings")
    .select("*, halls!inner(venues!inner(owner_id))")
    .eq("id", parsed.data.bookingId)
    .single();

  if (fetchError || !booking) throw new Error("Booking not found");

  // Multi-tenant check (if owner)
  if (booking.halls.venues.owner_id !== user.id) {
    throw new Error("Forbidden");
  }

  const nextStatus = parsed.data.action === "approve" ? "approved" : "rejected";

  // Early exit if already in this state
  if (booking.status === nextStatus) {
    revalidatePath("/bookings");
    return;
  }

  // 2. Perform updates
  const { error: updateError } = await supabase
    .from("bookings")
    .update({
      status: nextStatus,
      reviewed_by: user.id,
      review_reason: parsed.data.reason ?? null,
      reviewed_at: new Date().toISOString()
    })
    .eq("id", parsed.data.bookingId);

  if (updateError) throw updateError;

  const slotId = `${booking.hall_id}_${booking.date}_${booking.slot}`;

  if (parsed.data.action === "approve") {
    // Use upsert to stay idempotent if retry happens
    const { error: slotError } = await supabase.from("hall_slots").upsert({
      id: slotId,
      hall_id: booking.hall_id,
      date: booking.date,
      slot: booking.slot,
      booking_id: parsed.data.bookingId,
      status: "locked"
    }, { onConflict: "id" });

    if (slotError) {
      throw slotError;
    }
  } else {
    await supabase.from("hall_slots").delete().eq("id", slotId);
  }

  // 3. Create Notification
  await supabase.from("notifications").insert({
    user_id: booking.user_id || user.id, // Fallback if no user_id on booking
    title: `Booking ${nextStatus}`,
    body: nextStatus === "approved"
      ? "Your booking request has been approved by the hall owner."
      : "Your booking request was rejected. Please choose another slot or hall.",
    type: "booking"
  });

  // 4. Audit Log
  await supabase.from("audit_logs").insert({
    actor_id: user.id,
    action: `booking_${nextStatus}`,
    booking_id: parsed.data.bookingId
  });

  revalidatePath("/bookings");
  revalidatePath("/calendar");
  revalidatePath("/dashboard");
}

export async function recordManualPaymentAction(formData: FormData) {
  const user = await requireSubscribedOwnerUser();
  const parsed = paymentSchema.safeParse({
    bookingId: formData.get("bookingId"),
    amount: formData.get("amount"),
    reference: formData.get("reference")
  });

  if (!parsed.success) {
    revalidatePath("/bookings");
    return;
  }

  const supabase = await createClient();

  // 1. Fetch booking to verify permission
  const { data: booking, error: fetchError } = await supabase
    .from("bookings")
    .select("*, halls!inner(venues!inner(owner_id))")
    .eq("id", parsed.data.bookingId)
    .single();

  if (fetchError || !booking) throw new Error("Booking not found");

  if (booking.halls.venues.owner_id !== user.id) {
    throw new Error("Forbidden");
  }

  // 2. Insert Payment
  const { error: paymentError } = await supabase.from("payments").insert({
    booking_id: parsed.data.bookingId,
    amount: parsed.data.amount,
    method: "manual",
    status: "paid",
    reference: parsed.data.reference
  });

  if (paymentError) throw paymentError;

  // 3. Update Booking
  await supabase
    .from("bookings")
    .update({ payment_status: "paid" })
    .eq("id", parsed.data.bookingId);

  // 4. Audit Log
  await supabase.from("audit_logs").insert({
    actor_id: user.id,
    action: "manual_payment_recorded",
    booking_id: parsed.data.bookingId,
    amount: parsed.data.amount
  });

  revalidatePath("/bookings");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
}

export async function markNotificationReadAction(formData: FormData) {
  const user = await requireSubscribedOwnerUser();
  const notificationId = String(formData.get("notificationId") ?? "");

  if (!notificationId) {
    revalidatePath("/notifications");
    return;
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("notifications")
    .update({ read: true })
    .eq("id", notificationId)
    .eq("user_id", user.id); // Security: only update own notifications

  if (error) throw error;

  revalidatePath("/notifications");
}

export async function verifyPaymentSubmissionAction(formData: FormData) {
  const user = await requireSubscribedOwnerUser();
  const parsed = paymentVerificationSchema.safeParse({
    paymentId: formData.get("paymentId"),
    bookingId: formData.get("bookingId"),
    action: formData.get("action"),
    note: formData.get("note") || undefined
  });

  if (!parsed.success) {
    revalidatePath("/bookings");
    return;
  }

  const supabase = await createClient();

  // 1. Permission check (Owner of venue associated with this booking)
  const { data: booking, error: fetchError } = await supabase
    .from("bookings")
    .select("*, halls!inner(venues!inner(owner_id))")
    .eq("id", parsed.data.bookingId)
    .single();

  if (fetchError || !booking) throw new Error("Booking not found");

  if (booking.halls.venues.owner_id !== user.id) {
    throw new Error("Forbidden");
  }

  const isVerified = parsed.data.action === "verify";
  const nextPaymentStatus = isVerified ? "paid" : "unpaid"; // Reset to unpaid if rejected so they can re-upload
  const paymentFinalStatus = isVerified ? "verified" : "rejected";

  // 2. Update Payment
  const { error: paymentError } = await supabase
    .from("payments")
    .update({ 
      status: paymentFinalStatus,
      payment_note: parsed.data.note ? `Admin Note: ${parsed.data.note}` : undefined
    })
    .eq("id", parsed.data.paymentId);

  if (paymentError) throw paymentError;

  // 3. Update Booking Payment Status
  if (isVerified) {
    await supabase
      .from("bookings")
      .update({ payment_status: nextPaymentStatus })
      .eq("id", parsed.data.bookingId);
  }

  // 4. Audit Log
  await supabase.from("audit_logs").insert({
    actor_id: user.id,
    action: `payment_${paymentFinalStatus}`,
    booking_id: parsed.data.bookingId
  });

  revalidatePath("/bookings");
  revalidatePath("/dashboard");
}

export async function updateOwnerProfileAction(formData: FormData) {
  try {
    const user = await requireOwnerUser();

    const fullName = formData.get("fullName") as string;
    const phoneNumber = formData.get("phoneNumber") as string;
    const businessName = formData.get("businessName") as string;
    const businessAddress = formData.get("businessAddress") as string;
    const city = formData.get("city") as string;
    const companyRegistration = formData.get("companyRegistration") as string;

    // Validation
    if (!fullName || fullName.trim().length < 2) {
      throw new Error("Full name must be at least 2 characters");
    }

    if (!phoneNumber || phoneNumber.trim().length < 10) {
      throw new Error("Phone number must be at least 10 digits");
    }

    if (!businessName || businessName.trim().length < 2) {
      throw new Error("Business name must be at least 2 characters");
    }

    const supabase = await createClient();

    // Update profile metadata kept alongside the admin account.
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: fullName.trim(),
        phone_number: phoneNumber.trim(),
        business_name: businessName.trim(),
        business_address: businessAddress?.trim() || null,
        city: city?.trim() || null,
        company_registration: companyRegistration?.trim() || null
      })
      .eq("id", user.id);

    if (error) {
      console.error("Database error:", error);
      throw new Error(`Failed to update profile: ${error.message}`);
    }

    revalidatePath("/settings");
    return { success: true };
  } catch (err: any) {
    console.error("updateOwnerProfileAction error:", err);
    throw err;
  }
}
