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
      <section className="grid gap-8 xl:grid-cols-3">
        {/* Upcoming Requests Table-like View */}
        <article className="rounded-[2.5rem] border border-border/50 bg-card p-8 shadow-elegant lg:glass-panel xl:col-span-2">
          <div className="mb-8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <History size={20} />
              </div>
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-foreground font-playfair">Upcoming Schedule</h2>
                <p className="text-xs font-medium text-muted-foreground">Recent bookings and event requests</p>
              </div>
            </div>
            <button className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-muted/30 px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground transition hover:bg-muted hover:text-primary">
              View All <ArrowUpRight size={14} />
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
                    className="group flex flex-col gap-4 rounded-3xl border border-border/40 bg-muted/10 p-5 transition-all duration-300 hover:bg-muted/20 hover:border-primary/20 md:flex-row md:items-center md:justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-background border border-border/50 font-bold text-muted-foreground transition-all group-hover:bg-primary/10 group-hover:text-primary group-hover:border-primary/20">
                        {idx + 1}
                      </div>
                      <div>
                        <p className="font-bold text-foreground transition-colors group-hover:text-primary">
                          {booking.customerName}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-muted-foreground">
                          <span className="text-primary/70">{hall?.name || "Unknown Hall"}</span>
                          <span className="text-muted-foreground/30">•</span>
                          <span className="text-muted-foreground/60">{venues.find(v => v.id === hall?.venueId)?.name || "External Venue"}</span>
                          <span className="text-muted-foreground/30">•</span>
                          <span>{booking.eventType}</span>
                          <span className="text-muted-foreground/30">•</span>
                          <span>{formatDate(booking.date)}</span>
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
              <div className="py-12 text-center">
                <p className="text-sm font-medium text-muted-foreground">No upcoming requests found.</p>
              </div>
            )}
          </div>
        </article>

        {/* Real-time Activity Hub */}
        <article className="rounded-[2.5rem] border border-border/50 bg-card p-8 shadow-elegant lg:glass-panel">
          <div className="mb-8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Activity size={20} />
              </div>
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-foreground font-playfair">Live Pulse</h2>
                <p className="text-xs font-medium text-muted-foreground">System updates and alerts</p>
              </div>
            </div>
            <div className="flex h-2 w-2 rounded-full bg-primary animate-pulse" title="Connected to Supabase" />
          </div>

          <div className="space-y-6 relative">
            {/* Timeline Line */}
            <div className="absolute left-[19px] top-2 bottom-4 w-[2px] bg-border/40" />

            {notifications.length > 0 ? (
              notifications.slice(0, 5).map((notif) => (
                <motion.div
                  key={notif.id}
                  variants={item}
                  className="relative pl-10 group"
                >
                  <div className={`absolute left-0 top-1.5 h-10 w-10 flex items-center justify-center rounded-full border-2 border-background transition-all duration-300 group-hover:scale-110 ${
                    notif.read ? "bg-muted text-muted-foreground" : "bg-primary/10 text-primary border-primary/20"
                  }`}>
                    <div className={`h-2 w-2 rounded-full ${notif.read ? "bg-muted-foreground/40" : "bg-primary"}`} />
                  </div>
                  
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                    <p className={`text-sm font-bold transition-colors ${
                      notif.read ? "text-muted-foreground" : "text-foreground group-hover:text-primary"
                    }`}>
                      {notif.title}
                    </p>
                    <span className="text-[10px] font-medium text-muted-foreground/50 whitespace-nowrap">
                      Just now
                    </span>
                    </div>
                    <p className="text-xs font-medium leading-relaxed text-muted-foreground/70">
                      {notif.body}
                    </p>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="py-12 text-center">
                <p className="text-sm font-medium text-muted-foreground">All systems operational.</p>
              </div>
            )}
          </div>
        </article>
      </section>
    </motion.div>
  );
}
