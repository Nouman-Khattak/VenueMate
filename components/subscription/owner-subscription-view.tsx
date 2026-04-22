"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Clock3, CreditCard, Upload } from "lucide-react";

import { submitSubscriptionPaymentAction } from "@/app/actions/subscription-actions";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatCurrency, formatDate } from "@/lib/utils/format";
import type { OwnerSubscriptionSummary } from "@/types";

const methodLabels = {
  easypaisa: "Easypaisa",
  jazzcash: "JazzCash",
  bank_transfer: "Bank Transfer"
} as const;

function getStatusCopy(summary: OwnerSubscriptionSummary) {
  switch (summary.status) {
    case "active":
      return summary.expiresAt
        ? `Your access is active until ${formatDate(summary.expiresAt)}.`
        : "Your subscription is active.";
    case "pending":
      return "Your payment proof is pending review by the super admin.";
    case "expired":
      return "Your last paid month has expired. Renew to unlock operations again.";
    default:
      return "Your account needs the first monthly payment approval before operations unlock.";
  }
}

export function OwnerSubscriptionView({
  summary
}: {
  summary: OwnerSubscriptionSummary;
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const canSubmit = Boolean(summary.plan?.isActive) && !summary.hasPendingSubmission;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const result = await submitSubscriptionPaymentAction(formData);

      if (result?.error) {
        setError(result.error);
        return;
      }

      formRef.current?.reset();
      setSuccess("Payment proof uploaded. It is now waiting for super-admin review.");
      router.refresh();
    });
  };

  return (
    <div className="space-y-8 pb-10">
      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <article className="rounded-[2.5rem] border border-amber-500/15 bg-[linear-gradient(135deg,rgba(15,23,42,0.98),rgba(120,53,15,0.88))] p-8 text-white shadow-[0_30px_80px_rgba(15,23,42,0.28)]">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/10 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.3em] text-amber-100">
            <CreditCard className="h-4 w-4" />
            Monthly Billing
          </div>
          <h2 className="mt-5 font-bodoni text-4xl font-bold tracking-tight">Standard monthly access</h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-amber-50/80">
            Upload your payment receipt to activate or renew the owner workspace. Operations stay locked until the
            super admin approves the submission.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/60">Plan</p>
              <p className="mt-3 text-2xl font-semibold">{summary.plan?.name ?? "Standard"}</p>
              <p className="mt-1 text-sm text-white/70">
                {summary.plan
                  ? `${formatCurrency(summary.plan.amount)} every ${summary.plan.billingIntervalMonths} month`
                  : "Plan details unavailable"}
              </p>
            </div>
            <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/60">Status</p>
              <div className="mt-3">
                <StatusBadge value={summary.status} />
              </div>
              <p className="mt-3 text-sm text-white/70">{getStatusCopy(summary)}</p>
            </div>
          </div>
        </article>

        <article className="rounded-[2.25rem] border border-border/40 bg-card/80 p-6 shadow-sm ring-1 ring-white/10 backdrop-blur">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-amber-500">Payment routes</p>
          <h3 className="mt-2 font-bodoni text-3xl font-bold tracking-tight text-foreground">Send payment manually</h3>
          <div className="mt-6 space-y-4">
            {[
              {
                title: "Easypaisa",
                body: summary.plan?.easypaisaInstructions || "No Easypaisa instructions configured yet."
              },
              {
                title: "JazzCash",
                body: summary.plan?.jazzcashInstructions || "No JazzCash instructions configured yet."
              },
              {
                title: "Bank Transfer",
                body: summary.plan?.bankTransferInstructions || "No bank transfer instructions configured yet."
              }
            ].map((method) => (
              <div
                key={method.title}
                className="rounded-[1.5rem] border border-border/50 bg-background/70 p-4"
              >
                <p className="text-sm font-semibold text-foreground">{method.title}</p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{method.body}</p>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <article className="rounded-[2.25rem] border border-border/40 bg-card/80 p-6 shadow-sm ring-1 ring-white/10 backdrop-blur">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-amber-500">Upload receipt</p>
          <h3 className="mt-2 font-bodoni text-3xl font-bold tracking-tight text-foreground">Submit payment proof</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            One pending submission is allowed at a time. If a payment is rejected, you can upload a new receipt
            immediately.
          </p>

          {error ? (
            <div className="mt-5 rounded-2xl border border-rose-500/20 bg-rose-500/5 p-4 text-sm font-medium text-rose-600 dark:text-rose-300">
              {error}
            </div>
          ) : null}

          {success ? (
            <div className="mt-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm font-medium text-emerald-600 dark:text-emerald-300">
              {success}
            </div>
          ) : null}

          {!summary.plan?.isActive ? (
            <div className="mt-5 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm font-medium text-amber-700 dark:text-amber-300">
              The Standard plan is currently inactive. Contact the super admin before submitting a payment.
            </div>
          ) : null}

          <form ref={formRef} onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="rounded-[1.5rem] border border-border/50 bg-background/70 p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-muted-foreground">Monthly amount</p>
              <p className="mt-2 text-2xl font-semibold text-foreground">
                {summary.plan ? formatCurrency(summary.plan.amount) : "Unavailable"}
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">Payment method</label>
              <select
                name="paymentMethod"
                required
                disabled={!canSubmit || isPending}
                className="w-full rounded-2xl border border-border/50 bg-background px-4 py-3 text-sm outline-none transition focus:border-amber-500/40 focus:ring-2 focus:ring-amber-500/10"
              >
                <option value="easypaisa">Easypaisa</option>
                <option value="jazzcash">JazzCash</option>
                <option value="bank_transfer">Bank Transfer</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">Transaction ID</label>
              <input
                name="transactionId"
                required
                disabled={!canSubmit || isPending}
                placeholder="Enter the payment reference / transaction ID"
                className="w-full rounded-2xl border border-border/50 bg-background px-4 py-3 text-sm outline-none transition focus:border-amber-500/40 focus:ring-2 focus:ring-amber-500/10"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">Receipt file</label>
              <input
                type="file"
                name="receipt"
                accept="image/*,.pdf"
                required
                disabled={!canSubmit || isPending}
                className="w-full rounded-2xl border border-dashed border-border/70 bg-background px-4 py-3 text-sm"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">Optional note</label>
              <textarea
                name="note"
                rows={3}
                disabled={!canSubmit || isPending}
                placeholder="Anything the super admin should know about this payment"
                className="w-full rounded-2xl border border-border/50 bg-background px-4 py-3 text-sm outline-none transition focus:border-amber-500/40 focus:ring-2 focus:ring-amber-500/10"
              />
            </div>

            <button
              type="submit"
              disabled={!canSubmit || isPending}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-amber-500 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Upload className="h-4 w-4" />
              {summary.hasPendingSubmission ? "Submission pending review" : isPending ? "Uploading..." : "Submit payment proof"}
            </button>
          </form>
        </article>

        <article className="rounded-[2.25rem] border border-border/40 bg-card/80 p-6 shadow-sm ring-1 ring-white/10 backdrop-blur">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-amber-500">Submission history</p>
          <h3 className="mt-2 font-bodoni text-3xl font-bold tracking-tight text-foreground">Recent billing activity</h3>

          <div className="mt-6 space-y-4">
            {summary.submissions.length === 0 ? (
              <div className="rounded-[1.75rem] border border-dashed border-border/60 bg-background/50 p-8 text-center">
                <Clock3 className="mx-auto h-8 w-8 text-muted-foreground" />
                <p className="mt-3 text-sm font-semibold text-foreground">No subscription payments submitted yet.</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Use the form on the left to upload the first activation payment.
                </p>
              </div>
            ) : (
              summary.submissions.map((submission) => (
                <div
                  key={submission.id}
                  className="rounded-[1.75rem] border border-border/50 bg-background/65 p-5"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <StatusBadge value={submission.status} />
                        <span className="text-xs font-medium text-muted-foreground">
                          {methodLabels[submission.paymentMethod]} • {submission.transactionId}
                        </span>
                      </div>
                      <p className="mt-3 text-lg font-semibold text-foreground">{formatCurrency(submission.amount)}</p>
                      <p className="mt-1 text-sm text-muted-foreground">Submitted {formatDate(submission.createdAt)}</p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      {submission.receiptUrl ? (
                        <a
                          href={submission.receiptUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-full border border-border/60 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-foreground transition hover:border-amber-500/30 hover:text-amber-600"
                        >
                          View receipt
                        </a>
                      ) : null}
                    </div>
                  </div>

                  {submission.note ? (
                    <div className="mt-4 rounded-2xl border border-border/50 bg-card/70 p-4 text-sm text-muted-foreground">
                      {submission.note}
                    </div>
                  ) : null}

                  {submission.status === "approved" && submission.effectivePeriodEnd ? (
                    <div className="mt-4 flex items-start gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                      <p>Approved. This payment covers access until {formatDate(submission.effectivePeriodEnd)}.</p>
                    </div>
                  ) : null}

                  {submission.status === "rejected" ? (
                    <div className="mt-4 flex items-start gap-3 rounded-2xl border border-rose-500/20 bg-rose-500/5 p-4 text-sm text-rose-700 dark:text-rose-300">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <p>{submission.rejectionReason || "Rejected by the super admin. Upload a corrected payment proof to continue."}</p>
                    </div>
                  ) : null}
                </div>
              ))
            )}
          </div>
        </article>
      </section>
    </div>
  );
}
