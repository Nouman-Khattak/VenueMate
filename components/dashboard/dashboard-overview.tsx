"use client";

import { motion } from "framer-motion";
import { 
  CalendarClock, 
  ChartNoAxesCombined, 
  Landmark, 
  Wallet,
  ArrowUpRight,
  Activity,
  History,
  Building2,
  Hotel
} from "lucide-react";

import { formatCurrency, formatDate } from "@/lib/utils/format";
import type { Booking, DashboardMetrics, Hall, NotificationItem, Venue } from "@/types";

import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";

interface DashboardOverviewProps {
  metrics: DashboardMetrics;
  halls: Hall[];
  venues: Venue[];
  bookings: Booking[];
  notifications: NotificationItem[];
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

export function DashboardOverview({
  metrics,
  halls,
  venues,
  bookings,
  notifications
}: DashboardOverviewProps) {
  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-10"
    >
      {/* Top Metrics Grid */}
      <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-4 lg:grid-cols-6 xl:grid-cols-6">
        <StatCard
          label="Total Venues"
          value={String(metrics.totalVenues)}
          hint="Property buildings"
          icon={Building2}
        />
        <StatCard
          label="Total Halls"
          value={String(metrics.totalHalls)}
          hint="Total rooms available"
          icon={Hotel}
        />
        <StatCard
          label="Total Bookings"
          value={String(metrics.totalBookings)}
          hint={`${metrics.totalBookings > 0 ? "+" : ""}${metrics.totalBookings} this month`}
          icon={CalendarClock}
        />
        <StatCard
          label="Pending Approval"
          value={String(metrics.pendingRequests)}
          hint="Action required"
          icon={ChartNoAxesCombined}
        />
        <StatCard
          label="Confirmed Revenue"
          value={formatCurrency(metrics.confirmedRevenue)}
          hint="Verified payments"
          icon={Wallet}
        />
        <StatCard
          label="Occupancy Rate"
          value={`${metrics.occupancyRate}%`}
          hint="Average utilization"
          icon={Landmark}
        />
      </section>

      {/* Main Content Grid */}
      {/* Main Content Grid */}
      <section className="grid gap-8 xl:grid-cols-3">
        {/* Upcoming Requests Table-like View */}
        <article className="rounded-[2.5rem] border border-border/30 bg-card p-10 shadow-sm lg:glass-panel xl:col-span-2 ring-1 ring-white/10">
          <div className="mb-10 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary/10 text-secondary shadow-inner border border-secondary/20">
                <History size={22} />
              </div>
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-foreground font-bodoni italic">Upcoming Schedule</h2>
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground/80">Recent bookings and event requests</p>
              </div>
            </div>
            <button className="group inline-flex items-center gap-2 rounded-full border border-border/60 bg-muted/20 px-6 py-3 text-[10px] font-bold uppercase tracking-[0.25em] text-muted-foreground transition-all hover:bg-secondary hover:text-primary hover:border-secondary shadow-sm">
              View All <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>

          <div className="space-y-4">
            {bookings.length > 0 ? (
              bookings.slice(0, 5).map((booking, idx) => {
                const hall = halls.find((it) => it.id === booking.hallId);

                return (
                  <motion.div
                    key={booking.id}
                    variants={item}
                    className="group flex flex-col gap-5 rounded-[2rem] border border-border/20 bg-muted/5 p-6 transition-all duration-500 hover:bg-background hover:shadow-xl hover:border-secondary/20 md:flex-row md:items-center md:justify-between"
                  >
                    <div className="flex items-center gap-5">
                      <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-muted/30 border border-border/20 font-bodoni text-xl italic font-bold text-muted-foreground/60 transition-all duration-500 group-hover:bg-secondary/10 group-hover:text-secondary group-hover:border-secondary/20">
                        {idx + 1}
                      </div>
                      <div>
                        <p className="text-lg font-bold text-foreground transition-colors group-hover:text-secondary">
                          {booking.customerName}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium tracking-wide text-muted-foreground/80">
                          <span className="text-secondary/80 font-bold tracking-tight">{hall?.name || "Unknown Hall"}</span>
                          <span className="text-muted-foreground/20 text-lg">•</span>
                          <span className="hover:text-foreground transition-colors cursor-default">{venues.find(v => v.id === hall?.venueId)?.name || "External Venue"}</span>
                          <span className="text-muted-foreground/20 text-lg">•</span>
                          <span className="font-bold uppercase tracking-tighter bg-muted/30 px-2 py-0.5 rounded text-[10px]">{booking.eventType}</span>
                          <span className="text-muted-foreground/40 text-lg">•</span>
                          <span className="italic">{formatDate(booking.date)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-end">
                      <StatusBadge value={booking.status} />
                    </div>
                  </motion.div>
                );
              })
            ) : (
              <div className="py-16 text-center">
                <p className="font-bodoni text-xl italic text-muted-foreground/30 tracking-widest uppercase">No upcoming requests found.</p>
              </div>
            )}
          </div>
        </article>

        {/* Real-time Activity Hub */}
        <article className="rounded-[2.5rem] border border-border/30 bg-card p-10 shadow-sm lg:glass-panel ring-1 ring-white/10">
          <div className="mb-10 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary/10 text-secondary shadow-inner border border-secondary/20">
                <Activity size={22} />
              </div>
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-foreground font-bodoni italic">Live Pulse</h2>
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground/80">System updates and alerts</p>
              </div>
            </div>
            <div className="flex h-2.5 w-2.5 rounded-full bg-secondary shadow-[0_0_15px_rgba(202,138,4,0.6)] animate-pulse" title="Connected to Supabase" />
          </div>

          <div className="space-y-8 relative">
            {/* Timeline Line */}
            <div className="absolute left-[23px] top-2 bottom-6 w-[2px] bg-gradient-to-b from-secondary/40 via-border/20 to-transparent" />

            {notifications.length > 0 ? (
              notifications.slice(0, 5).map((notif) => (
                <motion.div
                  key={notif.id}
                  variants={item}
                  className="relative pl-14 group"
                >
                  <div className={`absolute left-0 top-1 h-[46px] w-[46px] flex items-center justify-center rounded-full border-2 border-background transition-all duration-500 group-hover:scale-110 group-hover:shadow-lg ${
                    notif.read ? "bg-muted text-muted-foreground/40" : "bg-card text-secondary border-secondary/20 shadow-sm"
                  }`}>
                    <div className={`h-2.5 w-2.5 rounded-full ${notif.read ? "bg-muted-foreground/20" : "bg-secondary shadow-[0_0_8px_rgba(202,138,4,0.4)]"}`} />
                  </div>
                  
                  <div className="space-y-1.5 transition-transform duration-500 group-hover:translate-x-1">
                    <div className="flex items-baseline justify-between gap-4">
                      <p className={`text-sm font-bold transition-colors ${
                        notif.read ? "text-muted-foreground/60" : "text-foreground group-hover:text-secondary"
                      }`}>
                        {notif.title}
                      </p>
                      <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground/60 whitespace-nowrap">
                        Just now
                      </span>
                    </div>
                    <p className="text-[11px] font-medium leading-relaxed text-muted-foreground/50 group-hover:text-muted-foreground transition-colors duration-500">
                      {notif.body}
                    </p>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="py-16 text-center">
                <p className="font-bodoni text-sm italic tracking-widest uppercase text-muted-foreground/60">All systems operational.</p>
              </div>
            )}
          </div>
        </article>
      </section>
    </motion.div>
  );
}
