"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  User, 
  Phone, 
  Calendar, 
  Users, 
  Wallet, 
  History,
  Info,
  CreditCard,
  MessageSquareQuote,
  MessageSquareText,
  Sparkles,
  Utensils,
  Eye,
  Receipt,
  Loader2
} from "lucide-react";

import { recordManualPaymentAction, reviewBookingAction, verifyPaymentSubmissionAction } from "@/lib/actions/admin";
import { createInvoiceAction } from "@/lib/actions/invoices";
import { formatCurrency, formatDate } from "@/lib/utils/format";
import type { Booking, Hall, Payment } from "@/types";

import { StatusBadge } from "@/components/shared/status-badge";

interface BookingManagementViewProps {
  bookings: Booking[];
  halls: Hall[];
  payments: Payment[];
}

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const item = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1 }
};

function BookingReviewButtons() {
  const { pending } = useFormStatus();
  const [intent, setIntent] = useState<"approve" | "reject" | null>(null);

  useEffect(() => {
    if (!pending) {
      setIntent(null);
    }
  }, [pending]);

  const approving = pending && intent === "approve";
  const rejecting = pending && intent === "reject";

  return (
    <div className="flex gap-3">
      <button
        type="submit"
        name="action"
        value="approve"
        disabled={pending}
        onClick={() => setIntent("approve")}
        className="flex-1 rounded-2xl bg-secondary px-4 py-3 text-xs font-bold uppercase tracking-widest text-secondary-foreground shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-75"
      >
        <span className="flex items-center justify-center gap-2">
          {approving && <Loader2 size={14} className="animate-spin" />}
          {approving ? "Approving" : "Approve"}
        </span>
      </button>
      <button
        type="submit"
        name="action"
        value="reject"
        disabled={pending}
        onClick={() => setIntent("reject")}
        className="flex-1 rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-xs font-bold uppercase tracking-widest text-destructive transition-all hover:bg-destructive hover:text-destructive-foreground disabled:pointer-events-none disabled:opacity-60"
      >
        <span className="flex items-center justify-center gap-2">
          {rejecting && <Loader2 size={14} className="animate-spin" />}
          {rejecting ? "Rejecting" : "Reject"}
        </span>
      </button>
    </div>
  );
}

export function BookingManagementView({
  bookings,
  halls,
  payments
}: BookingManagementViewProps) {
  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-12"
    >
      {/* Page Header is handled by the parent page.tsx */}

      {bookings.map((booking) => {
        const hall = halls.find((it) => it.id === booking.hallId);
        const bookingPayments = payments.filter((payment) => payment.bookingId === booking.id);

        return (
          <motion.article
            key={booking.id}
            variants={item}
            className="grid gap-8 rounded-[2.5rem] border border-border/50 bg-card p-8 shadow-elegant lg:glass-card xl:grid-cols-[1.1fr_0.9fr]"
          >
            <div className="space-y-8">
              <div className="flex flex-wrap items-start justify-between gap-6">
                <div className="flex items-center gap-5">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary/10 text-secondary border border-secondary/20 shadow-inner">
                    <User size={28} strokeWidth={1.5} />
                  </div>
                  <div>
                    <h2 className="font-bodoni text-3xl font-bold tracking-tight text-foreground transition-all duration-500 group-hover:text-secondary group-hover:translate-x-1">
                      {booking.customerName}
                    </h2>
                    <div className="mt-1 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/40">
                      <span>Ref</span>
                      <span className="h-1 w-1 rounded-full bg-border" />
                      <span className="font-mono lowercase tracking-normal">{booking.id.slice(0, 8)}</span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <StatusBadge value={booking.status} />
                  <StatusBadge value={booking.paymentStatus} />
                </div>
              </div>

              {/* Specs Grid - Refined & Icon-Centric */}
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { icon: Calendar, label: "Booking Slot", value: `${formatDate(booking.date)} (${booking.slot})`, subValue: hall?.name },
                  { icon: Users, label: "Guest List", value: `${booking.guestCount} Attendees`, subValue: booking.eventType },
                  { icon: Wallet, label: "Total Asset", value: formatCurrency(booking.totalPrice), subValue: "Contract Value" },
                  { icon: History, label: "Initial Deposit", value: formatCurrency(booking.depositAmount), subValue: "Verified" }
                ].map((spec, i) => (
                  <div key={i} className="rounded-3xl bg-muted/20 p-5 border border-border/30 transition-all hover:bg-muted/30 group/spec">
                    <div className="flex items-center gap-2 text-muted-foreground/40 mb-3 grayscale group-hover/spec:grayscale-0 group-hover/spec:text-secondary transition-all">
                      <spec.icon size={12} strokeWidth={2.5} />
                      <span className="text-[9px] font-bold uppercase tracking-[0.2em]">{spec.label}</span>
                    </div>
                    <p className="font-bold text-foreground text-sm tracking-tight">{spec.value}</p>
                    <p className="mt-1 text-[9px] font-medium text-muted-foreground/40 uppercase tracking-widest">{spec.subValue}</p>
                  </div>
                ))}
              </div>
              
              {/* Menu Selection - New Section */}
              <div className="rounded-[2rem] border border-border/30 bg-secondary/5 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary/20 text-secondary border border-secondary/20">
                      <Utensils size={20} />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-secondary/60">Culinary Selection</p>
                      <h4 className="font-bodoni text-xl font-bold text-foreground">
                        {booking.menuPackage?.name || "Custom/Manual Selection"}
                      </h4>
                    </div>
                  </div>
                  {booking.menuPackage && (
                    <div className="text-right">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40">Rate</p>
                      <p className="font-bold text-foreground">{formatCurrency(booking.menuPackage.pricePerHead)} / head</p>
                    </div>
                  )}
                </div>

                {booking.items && booking.items.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {booking.items.map((item) => (
                      <div 
                        key={item.id} 
                        className="flex items-center gap-2 rounded-full border border-border/40 bg-background px-3 py-1.5 shadow-sm"
                      >
                        <div className="h-1.5 w-1.5 rounded-full bg-secondary" />
                        <span className="text-[11px] font-bold text-foreground/80">{item.menuItem?.name}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center gap-2 rounded-2xl bg-muted/20 p-4 border border-dashed border-border/60">
                    <Info size={14} className="text-muted-foreground/40" />
                    <p className="text-[10px] font-medium text-muted-foreground/60 uppercase tracking-widest">No specific dishes recorded for this booking</p>
                  </div>
                )}
              </div>

              <div className="rounded-[2rem] border border-border/30 bg-primary/5 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
                      <Sparkles size={20} />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/60">Decor Selection</p>
                      <h4 className="font-bodoni text-xl font-bold text-foreground">
                        {booking.decorPackage?.name || "No decor selected"}
                      </h4>
                    </div>
                  </div>
                  {(booking.decorSelection || booking.decorPackage) && (
                    <div className="text-right">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40">Decor Total</p>
                      <p className="font-bold text-foreground">{formatCurrency(booking.decorSelection?.finalDecorTotal ?? booking.decorPackage?.price ?? 0)}</p>
                    </div>
                  )}
                </div>

                {booking.decorSelection ? (
                  <div className="space-y-3">
                    <div className="grid gap-2 sm:grid-cols-3">
                      <DecorBreakdown label="Base" value={booking.decorSelection.basePrice} />
                      <DecorBreakdown label="Add-ons" value={booking.decorSelection.addonsTotal} />
                      <DecorBreakdown label="Custom" value={booking.decorSelection.customizationTotal} />
                    </div>
                    {(booking.decorSelection.addons.length > 0 || booking.decorSelection.customizations.length > 0) && (
                      <div className="space-y-2 rounded-2xl border border-border/40 bg-background/60 p-4">
                        {booking.decorSelection.addons.map((addon) => (
                          <div key={addon.id} className="flex items-center justify-between gap-3 text-xs">
                            <span className="font-bold text-foreground">{addon.addonName}</span>
                            <span className="text-muted-foreground">{formatCurrency(addon.price)}</span>
                          </div>
                        ))}
                        {booking.decorSelection.customizations.map((customization) => (
                          <div key={customization.id} className="flex items-center justify-between gap-3 text-xs">
                            <span className="font-bold text-foreground">{customization.optionName}: {customization.selectedValue}</span>
                            <span className="text-muted-foreground">{formatCurrency(customization.priceDelta)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : booking.decorPackage?.description ? (
                  <p className="text-sm font-medium leading-relaxed text-muted-foreground">{booking.decorPackage.description}</p>
                ) : (
                  <div className="flex items-center gap-2 rounded-2xl border border-dashed border-border/60 bg-muted/20 p-4">
                    <Info size={14} className="text-muted-foreground/40" />
                    <p className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground/60">
                      {booking.decorPackage ? "No decor notes recorded for this booking" : "Customer did not choose a decor package"}
                    </p>
                  </div>
                )}
              </div>

              {/* Customer Contact - Simplified */}
              <div className="flex items-center justify-between rounded-[2rem] border border-border/20 bg-muted/10 p-5">
                <div className="flex items-center gap-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-background border border-border/40 text-secondary">
                    <Phone size={16} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40">Direct Line</p>
                    <p className="font-bold text-foreground text-sm">{booking.customerPhone}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-6">
              <BookingActionCenter booking={booking} bookingPayments={bookingPayments} />
            </div>
          </motion.article>
        );
      })}
    </motion.div>
  );
}

function DecorBreakdown({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-background/70 p-3">
      <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/50">{label}</p>
      <p className="mt-1 text-sm font-black text-foreground">{formatCurrency(value)}</p>
    </div>
  );
}

function BookingActionCenter({ booking, bookingPayments }: { booking: Booking, bookingPayments: Payment[] }) {
  const [activeTab, setActiveTab] = useState<"review" | "payment" | "history">("review");

  const tabs = [
    { id: "review", label: "Review", icon: MessageSquareQuote },
    { id: "payment", label: "Payment", icon: CreditCard },
    { id: "history", label: "History", icon: History }
  ] as const;

  return (
    <div className="flex h-full flex-col space-y-4">
      <div className="rounded-3xl border border-border/40 bg-muted/10 p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-secondary/10 text-secondary">
            <MessageSquareText size={18} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-muted-foreground/45">Customer chat</p>
            {booking.chatThreadId ? (
              <>
                <p className="mt-1 text-sm font-bold text-foreground">Conversation is active.</p>
                <Link
                  href={`/messages/${booking.chatThreadId}`}
                  className="mt-3 inline-flex w-full items-center justify-center rounded-2xl bg-secondary px-4 py-2.5 text-[10px] font-black uppercase tracking-widest text-secondary-foreground shadow-lg shadow-secondary/15 transition hover:scale-[1.02]"
                >
                  Open messages
                </Link>
              </>
            ) : booking.chatEligible ? (
              <p className="mt-1 text-sm font-medium leading-6 text-muted-foreground">
                Chat is unlocked. It will appear in Messages when the customer opens the conversation.
              </p>
            ) : (
              <p className="mt-1 text-sm font-medium leading-6 text-muted-foreground">
                Unlocks after approval and uploaded payment proof.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 rounded-2xl bg-muted/20 p-1 border border-border/40">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-[10px] font-bold uppercase tracking-widest transition-all ${
                isActive ? "text-secondary" : "text-muted-foreground/60 hover:text-muted-foreground"
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="tab-pill"
                  className="absolute inset-0 rounded-xl bg-background border border-border/50 shadow-sm"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <Icon size={12} className="relative z-10" />
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {activeTab === "review" && (
            <motion.div
              key="review"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="h-full"
            >
              <div className="h-full flex flex-col space-y-4 rounded-3xl border border-border/40 bg-muted/10 p-6">
                <div className="flex items-center gap-2 mb-2">
                  <div className={`h-1.5 w-1.5 rounded-full ${booking.status === 'pending' ? 'bg-secondary animate-pulse' : 'bg-muted-foreground/30'}`} />
                  <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">
                    {booking.status === 'pending' ? 'Decision Engine' : 'Review Results'}
                  </h3>
                </div>

                {booking.status === 'pending' ? (
                  <form action={reviewBookingAction} className="flex flex-col flex-1 space-y-4">
                    <input type="hidden" name="bookingId" value={booking.id} />
                    <textarea
                      name="reason"
                      rows={2}
                      placeholder="Optional notes for the customer..."
                      className="w-full flex-1 rounded-2xl border border-border/50 bg-background px-4 py-3 text-sm focus:ring-2 focus:ring-secondary/20 outline-none transition-all"
                    />
                    <BookingReviewButtons />
                  </form>
                ) : (
                  <div className="flex flex-col flex-1 items-center justify-center space-y-4 text-center">
                    <div className={`rounded-2xl px-6 py-4 border ${
                      booking.status === 'approved' 
                        ? 'bg-secondary/10 border-secondary/20 text-secondary' 
                        : 'bg-destructive/10 border-destructive/20 text-destructive'
                    }`}>
                      <p className="text-[10px] font-bold uppercase tracking-[0.3em] mb-1">Status</p>
                      <p className="font-bodoni text-2xl font-bold tracking-tight">
                        {booking.status === 'approved' ? 'Officially Confirmed' : 'Request Declined'}
                      </p>
                    </div>
                    {booking.reviewReason && (
                      <div className="w-full rounded-xl bg-background/50 p-4 border border-border/40">
                        <p className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground/40 mb-2">Internal Note</p>
                        <p className="text-xs italic text-muted-foreground">{booking.reviewReason}</p>
                      </div>
                    )}
                    
                    {booking.status === 'approved' && (
                      <button
                        onClick={async () => {
                          const res = await createInvoiceAction(booking);
                          if (res.success) {
                            window.location.href = `/invoices/${res.data.id}`;
                          } else {
                            alert(res.error || "Failed to generate invoice");
                          }
                        }}
                        className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-950 px-4 py-3 text-xs font-bold uppercase tracking-[0.2em] text-emerald-400 shadow-xl transition-all hover:scale-[1.02] active:scale-[0.98] ring-1 ring-emerald-500/20"
                      >
                        <Receipt size={14} />
                        Generate Invoice
                      </button>
                    )}

                    <p className="text-[9px] font-medium text-muted-foreground/40 uppercase tracking-widest">
                      Actioned on {booking.reviewedAt ? new Date(booking.reviewedAt).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === "payment" && (
            <motion.div
              key="payment"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="h-full"
            >
              {bookingPayments.find(p => p.status === 'pending_verification') ? (
                // VERIFICATION UI
                (() => {
                  const pendingPayment = bookingPayments.find(p => p.status === 'pending_verification')!;
                  return (
                    <form action={verifyPaymentSubmissionAction} className="h-full flex flex-col space-y-4 rounded-3xl border border-secondary/30 bg-secondary/5 p-6 shadow-elegant-sm">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-1.5 rounded-full bg-cyan-500 animate-pulse" />
                          <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">Verification Queue</h3>
                        </div>
                        <span className="text-[10px] font-black uppercase text-cyan-600 bg-cyan-50 px-2 py-0.5 rounded-full">New Submission</span>
                      </div>
                      
                      <input type="hidden" name="paymentId" value={pendingPayment.id} />
                      <input type="hidden" name="bookingId" value={booking.id} />

                      <div className="space-y-4 flex-1">
                        <div className="group relative rounded-2xl overflow-hidden border border-border/40 aspect-video bg-muted/20">
                          {pendingPayment.receiptUrl ? (
                            <>
                              <img src={pendingPayment.receiptUrl} alt="Receipt" className="w-full h-full object-cover grayscale-[0.5] group-hover:grayscale-0 transition-all duration-500" />
                              <a 
                                href={pendingPayment.receiptUrl} 
                                target="_blank" 
                                rel="noreferrer" 
                                className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 text-white font-bold text-xs"
                              >
                                <Eye size={16} /> View Full Receipt
                              </a>
                            </>
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-muted-foreground/40 italic text-[10px]">No image proof attached</div>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                           <div className="bg-background rounded-xl p-3 border border-border/40">
                              <p className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground/40 mb-1">Claimed TID</p>
                              <p className="font-mono text-xs font-bold text-foreground truncate">{pendingPayment.reference}</p>
                           </div>
                           <div className="bg-background rounded-xl p-3 border border-border/40">
                              <p className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground/40 mb-1">User Note</p>
                              <p className="text-[10px] font-medium text-muted-foreground truncate">{pendingPayment.paymentNote ?? "No note"}</p>
                           </div>
                        </div>

                        <input 
                          name="note" 
                          placeholder="Feedback for client (if rejecting)..." 
                          className="w-full rounded-xl border border-border/50 bg-background px-4 py-2.5 text-xs focus:ring-2 focus:ring-secondary/20 outline-none"
                        />
                      </div>

                      <div className="flex gap-3 pt-4 border-t border-border/20">
                        <button 
                          type="submit" 
                          name="action" 
                          value="verify"
                          className="flex-1 rounded-xl bg-secondary px-4 py-3 text-[10px] font-black uppercase tracking-widest text-secondary-foreground shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98]"
                        >
                          Confirm & Approve
                        </button>
                        <button 
                          type="submit" 
                          name="action" 
                          value="reject"
                          className="flex-1 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-[10px] font-black uppercase tracking-widest text-destructive transition-all hover:bg-destructive hover:text-destructive-foreground"
                        >
                          Reject Proof
                        </button>
                      </div>
                    </form>
                  );
                })()
              ) : (
                // STANDARD MANUAL PAYMENT FORM
                <form action={recordManualPaymentAction} className="h-full flex flex-col space-y-4 rounded-3xl border border-border/40 bg-muted/10 p-6">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">Finance Ledger</h3>
                  </div>
                  <input type="hidden" name="bookingId" value={booking.id} />
                  <div className="grid gap-3">
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground/40 px-1">Amount Recieved</label>
                      <input
                        name="amount"
                        type="number"
                        defaultValue={booking.depositAmount}
                        className="w-full rounded-2xl border border-border/50 bg-background px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground/40 px-1">Reference Code</label>
                      <input
                        name="reference"
                        placeholder="Receipt Ref#"
                        className="w-full rounded-2xl border border-border/50 bg-background px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none"
                      />
                    </div>
                  </div>
                  <button type="submit" className="mt-auto w-full rounded-2xl bg-emerald-600 px-4 py-3 text-xs font-bold uppercase tracking-widest text-white shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98]">
                    Record Manual Payment
                  </button>
                </form>
              )}
            </motion.div>
          )}

          {activeTab === "history" && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="h-full min-h-[300px]"
            >
              <div className="h-full rounded-3xl border border-border/40 bg-muted/5 p-6 flex flex-col">
                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-foreground mb-6">
                  <Info size={14} className="text-muted-foreground" />
                  Audit Trail
                </h3>
                <div className="space-y-3 flex-1 overflow-y-auto pr-2 custom-scrollbar">
                  {bookingPayments.length ? (
                    bookingPayments.map((payment) => (
                      <div key={payment.id} className="group/pay rounded-2xl border border-border/40 bg-background p-4 transition-all hover:border-secondary/30">
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-sm font-bold text-foreground">{formatCurrency(payment.amount)}</p>
                          <StatusBadge value={payment.status} />
                        </div>
                        <p className="mt-2 text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground/40">
                          {payment.method} • {payment.reference ?? "No Ref"}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center py-10 text-muted-foreground/20">
                      <History size={40} strokeWidth={1} />
                      <p className="mt-3 text-[10px] font-bold uppercase tracking-widest">No entries found</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
