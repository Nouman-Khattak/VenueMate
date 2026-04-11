"use client";

import { Booking } from "@/types";
import dayjs from "dayjs";
import { useMemo } from "react";
import { cn } from "@/lib/utils/cn";
import { motion } from "framer-motion";

interface CalendarGridProps {
  currentMonth: dayjs.Dayjs;
  bookings: Booking[];
  selectedHallId: string | null;
  onSelectBooking: (booking: Booking) => void;
}

export function CalendarGrid({ currentMonth, bookings, selectedHallId, onSelectBooking }: CalendarGridProps) {
  const days = useMemo(() => {
    const startOfMonth = currentMonth.startOf("month");
    const endOfMonth = currentMonth.endOf("month");
    const startDay = startOfMonth.day();

    const prevDays = [];
    for (let i = startDay - 1; i >= 0; i--) {
      prevDays.push(startOfMonth.subtract(i + 1, "day"));
    }

    const currentDays = [];
    for (let i = 1; i <= endOfMonth.date(); i++) {
      currentDays.push(startOfMonth.date(i));
    }

    const nextDays = [];
    const remaining = 42 - (prevDays.length + currentDays.length);
    for (let i = 1; i <= remaining; i++) {
      nextDays.push(endOfMonth.add(i, "day"));
    }

    return [...prevDays, ...currentDays, ...nextDays];
  }, [currentMonth]);

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="flex-1 min-w-0 rounded-[28px] overflow-hidden shadow-2xl" style={{ background: "#0a1f14", border: "1px solid rgba(52, 211, 153, 0.15)" }}>
      {/* Week Day Headers */}
      <div className="grid grid-cols-7" style={{ borderBottom: "1px solid rgba(52, 211, 153, 0.1)", background: "rgba(0,0,0,0.3)" }}>
        {weekDays.map((day) => (
          <div key={day} className="py-4 text-center">
            <span className="text-[10px] font-bold uppercase tracking-[0.25em]" style={{ color: "rgba(52, 211, 153, 0.5)" }}>
              {day}
            </span>
          </div>
        ))}
      </div>

      {/* Grid Body */}
      <div className="grid grid-cols-7" style={{ minHeight: "580px" }}>
        {days.map((day, idx) => {
          const isCurrentMonth = day.month() === currentMonth.month();
          const isToday = day.isSame(dayjs(), "day");
          const dateStr = day.format("YYYY-MM-DD");

          const dayBookings = bookings.filter(b => b.date === dateStr && b.hallId === selectedHallId);
          const lunchBooking = dayBookings.find(b => b.slot === "lunch");
          const dinnerBooking = dayBookings.find(b => b.slot === "dinner");

          return (
            <div
              key={idx}
              className="relative"
              style={{
                borderRight: "1px solid rgba(52, 211, 153, 0.07)",
                borderBottom: "1px solid rgba(52, 211, 153, 0.07)",
                opacity: isCurrentMonth ? 1 : 0.25,
              }}
            >
              {/* Today highlight */}
              {isToday && (
                <div className="absolute inset-0 pointer-events-none" style={{ background: "rgba(52, 211, 153, 0.04)" }} />
              )}

              {/* Day Number */}
              <div className="absolute top-2.5 left-3 z-20 pointer-events-none">
                <span
                  className="font-bold text-sm"
                  style={{ color: isToday ? "#34d399" : "rgba(255,255,255,0.75)" }}
                >
                  {day.date()}
                </span>
                {isToday && (
                  <div className="h-0.5 w-4 rounded-full mt-0.5" style={{ background: "#34d399", boxShadow: "0 0 6px rgba(52,211,153,0.6)" }} />
                )}
              </div>

              {/* Slots */}
              <div className="absolute inset-0 grid grid-rows-2 mt-8">
                <SlotCell slot="lunch" booking={lunchBooking} onClick={() => lunchBooking && onSelectBooking(lunchBooking)} />
                <SlotCell slot="dinner" booking={dinnerBooking} onClick={() => dinnerBooking && onSelectBooking(dinnerBooking)} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface SlotCellProps {
  slot: "lunch" | "dinner";
  booking?: Booking;
  onClick: () => void;
}

function SlotCell({ slot, booking, onClick }: SlotCellProps) {
  const isOccupied = !!booking;
  const isApproved = booking?.status === "approved" || booking?.status === "completed";
  const isPending = booking?.status === "pending";

  const bgStyle = isApproved
    ? { background: "rgba(52, 211, 153, 0.12)", border: "1px solid rgba(52, 211, 153, 0.25)" }
    : isPending
    ? { background: "rgba(251, 191, 36, 0.1)", border: "1px solid rgba(251, 191, 36, 0.25)" }
    : {};

  return (
    <button
      onClick={onClick}
      disabled={!isOccupied}
      className={cn(
        "relative w-full h-full flex flex-col justify-end p-2 text-left overflow-hidden transition-all duration-300",
        isOccupied ? "cursor-pointer group" : "cursor-default"
      )}
    >
      {/* Slot background */}
      {isOccupied && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-x-1 inset-y-0.5 rounded-lg transition-all duration-300 group-hover:brightness-125"
          style={{ ...bgStyle }}
        />
      )}

      <div className="relative z-10 space-y-0.5">
        {/* Slot indicator */}
        <div className="flex items-center gap-1.5">
          <div
            className="h-1.5 w-1.5 rounded-full"
            style={{
              background: isApproved
                ? "#34d399"
                : isPending
                ? "#fbbf24"
                : "rgba(255,255,255,0.1)",
              boxShadow: isApproved
                ? "0 0 6px rgba(52,211,153,0.7)"
                : isPending
                ? "0 0 6px rgba(251,191,36,0.7)"
                : "none",
            }}
          />
          <span
            className="text-[8px] font-bold uppercase tracking-[0.2em]"
            style={{ color: isOccupied ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.15)" }}
          >
            {slot}
          </span>
        </div>

        {/* Booking info */}
        {isOccupied && (
          <motion.p
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-[10px] font-semibold truncate leading-tight"
            style={{ color: "rgba(255,255,255,0.9)" }}
          >
            {booking!.customerName.split(" ")[0]} · {booking!.eventType}
          </motion.p>
        )}
      </div>
    </button>
  );
}
