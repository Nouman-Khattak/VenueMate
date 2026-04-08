import "server-only";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { AdminRole, AdminUser } from "@/types";

export async function getCurrentAdminUser(): Promise<AdminUser | null> {
  const supabase = await createClient();

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return null;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (!profile || !profile.is_active) {
      return null;
    }

    return {
      id: user.id,
      email: user.email!,
      fullName: profile.full_name,
      role: profile.role as AdminRole,
      phoneNumber: profile.phone_number,
      isActive: profile.is_active,
      createdAt: profile.created_at
    };
  } catch (error) {
    console.error("Session error:", error);
    return null;
  }
}

export async function requireAdminUser(): Promise<AdminUser> {
  const user = await getCurrentAdminUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}
