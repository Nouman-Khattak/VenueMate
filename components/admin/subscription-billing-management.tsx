"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, CreditCard, XCircle } from "lucide-react";

import {
  reviewSubscriptionPaymentAction,
  updateStandardSubscriptionPlanAction
} from "@/app/actions/subscription-actions";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatCurrency, formatDate } from "@/lib/utils/format";
import type { SubscriptionPaymentSubmission, SubscriptionPlan } from "@/types";

const methodLabels = {
  easypaisa: "Easypaisa",
  jazzcash: "JazzCash",
  bank_transfer: "Bank Transfer"
} as const;

export function SubscriptionBillingManagement({
  plan,
  submissions
}: {
  plan: SubscriptionPlan | null;
  submissions: SubscriptionPaymentSubmission[];
}) {
  const router = useRouter();
  const [planError, setPlanError] = useState<string | null>(null);
  const [planSuccess, setPlanSuccess] = useState<string | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [rejectionReasons, setRejectionReasons] = useState<Record<string, string>>({});
  const [isPlanPending, startPlanTransition] = useTransition();
  const [isReviewPending, startReviewTransition] = useTransition();

  const pendingSubmissions = useMemo(
    () => submissions.filter((submission) => submission.status === "pending"),
    [submissions]
  );
  const reviewedSubmissions = useMemo(
    () => submissions.filter((submission) => submission.status !== "pending"),
    [submissions]
  );

  const handlePlanSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPlanError(null);
    setPlanSuccess(null);

    const formData = new FormData(event.currentTarget);

    startPlanTransition(async () => {
      const result = await updateStandardSubscriptionPlanAction(formData);

      if (result?.error) {
        setPlanError(result.error);
        return;
      }

      setPlanSuccess("Standard plan updated.");
      router.refresh();
    });
  };

  const handleReview = (submissionId: string, action: "approve" | "reject") => {
    setReviewError(null);

    const formData = new FormData();
    formData.set("submissionId", submissionId);
    formData.set("action", action);

    if (action === "reject") {
      formData.set("rejectionReason", rejectionReasons[submissionId] || "");
    }

    startReviewTransition(async () => {
      const result = await reviewSubscriptionPaymentAction(formData);

      if (result?.error) {
        setReviewError(result.error);
        return;
      }

      setRejectionReasons((current) => ({ ...current, [submissionId]: "" }));
      router.refresh();
    });
  };

  return (
    <div className="space-y-8 pb-10">
      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <article className="rounded-[2.25rem] border border-sky-500/15 bg-[linear-gradient(135deg,rgba(15,23,42,0.98),rgba(3,105,161,0.84))] p-8 text-white shadow-[0_30px_80px_rgba(15,23,42,0.26)]">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/20 bg-sky-400/10 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.3em] text-sky-100">
            <CreditCard className="h-4 w-4" />
            Standard Plan
          </div>
          <h2 className="mt-5 font-bodoni text-4xl font-bold tracking-tight">Manage monthly owner billing</h2>
          <p className="mt-4 max-w-xl text-sm leading-7 text-slate-200/85">
            Configure the single active plan owners use for first activation and monthly renewal, then review uploaded
            payment receipts from the queue.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-[1.6rem] border border-white/10 bg-white/5 p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/60">Current price</p>
              <p className="mt-3 text-2xl font-semibold">{plan ? formatCurrency(plan.amount) : "Unavailable"}</p>
            </div>
            <div className="rounded-[1.6rem] border border-white/10 bg-white/5 p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/60">Interval</p>
              <p className="mt-3 text-2xl font-semibold">{plan?.billingIntervalMonths ?? 1} month</p>
            </div>
            <div className="rounded-[1.6rem] border border-white/10 bg-white/5 p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/60">Queue</p>
              <p className="mt-3 text-2xl font-semibold">{pendingSubmissions.length} pending</p>
            </div>
          </div>
        </article>

        <article className="rounded-[2.25rem] border border-border/40 bg-card/80 p-6 shadow-sm ring-1 ring-white/10 backdrop-blur">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-sky-500">Configuration</p>
          <h3 className="mt-2 font-bodoni text-3xl font-bold tracking-tight text-foreground">Standard plan settings</h3>

          {planError ? (
            <div className="mt-5 rounded-2xl border border-rose-500/20 bg-rose-500/5 p-4 text-sm font-medium text-rose-600 dark:text-rose-300">
              {planError}
            </div>
          ) : null}

          {planSuccess ? (
            <div className="mt-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm font-medium text-emerald-600 dark:text-emerald-300">
              {planSuccess}
            </div>
          ) : null}

          <form onSubmit={handlePlanSubmit} className="mt-6 space-y-4">
            <input type="hidden" name="planId" value={plan?.id ?? ""} />

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">Monthly amount (PKR)</label>
              <input
                name="amount"
                type="number"
                min="1"
                defaultValue={plan?.amount ?? 15000}
                required
                className="w-full rounded-2xl border border-border/50 bg-background px-4 py-3 text-sm outline-none transition focus:border-sky-500/40 focus:ring-2 focus:ring-sky-500/10"
              />
            </div>

            <label className="flex items-center gap-3 rounded-2xl border border-border/50 bg-background px-4 py-3 text-sm font-medium text-foreground">
              <input type="checkbox" name="isActive" value="true" defaultChecked={plan?.isActive ?? true} />
              Plan is active for owner submissions
            </label>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">Easypaisa instructions</label>
              <textarea
                name="easypaisaInstructions"
                rows={3}
                defaultValue={plan?.easypaisaInstructions ?? ""}
                className="w-full rounded-2xl border border-border/50 bg-background px-4 py-3 text-sm outline-none transition focus:border-sky-500/40 focus:ring-2 focus:ring-sky-500/10"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">JazzCash instructions</label>
              <textarea
                name="jazzcashInstructions"
                rows={3}
                defaultValue={plan?.jazzcashInstructions ?? ""}
                className="w-full rounded-2xl border border-border/50 bg-background px-4 py-3 text-sm outline-none transition focus:border-sky-500/40 focus:ring-2 focus:ring-sky-500/10"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">Bank transfer instructions</label>
              <textarea
                name="bankTransferInstructions"
                rows={3}
                defaultValue={plan?.bankTransferInstructions ?? ""}
                className="w-full rounded-2xl border border-border/50 bg-background px-4 py-3 text-sm outline-none transition focus:border-sky-500/40 focus:ring-2 focus:ring-sky-500/10"
              />
            </div>

            <button
              type="submit"
              disabled={!plan || isPlanPending}
              className="inline-flex w-full items-center justify-center rounded-full bg-sky-500 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPlanPending ? "Saving..." : "Save Standard plan"}
            </button>
          </form>
        </article>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <article className="rounded-[2.25rem] border border-border/40 bg-card/80 p-6 shadow-sm ring-1 ring-white/10 backdrop-blur">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-sky-500">Pending queue</p>
          <h3 className="mt-2 font-bodoni text-3xl font-bold tracking-tight text-foreground">Review owner payments</h3>

          {reviewError ? (
            <div className="mt-5 rounded-2xl border border-rose-500/20 bg-rose-500/5 p-4 text-sm font-medium text-rose-600 dark:text-rose-300">
              {reviewError}
            </div>
          ) : null}

          <div className="mt-6 space-y-4">
            {pendingSubmissions.length === 0 ? (
              <div className="rounded-[1.75rem] border border-dashed border-border/60 bg-background/50 p-8 text-center text-sm text-muted-foreground">
                No payment receipts are waiting for review.
              </div>
            ) : (
              pendingSubmissions.map((submission) => (
                <div
                  key={submission.id}
                  className="rounded-[1.75rem] border border-border/50 bg-background/65 p-5"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <StatusBadge value={submission.status} />
                        <span className="text-xs text-muted-foreground">
                          {methodLabels[submission.paymentMethod]} • {submission.transactionId}
                        </span>
                      </div>
                      <p className="mt-3 text-lg font-semibold text-foreground">{submission.ownerName}</p>
                      <p className="text-sm text-muted-foreground">{submission.ownerEmail}</p>
                      <p className="mt-2 text-sm font-medium text-foreground">{formatCurrency(submission.amount)}</p>
                      <p className="mt-1 text-sm text-muted-foreground">Submitted {formatDate(submission.createdAt)}</p>
                    </div>

                    {submission.receiptUrl ? (
                      <a
                        href={submission.receiptUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-full border border-border/60 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-foreground transition hover:border-sky-500/30 hover:text-sky-600"
                      >
                        Open receipt
                      </a>
                    ) : null}
                  </div>

                  {submission.note ? (
                    <div className="mt-4 rounded-2xl border border-border/50 bg-card/70 p-4 text-sm text-muted-foreground">
                      {submission.note}
                    </div>
                  ) : null}

                  <div className="mt-4 grid gap-3">
                    <textarea
                      rows={2}
                      value={rejectionReasons[submission.id] || ""}
                      onChange={(event) =>
                        setRejectionReasons((current) => ({
                          ...current,
                          [submission.id]: event.target.value
                        }))
                      }
                      placeholder="Required only if you reject this payment"
                      className="w-full rounded-2xl border border-border/50 bg-background px-4 py-3 text-sm outline-none transition focus:border-sky-500/40 focus:ring-2 focus:ring-sky-500/10"
                    />
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <button
                        type="button"
                        disabled={isReviewPending}
                        onClick={() => handleReview(submission.id, "approve")}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-emerald-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={isReviewPending}
                        onClick={() => handleReview(submission.id, "reject")}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-rose-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-rose-400 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <XCircle className="h-4 w-4" />
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </article>

        <article className="rounded-[2.25rem] border border-border/40 bg-card/80 p-6 shadow-sm ring-1 ring-white/10 backdrop-blur">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-sky-500">History</p>
          <h3 className="mt-2 font-bodoni text-3xl font-bold tracking-tight text-foreground">Reviewed submissions</h3>

          <div className="mt-6 space-y-4">
            {reviewedSubmissions.length === 0 ? (
              <div className="rounded-[1.75rem] border border-dashed border-border/60 bg-background/50 p-8 text-center text-sm text-muted-foreground">
                No subscription submissions have been reviewed yet.
              </div>
            ) : (
              reviewedSubmissions.map((submission) => (
                <div
                  key={submission.id}
                  className="rounded-[1.75rem] border border-border/50 bg-background/65 p-5"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <StatusBadge value={submission.status} />
                        <span className="text-xs text-muted-foreground">
                          {submission.ownerName} • {methodLabels[submission.paymentMethod]}
                        </span>
                      </div>
                      <p className="mt-3 text-lg font-semibold text-foreground">{formatCurrency(submission.amount)}</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Reviewed {submission.reviewedAt ? formatDate(submission.reviewedAt) : "recently"}
                        {submission.reviewedByName ? ` by ${submission.reviewedByName}` : ""}
                      </p>
                    </div>

                    {submission.receiptUrl ? (
                      <a
                        href={submission.receiptUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-full border border-border/60 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-foreground transition hover:border-sky-500/30 hover:text-sky-600"
                      >
                        Open receipt
                      </a>
                    ) : null}
                  </div>

                  {submission.status === "approved" && submission.effectivePeriodEnd ? (
                    <p className="mt-4 text-sm text-emerald-700 dark:text-emerald-300">
                      Access extends until {formatDate(submission.effectivePeriodEnd)}.
                    </p>
                  ) : null}

                  {submission.status === "rejected" && submission.rejectionReason ? (
                    <p className="mt-4 text-sm text-rose-700 dark:text-rose-300">{submission.rejectionReason}</p>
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
