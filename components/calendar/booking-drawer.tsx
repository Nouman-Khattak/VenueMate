"use client";

import { Booking, Hall } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import { X, Calendar, User, Phone, Users, CreditCard, ChevronRight, ExternalLink } from "lucide-react";
import { formatDate, formatCurrency } from "@/lib/utils/format";
import { StatusBadge } from "@/components/shared/status-badge";
import Link from "next/link";

interface BookingDrawerProps {
  booking: Booking | null;
  hall: Hall | null;
  isOpen: boolean;
  onClose: () => void;
}

const DRAWER_BG = "#061a0e";
const DRAWER_BORDER = "rgba(52, 211, 153, 0.15)";

export function BookingDrawer({ booking, hall, isOpen, onClose }: BookingDrawerProps) {
  if (!booking) return null;

  const isPaid = booking.paymentStatus === "paid" || booking.paymentStatus === "verified";

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50"
            style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)" }}
          />

          {/* Drawer */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 26, stiffness: 220 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md z-[60] overflow-y-auto shadow-2xl"
            style={{ background: DRAWER_BG, borderLeft: `1px solid ${DRAWER_BORDER}` }}
          >
            {/* Header */}
            <header
              className="sticky top-0 flex items-center justify-between p-6 z-10"
              style={{
                background: "rgba(6, 26, 14, 0.8)",
                borderBottom: "1px solid rgba(52,211,153,0.1)",
                backdropFilter: "blur(12px)",
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="h-10 w-10 rounded-xl flex items-center justify-center"
                  style={{ background: "rgba(52,211,153,0.15)", border: "1px solid rgba(52,211,153,0.2)" }}
                >
                  <Calendar size={18} style={{ color: "#34d399" }} />
                </div>
                <div>
                  <p
                    className="text-[9px] font-bold uppercase tracking-[0.35em] leading-none mb-1"
                    style={{ color: "rgba(52,211,153,0.6)" }}
                  >
                    Schedule Detail
                  </p>
                  <p className="font-serif text-lg font-bold italic" style={{ color: "white" }}>
                    Booking Overview
                  </p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="h-10 w-10 rounded-full flex items-center justify-center transition-all hover:scale-110"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.1)",
                }}
              >
                <X size={18} style={{ color: "rgba(255,255,255,0.6)" }} />
              </button>
            </header>

            <div className="p-6 space-y-6">
              {/* Status badges + title */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <StatusBadge value={booking.status} />
                  <StatusBadge value={booking.slot} />
                </div>
                <h2 className="text-2xl font-bold leading-tight" style={{ color: "white" }}>
                  {booking.eventType}{" "}
                  <span style={{ color: "rgba(52,211,153,0.6)" }}>@</span>{" "}
                  {hall?.name}
                </h2>
                <div
                  className="h-0.5 w-16 rounded-full"
                  style={{ background: "#34d399", boxShadow: "0 0 8px rgba(52,211,153,0.4)" }}
                />
              </div>

              {/* Data cards grid */}
              <div className="grid grid-cols-2 gap-3">
                <DataCard icon={User}     label="Customer" value={booking.customerName} />
                <DataCard icon={Calendar} label="Date"     value={formatDate(booking.date)} />
                <DataCard icon={Phone}    label="Contact"  value={booking.customerPhone} />
                <DataCard icon={Users}    label="Guests"   value={`${booking.guestCount} Pax`} />
              </div>

              {/* Financial snapshot */}
              <div
                className="relative p-5 rounded-2xl overflow-hidden"
                style={{
                  background: "rgba(52,211,153,0.05)",
                  border: "1px solid rgba(52,211,153,0.12)",
                }}
              >
                {/* Background icon */}
                <div
                  className="absolute -right-2 -top-2 opacity-[0.06]"
                  style={{ color: "#34d399" }}
                >
                  <CreditCard size={80} />
                </div>

                <p
                  className="text-[9px] font-bold uppercase tracking-[0.35em] mb-3"
                  style={{ color: "rgba(52,211,153,0.6)" }}
                >
                  Financial Snapshot
                </p>

                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-2xl font-bold" style={{ color: "white" }}>
                      {formatCurrency(booking.totalPrice)}
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.35)" }}>
                      Total Contract Value
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className="text-sm font-bold uppercase"
                      style={{ color: isPaid ? "#34d399" : "#fbbf24" }}
                    >
                      {booking.paymentStatus}
                    </p>
                    <p
                      className="text-[9px] uppercase tracking-wider mt-0.5"
                      style={{ color: "rgba(255,255,255,0.3)" }}
                    >
                      Status
                    </p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-3 pt-2">
                <Link
                  href={`/bookings?booking=${booking.id}`}
                  className="flex items-center justify-between w-full px-5 py-4 rounded-2xl font-bold transition-all hover:opacity-90 active:scale-[0.98]"
                  style={{ background: "#34d399", color: "#061a0e" }}
                >
                  <span className="flex items-center gap-3">
                    <ExternalLink size={18} />
                    Manage Full Booking
                  </span>
                  <ChevronRight size={16} />
                </Link>

                <button
                  onClick={onClose}
                  className="w-full px-5 py-4 rounded-2xl font-bold transition-all hover:scale-[1.01]"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    color: "rgba(255,255,255,0.6)",
                  }}
                >
                  Dismiss View
                </button>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function DataCard({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div
      className="p-4 rounded-xl space-y-1.5 transition-all"
      style={{
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.07)",
      }}
    >
      <div className="flex items-center gap-2">
        <Icon size={13} style={{ color: "rgba(52,211,153,0.6)" }} />
        <span
          className="text-[9px] font-bold uppercase tracking-[0.25em]"
          style={{ color: "rgba(255,255,255,0.35)" }}
        >
          {label}
        </span>
      </div>
      <p
        className="text-sm font-semibold truncate"
        style={{ color: "rgba(255,255,255,0.9)" }}
      >
        {value}
      </p>
    </div>
  );
}
