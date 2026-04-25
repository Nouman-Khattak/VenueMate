"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { requireOwnerUser, requireSuperAdminUser } from "@/lib/auth/session";
import {
  subscriptionPaymentSubmissionSchema,
  subscriptionPlanSchema,
  subscriptionReviewSchema
} from "@/lib/schemas/admin";

function addMonths(date: Date, months: number) {
  const next = new Date(date);
  next.setMonth(next.getMonth() + months);
  return next;
}

export async function updateStandardSubscriptionPlanAction(formData: FormData) {
  const adminUser = await requireSuperAdminUser();
  const supabase = await createClient();

  const planId = String(formData.get("planId") ?? "");
  const parsed = subscriptionPlanSchema.safeParse({
    amount: formData.get("amount"),
    isActive: formData.get("isActive") === "true",
    easypaisaInstructions: formData.get("easypaisaInstructions"),
    jazzcashInstructions: formData.get("jazzcashInstructions"),
    bankTransferInstructions: formData.get("bankTransferInstructions")
  });

  if (!planId || !parsed.success) {
    return {
      error: "Enter a valid monthly amount and payment instructions for all methods."
    };
  }

  const { error } = await supabase
    .from("subscription_plans")
    .update({
      amount: parsed.data.amount,
      is_active: parsed.data.isActive,
      easypaisa_instructions: parsed.data.easypaisaInstructions,
      jazzcash_instructions: parsed.data.jazzcashInstructions,
      bank_transfer_instructions: parsed.data.bankTransferInstructions,
      updated_at: new Date().toISOString()
    })
    .eq("id", planId)
    .eq("code", "standard");

  if (error) {
    return { error: error.message || "Failed to update the Standard plan." };
  }

  await supabase.from("audit_logs").insert({
    actor_id: adminUser.id,
    action: "subscription_plan_updated"
  });

  revalidatePath("/admin/subscriptions");
  revalidatePath("/subscription");
  return { success: true };
}

export async function submitSubscriptionPaymentAction(formData: FormData) {
  const user = await requireOwnerUser();
  const supabase = await createClient();
  const receipt = formData.get("receipt");

  const parsed = subscriptionPaymentSubmissionSchema.safeParse({
    paymentMethod: formData.get("paymentMethod"),
    transactionId: formData.get("transactionId"),
    note: formData.get("note") || undefined
  });

  if (!parsed.success || !(receipt instanceof File) || receipt.size === 0) {
    return {
      error: "Payment method, transaction ID, and receipt are required."
    };
  }

  const [{ data: plan, error: planError }, { data: pendingSubmission }] = await Promise.all([
    supabase
      .from("subscription_plans")
      .select("*")
      .eq("code", "standard")
      .eq("is_active", true)
      .single(),
    supabase
      .from("subscription_payment_submissions")
      .select("id")
      .eq("owner_id", user.id)
      .eq("status", "pending")
      .maybeSingle()
  ]);

  if (planError || !plan) {
    return { error: "The Standard plan is not available right now." };
  }

  if (pendingSubmission) {
    return { error: "You already have a payment submission pending review." };
  }

  const submissionId = crypto.randomUUID();
  const fileExt = receipt.name.split(".").pop() || "jpg";
  const receiptPath = `${user.id}/${submissionId}-receipt.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from("subscription-receipts")
    .upload(receiptPath, receipt, {
      cacheControl: "3600",
      upsert: false
    });

  if (uploadError) {
    return { error: uploadError.message || "Failed to upload the receipt." };
  }

  const { error: insertError } = await supabase
    .from("subscription_payment_submissions")
    .insert({
      id: submissionId,
      owner_id: user.id,
      plan_id: plan.id,
      amount: plan.amount,
      payment_method: parsed.data.paymentMethod,
      transaction_id: parsed.data.transactionId,
      receipt_path: receiptPath,
      note: parsed.data.note,
      status: "pending"
    });

  if (insertError) {
    return { error: insertError.message || "Failed to save the payment submission." };
  }

  if (!user.hasOperationalAccess) {
    await supabase
      .from("profiles")
      .update({
        subscription_plan_id: plan.id,
        subscription_status: "pending",
        subscription_last_submission_id: submissionId
      })
      .eq("id", user.id);
  } else {
    await supabase
      .from("profiles")
      .update({
        subscription_plan_id: plan.id,
        subscription_last_submission_id: submissionId
      })
      .eq("id", user.id);
  }

  await supabase.from("audit_logs").insert({
    actor_id: user.id,
    action: "subscription_payment_submitted"
  });

  revalidatePath("/subscription");
  revalidatePath("/admin/subscriptions");
  revalidatePath("/admin/users");
  return { success: true };
}

export async function reviewSubscriptionPaymentAction(formData: FormData) {
  const adminUser = await requireSuperAdminUser();
  const supabase = await createClient();

  const parsed = subscriptionReviewSchema.safeParse({
    submissionId: formData.get("submissionId"),
    action: formData.get("action"),
    rejectionReason: formData.get("rejectionReason") || undefined
  });

  if (!parsed.success) {
    return { error: "Invalid review request." };
  }

  if (parsed.data.action === "reject" && !parsed.data.rejectionReason) {
    return { error: "A rejection reason is required." };
  }

  const { data: submission, error: submissionError } = await supabase
    .from("subscription_payment_submissions")
    .select(`
      *,
      subscription_plans(*),
      owner:profiles!subscription_payment_submissions_owner_id_fkey(
        id,
        subscription_status,
        subscription_expires_at
      )
    `)
    .eq("id", parsed.data.submissionId)
    .single();

  if (submissionError || !submission) {
    return { error: "Subscription payment submission not found." };
  }

  if (submission.status !== "pending") {
    return { error: "This submission has already been reviewed." };
  }

  const reviewedAt = new Date();

  if (parsed.data.action === "approve") {
    const currentExpiry = submission.owner?.subscription_expires_at
      ? new Date(submission.owner.subscription_expires_at)
      : null;
    const periodStart =
      currentExpiry && currentExpiry.getTime() > Date.now()
        ? currentExpiry
        : reviewedAt;
    const periodEnd = addMonths(periodStart, submission.subscription_plans.billing_interval_months ?? 1);

    const { error: updateSubmissionError } = await supabase
      .from("subscription_payment_submissions")
      .update({
        status: "approved",
        reviewed_by: adminUser.id,
        reviewed_at: reviewedAt.toISOString(),
        rejection_reason: null,
        effective_period_start: periodStart.toISOString(),
        effective_period_end: periodEnd.toISOString(),
        updated_at: reviewedAt.toISOString()
      })
      .eq("id", parsed.data.submissionId);

    if (updateSubmissionError) {
      return { error: updateSubmissionError.message || "Failed to approve the submission." };
    }

    const { error: updateProfileError } = await supabase
      .from("profiles")
      .update({
        subscription_plan_id: submission.plan_id,
        subscription_status: "active",
        subscription_started_at: periodStart.toISOString(),
        subscription_expires_at: periodEnd.toISOString(),
        subscription_last_submission_id: submission.id
      })
      .eq("id", submission.owner_id);

    if (updateProfileError) {
      return { error: updateProfileError.message || "Failed to activate the owner subscription." };
    }
  } else {
    const currentExpiry = submission.owner?.subscription_expires_at
      ? new Date(submission.owner.subscription_expires_at)
      : null;
    const nextStatus =
      currentExpiry && currentExpiry.getTime() > Date.now() ? "active" : currentExpiry ? "expired" : "inactive";

    const { error: updateSubmissionError } = await supabase
      .from("subscription_payment_submissions")
      .update({
        status: "rejected",
        reviewed_by: adminUser.id,
        reviewed_at: reviewedAt.toISOString(),
        rejection_reason: parsed.data.rejectionReason,
        updated_at: reviewedAt.toISOString()
      })
      .eq("id", parsed.data.submissionId);

    if (updateSubmissionError) {
      return { error: updateSubmissionError.message || "Failed to reject the submission." };
    }

    const { error: updateProfileError } = await supabase
      .from("profiles")
      .update({
        subscription_plan_id: submission.plan_id,
        subscription_status: nextStatus,
        subscription_last_submission_id: submission.id
      })
      .eq("id", submission.owner_id);

    if (updateProfileError) {
      return { error: updateProfileError.message || "Failed to update the owner subscription status." };
    }
  }

  await supabase.from("audit_logs").insert({
    actor_id: adminUser.id,
    action: `subscription_payment_${parsed.data.action}d`
  });

  revalidatePath("/admin/subscriptions");
  revalidatePath("/admin/users");
  revalidatePath("/subscription");
  revalidatePath("/dashboard");
  return { success: true };
}
