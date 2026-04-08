"use client";

import { motion } from "framer-motion";
import { 
  User, 
  Phone, 
  Calendar, 
  Users, 
  Wallet, 
  CheckCircle2, 
  XCircle, 
  ChevronRight,
  Receipt,
  History,
  Info
} from "lucide-react";

import { recordManualPaymentAction, reviewBookingAction } from "@/lib/actions/admin";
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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground text-center sm:text-left">Booking Audit Hub</h2>
          <p className="text-sm font-medium text-muted-foreground text-center sm:text-left">Review requests and verify incoming payments</p>
        </div>
      </div>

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
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <User size={24} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight text-foreground">{booking.customerName}</h2>
                    <p className="text-sm font-medium text-muted-foreground">
                      {hall?.name} • <span className="text-primary font-bold">{formatDate(booking.date)}</span> • {booking.slot}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <StatusBadge value={booking.status} />
                  <StatusBadge value={booking.paymentStatus} />
                </div>
              </div>

              {/* Specs Grid */}
              <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
                <div className="rounded-2xl bg-muted/30 p-4 border border-border/40 transition-colors hover:bg-muted/50">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <Calendar size={14} className="text-primary/70" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Event</span>
                  </div>
                  <p className="font-bold text-foreground text-sm truncate">{booking.eventType}</p>
                </div>
                <div className="rounded-2xl bg-muted/30 p-4 border border-border/40 transition-colors hover:bg-muted/50">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <Users size={14} className="text-primary/70" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Guests</span>
                  </div>
                  <p className="font-bold text-foreground text-sm">{booking.guestCount}</p>
                </div>
                <div className="rounded-2xl bg-muted/30 p-4 border border-border/40 transition-colors hover:bg-muted/50">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <Wallet size={14} className="text-primary/70" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Total</span>
                  </div>
                  <p className="font-bold text-foreground text-sm">{formatCurrency(booking.totalPrice)}</p>
                </div>
                <div className="rounded-2xl bg-muted/30 p-4 border border-border/40 transition-colors hover:bg-muted/50">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <History size={14} className="text-primary/70" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Deposit</span>
                  </div>
                  <p className="font-bold text-foreground text-sm">{formatCurrency(booking.depositAmount)}</p>
                </div>
              </div>

              {/* Customer Contact Card */}
              <div className="flex items-center justify-between rounded-3xl border border-border/40 bg-muted/5 p-6 transition-all hover:bg-muted/10">
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-background border border-border/50 text-muted-foreground">
                    <Phone size={18} />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">Contact Number</p>
                    <p className="text-lg font-bold text-foreground">{booking.customerPhone}</p>
                  </div>
                </div>
                <div className="text-right hidden sm:block">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40 leading-none">Global ID</p>
                  <p className="mt-1 text-xs font-mono text-muted-foreground/60 truncate max-w-[120px]">{booking.id}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-6">
              {/* Review Form */}
              <form action={reviewBookingAction} className="rounded-3xl border border-border/40 bg-muted/10 p-6 transition-all hover:border-primary/20">
                <h3 className="flex items-center gap-2 text-sm font-bold text-foreground mb-4">
                  <CheckCircle2 size={16} className="text-primary" />
                  Review Selection
                </h3>
                <input type="hidden" name="bookingId" value={booking.id} />
                <textarea
                  name="reason"
                  rows={2}
                  placeholder="Optional notes for the customer..."
                  className="w-full rounded-2xl border border-border/50 bg-background px-4 py-3 text-sm focus:bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                />
                <div className="mt-4 flex gap-3">
                  <button
                    type="submit"
                    name="action"
                    value="approve"
                    className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 text-sm font-bold text-white shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98]"
                  >
                    Approve Request
                  </button>
                  <button
                    type="submit"
                    name="action"
                    value="reject"
                    className="flex-1 flex items-center justify-center gap-2 rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm font-bold text-destructive transition-all hover:bg-destructive hover:text-white"
                  >
                    <XCircle size={14} /> Reject
                  </button>
                </div>
              </form>

              {/* Payment Form */}
              <form action={recordManualPaymentAction} className="rounded-3xl border border-border/40 bg-muted/10 p-6 transition-all hover:border-emerald-500/20">
                <h3 className="flex items-center gap-2 text-sm font-bold text-foreground mb-4">
                  <Receipt size={16} className="text-emerald-500" strokeWidth={2.5} />
                  Record Manual Payment
                </h3>
                <input type="hidden" name="bookingId" value={booking.id} />
                <div className="grid gap-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      name="amount"
                      type="number"
                      defaultValue={booking.depositAmount}
                      className="w-full rounded-2xl border border-border/50 bg-background px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none"
                    />
                    <input
                      name="reference"
                      placeholder="Receipt Ref#"
                      className="w-full rounded-2xl border border-border/50 bg-background px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none"
                    />
                  </div>
                  <button type="submit" className="w-full flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98]">
                    Verify & Pay <ChevronRight size={16} />
                  </button>
                </div>
              </form>

              {/* Transactions Timeline */}
              <div className="rounded-3xl border border-border/40 bg-muted/5 p-6 flex-1">
                <h3 className="flex items-center gap-2 text-sm font-bold text-foreground mb-4">
                  <Info size={16} className="text-muted-foreground" />
                  Payment Registry
                </h3>
                <div className="space-y-3 max-h-[160px] overflow-y-auto pr-2 custom-scrollbar">
                  {bookingPayments.length ? (
                    bookingPayments.map((payment) => (
                      <div key={payment.id} className="group/pay rounded-2xl border border-border/40 bg-background p-3 transition-colors hover:border-primary/30">
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-sm font-bold text-foreground">{formatCurrency(payment.amount)}</p>
                          <StatusBadge value={payment.status} />
                        </div>
                        <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
                          {payment.method} • {payment.reference ?? "No Ref"}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center py-6 text-muted-foreground/40">
                      <History size={32} strokeWidth={1} />
                      <p className="mt-2 text-xs font-medium">No ledger entries</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.article>
        );
      })}
    </motion.div>
  );
}
