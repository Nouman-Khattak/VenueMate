import { PageHeader } from "@/components/shared/page-header";
import { requireAdminUser } from "@/lib/auth/session";

export default async function SettingsPage() {
  const user = await requireAdminUser();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Preferences"
        title="Settings"
        description="Manage admin profile details, role visibility, and notification preferences."
      />

      <div className="grid gap-6 xl:grid-cols-2">
        <article className="rounded-[28px] border border-border/80 bg-surface p-5 shadow-soft">
          <h2 className="font-display text-2xl text-ink">Profile</h2>
          <div className="mt-5 space-y-3 rounded-3xl bg-white p-4">
            <p className="font-medium text-ink">{user.fullName}</p>
            <p className="text-sm text-ink/60">{user.email}</p>
            <p className="text-sm text-ink/60">Role: {user.role.replace("_", " ")}</p>
          </div>
        </article>

        <article className="rounded-[28px] border border-border/80 bg-surface p-5 shadow-soft">
          <h2 className="font-display text-2xl text-ink">Notification preferences</h2>
          <div className="mt-5 space-y-3">
            {[
              "New booking requests",
              "Payment confirmations",
              "Upcoming event reminders"
            ].map((item) => (
              <label
                key={item}
                className="flex items-center justify-between rounded-3xl border border-border/80 bg-white px-4 py-4"
              >
                <span className="text-sm font-medium text-ink">{item}</span>
                <input type="checkbox" defaultChecked />
              </label>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
}
