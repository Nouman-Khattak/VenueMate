"use client";

import { Booking, Hall } from "@/types";
import { useState } from "react";
import dayjs from "dayjs";
import { HallSwitcher } from "./hall-switcher";
import { CalendarGrid } from "./calendar-grid";
import { BookingDrawer } from "./booking-drawer";
import { ChevronLeft, ChevronRight, Filter } from "lucide-react";

interface CalendarViewProps {
  initialHalls: Hall[];
  initialBookings: Booking[];
}

export function CalendarView({ initialHalls, initialBookings }: CalendarViewProps) {
  const [currentMonth, setCurrentMonth] = useState(dayjs());
  const [selectedHallId, setSelectedHallId] = useState<string | null>(initialHalls[0]?.id || null);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handlePrevMonth = () => setCurrentMonth(prev => prev.subtract(1, "month"));
  const handleNextMonth = () => setCurrentMonth(prev => prev.add(1, "month"));
  const handleToday = () => setCurrentMonth(dayjs());

  const handleSelectBooking = (booking: Booking) => {
    setSelectedBooking(booking);
    setIsDrawerOpen(true);
  };

  const activeHall = initialHalls.find(h => h.id === selectedHallId) || null;

  return (
    <div className="flex gap-8 items-start">
      {/* Sidebar */}
      <HallSwitcher
        halls={initialHalls}
        selectedHallId={selectedHallId}
        onSelect={setSelectedHallId}
      />

      {/* Main Calendar */}
      <div className="flex-1 space-y-4">
        {/* Header Bar */}
        <div
          className="flex items-center justify-between px-5 py-4 rounded-2xl"
          style={{
            background: "#0a1f14",
            border: "1px solid rgba(52, 211, 153, 0.2)",
          }}
        >
          {/* Month Navigation */}
          <div className="flex items-center gap-4">
            <div
              className="flex items-center gap-1 rounded-xl p-1"
              style={{ background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.05)" }}
            >
              <button
                onClick={handlePrevMonth}
                className="h-9 w-9 flex items-center justify-center rounded-lg transition-all hover:bg-white/10"
                style={{ color: "rgba(255,255,255,0.5)" }}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={handleToday}
                className="px-4 py-2 text-[11px] font-bold uppercase tracking-widest rounded-lg transition-all hover:bg-white/10"
                style={{ color: "rgba(255,255,255,0.6)" }}
              >
                Today
              </button>
              <button
                onClick={handleNextMonth}
                className="h-9 w-9 flex items-center justify-center rounded-lg transition-all hover:bg-white/10"
                style={{ color: "rgba(255,255,255,0.5)" }}
              >
                <ChevronRight size={18} />
              </button>
            </div>

            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.35em]" style={{ color: "rgba(52, 211, 153, 0.6)" }}>
                Timeline Focus
              </p>
              <h2 className="text-xl font-bold leading-tight" style={{ color: "white" }}>
                {currentMonth.format("MMMM")}{" "}
                <span style={{ color: "rgba(52, 211, 153, 0.7)", fontWeight: 400, fontSize: "1rem" }}>
                  {currentMonth.format("YYYY")}
                </span>
              </h2>
            </div>
          </div>

          {/* Active Hall Chip */}
          <div
            className="flex items-center gap-2 px-4 py-2 rounded-xl"
            style={{
              background: "rgba(52, 211, 153, 0.1)",
              border: "1px solid rgba(52, 211, 153, 0.2)",
            }}
          >
            <Filter size={13} style={{ color: "#34d399" }} />
            <span className="text-xs font-bold" style={{ color: "#34d399" }}>
              {activeHall?.name || "All Halls"}
            </span>
          </div>
        </div>

        {/* Grid */}
        <CalendarGrid
          currentMonth={currentMonth}
          bookings={initialBookings}
          selectedHallId={selectedHallId}
          onSelectBooking={handleSelectBooking}
        />
      </div>

      {/* Drawer */}
      <BookingDrawer
        booking={selectedBooking}
        hall={activeHall}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
      />
    </div>
  );
}
