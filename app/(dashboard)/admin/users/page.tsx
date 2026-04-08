import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { requireAdminUser } from "@/lib/auth/session";
import { getAdminUsers } from "@/lib/supabase/data";

import { ProvisionOwnerCard } from "@/components/admin/provision-owner-card";

export default async function AdminUsersPage() {
  const user = await requireAdminUser();

  if (user.role !== "super_admin") {
    return (
      <div className="rounded-[28px] border border-border/80 bg-surface p-6 shadow-soft">
        <p className="font-semibold text-ink">Only super admins can access this area.</p>
      </div>
    );
  }

  const adminUsers = await getAdminUsers();

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Platform Control"
        title="Admin Users"
        description="Provision hall owners, review role assignments, and manage account access."
      />

      <ProvisionOwnerCard />

      <div className="grid gap-4">
        {adminUsers.map((admin: any) => (
          <article
            key={admin.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-[28px] border border-border/80 bg-surface p-5 shadow-soft"
          >
            <div>
              <p className="font-semibold text-ink">{admin.fullName}</p>
              <p className="text-sm text-ink/60">{admin.email}</p>
            </div>
            <div className="flex items-center gap-3">
              {admin.role === "owner" ? (
                <p className="text-sm text-ink/50">{admin.hallCount} halls assigned</p>
              ) : null}
              <StatusBadge value={admin.isActive ? "active" : "inactive"} />
              <StatusBadge value={admin.role} />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
