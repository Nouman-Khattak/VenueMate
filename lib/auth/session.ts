import "server-only";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  ADMIN_ROLES,
  type AdminRole,
  type AdminUser,
  type SubscriptionStatus
} from "@/types";

function getDerivedSubscriptionStatus(
  role: AdminRole,
  status: string | null | undefined,
  expiresAt: string | null | undefined
): SubscriptionStatus {
  if (role !== ADMIN_ROLES.OWNER) {
    return "active";
  }

  if (status === "pending") {
    return "pending";
  }

  if (status === "active" && expiresAt) {
    return new Date(expiresAt).getTime() > Date.now() ? "active" : "expired";
  }

  if (status === "expired") {
    return "expired";
  }

  return "inactive";
}

export async function getCurrentAdminUser(): Promise<AdminUser | null> {
  const supabase = await createClient();

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return null;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (profileError) {
      console.error("Critical Profile Fetch Error:", profileError.message);
      
      // FALLBACK: If the database is blocked (RLS recursion) or out of sync,
      // but Auth metadata confirms this is a Super Admin, allow access.
      const metaRole = user.user_metadata?.role;
      if (metaRole === ADMIN_ROLES.SUPER_ADMIN) {
        return {
          id: user.id,
          email: user.email!,
          fullName: user.user_metadata?.full_name || "Super Admin",
          role: ADMIN_ROLES.SUPER_ADMIN,
          isActive: true,
          subscriptionStatus: "active",
          hasOperationalAccess: true,
          createdAt: user.created_at
        };
      }
      return null;
    }

    if (!profile || !profile.is_active) {
      return null;
    }

    const subscriptionStatus = getDerivedSubscriptionStatus(
      profile.role as AdminRole,
      profile.subscription_status,
      profile.subscription_expires_at
    );
    const hasOperationalAccess =
      (profile.role as AdminRole) === ADMIN_ROLES.SUPER_ADMIN ||
      subscriptionStatus === "active";

    return {
      id: user.id,
      email: user.email!,
      fullName: profile.full_name,
      role: profile.role as AdminRole,
      phoneNumber: profile.phone_number,
      businessName: profile.business_name,
      businessAddress: profile.business_address,
      city: profile.city,
      companyRegistration: profile.company_registration,
      isActive: profile.is_active,
      subscriptionStatus,
      subscriptionExpiresAt: profile.subscription_expires_at,
      subscriptionPlanId: profile.subscription_plan_id,
      hasOperationalAccess,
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

export async function requireOwnerUser(): Promise<AdminUser> {
  const user = await requireAdminUser();

  if (user.role !== ADMIN_ROLES.OWNER) {
    redirect("/dashboard");
  }

  return user;
}

export async function requireSubscribedOwnerUser(): Promise<AdminUser> {
  const user = await requireOwnerUser();

  if (!user.hasOperationalAccess) {
    redirect("/subscription");
  }

  return user;
}

export async function requireSuperAdminUser(): Promise<AdminUser> {
  const user = await requireAdminUser();

  if (user.role !== ADMIN_ROLES.SUPER_ADMIN) {
    redirect("/dashboard");
  }

  return user;
}
