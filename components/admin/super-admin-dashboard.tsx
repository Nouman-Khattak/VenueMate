"use client";

import { motion } from "framer-motion";
import {
  Building2,
  FolderKanban,
  ShieldCheck,
  Sparkles,
  Users2
} from "lucide-react";

import type { OwnerAccountSummary, SuperAdminOverview } from "@/types";
import { formatDate } from "@/lib/utils/format";
import { StatusBadge } from "@/components/shared/status-badge";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08
    }
  }
};

const item = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0 }
};

const statCards = [
  {
    key: "totalOwners",
    label: "Owner Accounts",
    hint: "Provisioned tenants",
    icon: Users2
  },
  {
    key: "activeOwners",
    label: "Active Accounts",
    hint: "Can sign in today",
    icon: ShieldCheck
  },
  {
    key: "pendingSetupOwners",
    label: "Setup Queue",
    hint: "Need venue or hall setup",
    icon: FolderKanban
  },
  {
    key: "totalVenues",
    label: "Portfolio Footprint",
    hint: "Venue records created",
    icon: Building2
  }
] as const;

function getOnboardingLabel(account: OwnerAccountSummary) {
  if (account.onboardingState === "portfolio_ready") {
    return "portfolio ready";
  }

  if (account.onboardingState === "venue_pending") {
    return "venue created";
  }

  return "account provisioned";
}

export function SuperAdminDashboard({
  overview
}: {
  overview: SuperAdminOverview;
}) {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-10"
    >
      <motion.section
        variants={item}
        className="relative overflow-hidden rounded-[2.75rem] border border-sky-500/15 bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.18),_transparent_42%),linear-gradient(135deg,rgba(15,23,42,0.98),rgba(15,23,42,0.82)_55%,rgba(12,74,110,0.75))] p-8 text-slate-50 shadow-[0_35px_80px_rgba(15,23,42,0.28)]"
      >
        <div className="absolute inset-y-0 right-0 w-1/2 bg-[radial-gradient(circle_at_center,_rgba(56,189,248,0.22),_transparent_62%)]" />
        <div className="relative z-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/20 bg-sky-400/10 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.35em] text-sky-200">
              <Sparkles size={14} />
              Platform overview
            </div>
            <div className="space-y-3">
              <h2 className="font-bodoni text-4xl font-bold tracking-tight md:text-5xl">
                Super admin stays in the control layer.
              </h2>
              <p className="max-w-2xl text-sm leading-7 text-slate-300 md:text-base">
                This workspace is intentionally limited to owner-account provisioning and platform-level health.
                Venue operations, bookings, halls, and menus stay in the owner workspace where they belong.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5 backdrop-blur">
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400">Portfolio ready</p>
              <p className="mt-4 font-bodoni text-4xl font-bold text-slate-50">{overview.portfolioReadyOwners}</p>
              <p className="mt-2 text-sm text-slate-300">Owners with both venue and hall setup completed.</p>
            </div>
            <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5 backdrop-blur">
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400">Inactive accounts</p>
              <p className="mt-4 font-bodoni text-4xl font-bold text-slate-50">{overview.inactiveOwners}</p>
              <p className="mt-2 text-sm text-slate-300">Accounts currently paused from the platform workspace.</p>
            </div>
          </div>
        </div>
      </motion.section>

      <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {statCards.map(({ key, label, hint, icon: Icon }) => (
          <motion.article
            key={key}
            variants={item}
            className="group rounded-[2rem] border border-border/40 bg-card/80 p-6 shadow-sm ring-1 ring-white/10 backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:border-sky-500/20 hover:shadow-xl"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-muted-foreground/70">
                {label}
              </span>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-500/10 text-sky-500 transition-colors duration-300 group-hover:bg-sky-500 group-hover:text-slate-950">
                <Icon size={20} />
              </div>
            </div>
            <div className="mt-6">
              <p className="font-bodoni text-5xl font-bold tracking-tight text-foreground">
                {overview[key]}
              </p>
              <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.24em] text-muted-foreground/60">
                {hint}
              </p>
            </div>
          </motion.article>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <motion.article
          variants={item}
          className="rounded-[2.25rem] border border-border/40 bg-card/80 p-6 shadow-sm ring-1 ring-white/10 backdrop-blur"
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-sky-500">Recent owner accounts</p>
              <h3 className="mt-2 font-bodoni text-3xl font-bold tracking-tight text-foreground">
                New provisioning activity
              </h3>
            </div>
            <div className="rounded-full border border-sky-500/20 bg-sky-500/10 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.25em] text-sky-500">
              Last {overview.recentOwners.length}
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {overview.recentOwners.map((account) => (
              <div
                key={account.id}
                className="flex flex-col gap-4 rounded-[1.75rem] border border-border/50 bg-background/65 p-5 md:flex-row md:items-center md:justify-between"
              >
                <div>
                  <p className="text-lg font-semibold text-foreground">{account.fullName}</p>
                  <p className="text-sm text-muted-foreground">{account.email}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <StatusBadge value={account.isActive ? "active" : "inactive"} />
                  <span className="rounded-full border border-border/60 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                    {getOnboardingLabel(account)}
                  </span>
                  <span className="text-xs text-muted-foreground/75">
                    Added {formatDate(account.createdAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </motion.article>

        <motion.article
          variants={item}
          className="rounded-[2.25rem] border border-border/40 bg-card/80 p-6 shadow-sm ring-1 ring-white/10 backdrop-blur"
        >
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-sky-500">Workspace contract</p>
          <h3 className="mt-2 font-bodoni text-3xl font-bold tracking-tight text-foreground">
            Guardrails for platform admins
          </h3>

          <div className="mt-6 space-y-4">
            {[
              "Provision new owner accounts and control account activation only.",
              "Use aggregate portfolio counts without opening owner-managed records.",
              "Keep venue, hall, menu, booking, and invoice operations inside the owner workspace."
            ].map((rule) => (
              <div
                key={rule}
                className="flex gap-3 rounded-[1.5rem] border border-border/50 bg-background/65 p-4"
              >
                <div className="mt-1 h-2.5 w-2.5 rounded-full bg-sky-500 shadow-[0_0_14px_rgba(14,165,233,0.35)]" />
                <p className="text-sm leading-6 text-muted-foreground">{rule}</p>
              </div>
            ))}
          </div>
        </motion.article>
      </section>
    </motion.div>
  );
}
