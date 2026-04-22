"use server";

import { requireAdminUser } from "@/lib/auth/session";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { ADMIN_ROLES } from "@/types";

export async function provisionOwnerAction(formData: FormData) {
  try {
    const adminUser = await requireAdminUser();
    
    if (adminUser.role !== ADMIN_ROLES.SUPER_ADMIN) {
      return { error: "Unauthorized. Only Super Admins can provision accounts." };
    }

    const email = formData.get("email")?.toString();
    const password = formData.get("password")?.toString();
    const fullName = formData.get("fullName")?.toString();

    if (!email || !password || !fullName) {
      return { error: "All fields are required." };
    }

    if (password.length < 8) {
      return { error: "Password must be at least 8 characters." };
    }

    const supabase = await createClient();

    const { data, error } = await supabase.rpc("create_owner_account", {
      owner_email: email,
      owner_password: password,
      owner_full_name: fullName,
    });

    if (error) {
      console.error("RPC Error:", error);
      // Clean up postgres error messages
      if (error.message.includes("already exists")) {
        return { error: "An account with this email already exists." };
      }
      return { error: error.message || "Failed to provision owner account." };
    }

    revalidatePath("/admin/users");
    revalidatePath("/dashboard");
    
    return { 
      success: true, 
      user: data 
    };

  } catch (err: any) {
    console.error("Provisioning error:", err);
    return { error: err.message || "An unexpected error occurred." };
  }
}

export async function setOwnerAccountStatusAction(payload: {
  ownerId: string;
  isActive: boolean;
}) {
  try {
    const adminUser = await requireAdminUser();

    if (adminUser.role !== ADMIN_ROLES.SUPER_ADMIN) {
      return { error: "Unauthorized. Only Super Admins can manage owner accounts." };
    }

    if (!payload.ownerId) {
      return { error: "Owner account id is required." };
    }

    const supabase = await createClient();

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id, role, is_active")
      .eq("id", payload.ownerId)
      .maybeSingle();

    if (profileError || !profile) {
      console.error("Profile Fetch Error in Action:", profileError);
      return { error: profileError?.message || "Owner account not found." };
    }

    if (profile.role !== ADMIN_ROLES.OWNER) {
      return { error: "Only owner accounts can be managed from this workspace." };
    }

    const { error } = await supabase
      .from("profiles")
      .update({ is_active: payload.isActive })
      .eq("id", payload.ownerId)
      .eq("role", ADMIN_ROLES.OWNER);

    if (error) {
      return { error: error.message || "Failed to update owner account status." };
    }

    revalidatePath("/admin/users");
    revalidatePath("/dashboard");

    return { success: true };
  } catch (err: any) {
    console.error("Owner account status update error:", err);
    return { error: err.message || "An unexpected error occurred." };
  }
}
