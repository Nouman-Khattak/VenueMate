import { ProvisionOwnerCard } from "@/components/admin/provision-owner-card";
import { OwnerAccountStatusButton } from "@/components/admin/owner-account-status-button";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatDate } from "@/lib/utils/format";
import type { OwnerAccountSummary } from "@/types";

function getOnboardingCopy(account: OwnerAccountSummary) {
  if (account.onboardingState === "portfolio_ready") {
    return "Venue and hall setup completed";
  }

  if (account.onboardingState === "venue_pending") {
    return "Venue exists, hall setup still pending";
  }

  return "Account created, owner setup has not started";
}

export function OwnerAccountManagement({
  ownerAccounts
}: {
  ownerAccounts: OwnerAccountSummary[];
}) {
  return (
    <div className="space-y-8">
      <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <article className="overflow-hidden rounded-[2.25rem] border border-sky-500/15 bg-[linear-gradient(135deg,rgba(15,23,42,0.97),rgba(12,74,110,0.84))] p-6 text-slate-50 shadow-[0_24px_60px_rgba(15,23,42,0.24)]">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/20 bg-sky-400/10 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.28em] text-sky-200">
            Owner lifecycle
          </div>
          <h3 className="mt-5 font-bodoni text-4xl font-bold tracking-tight">
            Provision accounts without stepping into owner operations.
          </h3>
          <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300">
            Super admins create owner accounts, manage activation state, and monitor setup progress. Venue,
            hall, and menu operations remain outside this workspace by design.
          </p>
        </article>

        <ProvisionOwnerCard />
      </section>

      <section className="rounded-[2.25rem] border border-border/40 bg-card/80 p-6 shadow-sm ring-1 ring-white/10 backdrop-blur">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-sky-500">Owner roster</p>
            <h3 className="mt-2 font-bodoni text-3xl font-bold tracking-tight text-foreground">
              Platform account control
            </h3>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              Activation status is the only lifecycle control exposed here. Setup progress is summarized without opening owner-managed records.
            </p>
          </div>
          <div className="rounded-full border border-border/60 bg-background/65 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.24em] text-muted-foreground">
            {ownerAccounts.length} owner accounts
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {ownerAccounts.map((account) => (
            <article
              key={account.id}
              className="rounded-[1.9rem] border border-border/50 bg-background/65 p-5 transition-all duration-300 hover:border-sky-500/20 hover:shadow-lg"
            >
              <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                <div className="space-y-3">
                  <div>
                    <h4 className="text-xl font-semibold text-foreground">{account.fullName}</h4>
                    <p className="text-sm text-muted-foreground">{account.email}</p>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <StatusBadge value={account.isActive ? "active" : "inactive"} />
                    <StatusBadge value={account.subscriptionStatus} />
                    <span className="rounded-full border border-sky-500/20 bg-sky-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-sky-600 dark:text-sky-300">
                      {account.onboardingState.replace("_", " ")}
                    </span>
                    <span className="rounded-full border border-border/60 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                      Added {formatDate(account.createdAt)}
                    </span>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3 xl:min-w-[420px]">
                  <div className="rounded-[1.4rem] border border-border/60 bg-card/80 p-4">
                    <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-muted-foreground/70">Venues</p>
                    <p className="mt-2 font-bodoni text-3xl font-bold text-foreground">{account.venueCount}</p>
                  </div>
                  <div className="rounded-[1.4rem] border border-border/60 bg-card/80 p-4">
                    <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-muted-foreground/70">Halls</p>
                    <p className="mt-2 font-bodoni text-3xl font-bold text-foreground">{account.hallCount}</p>
                  </div>
                  <div className="rounded-[1.4rem] border border-border/60 bg-card/80 p-4">
                    <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-muted-foreground/70">Setup</p>
                    <p className="mt-2 text-sm font-semibold text-foreground">{getOnboardingCopy(account)}</p>
                  </div>
                  <div className="rounded-[1.4rem] border border-border/60 bg-card/80 p-4 sm:col-span-3 xl:col-span-1">
                    <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-muted-foreground/70">Subscription</p>
                    <p className="mt-2 text-sm font-semibold text-foreground">
                      {account.subscriptionExpiresAt
                        ? `${account.subscriptionStatus === "expired" ? "Expired" : "Active"} until ${formatDate(account.subscriptionExpiresAt)}`
                        : account.subscriptionStatus === "pending"
                          ? "Pending payment review"
                          : "Awaiting activation"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex justify-end">
                <OwnerAccountStatusButton ownerId={account.id} isActive={account.isActive} />
              </div>
            </article>
          ))}

          {ownerAccounts.length === 0 ? (
            <div className="rounded-[1.9rem] border border-dashed border-border/60 bg-background/50 p-10 text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-sky-500">No owner accounts yet</p>
              <p className="mt-3 text-sm text-muted-foreground">
                Start by provisioning the first hall owner from the command card above.
              </p>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
