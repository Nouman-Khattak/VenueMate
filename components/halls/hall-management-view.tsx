"use client";

import { motion } from "framer-motion";
import { 
  Plus, 
  MapPin, 
  Users, 
  Banknote, 
  ChevronRight,
  Building2,
  LayoutDashboard,
  Package
} from "lucide-react";

import { createHallAction } from "@/lib/actions/admin";
import type { Hall, Venue } from "@/types";

import { StatusBadge } from "@/components/shared/status-badge";

interface HallManagementViewProps {
  halls: Hall[];
  venues: Venue[];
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

export function HallManagementView({
  halls,
  venues
}: HallManagementViewProps) {
  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="grid gap-8 xl:grid-cols-[1.15fr_0.85fr] pb-12"
    >
      {/* Hall Listings */}
      <section className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">Hall/Room Inventory</h2>
            <p className="text-sm font-medium text-muted-foreground">Manage individual event spaces within your venues</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <LayoutDashboard size={20} />
          </div>
        </div>

        {halls.length === 0 ? (
          <div className="rounded-[2.5rem] border-2 border-dashed border-border/40 p-12 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-muted/30 text-muted-foreground mb-4">
              <Plus size={32} />
            </div>
            <h3 className="text-lg font-bold text-foreground">No halls found</h3>
            <p className="text-sm text-muted-foreground mt-1">Select a venue and create your first room in the sidebar.</p>
          </div>
        ) : (
          halls.map((hall) => {
            const venue = venues.find(v => v.id === hall.venueId);
            return (
              <motion.article
                key={hall.id}
                variants={item}
                className="group overflow-hidden rounded-[2.5rem] border border-border/50 bg-card shadow-elegant transition-all duration-300 hover:shadow-xl lg:glass-card p-8"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                        <Building2 size={24} />
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold tracking-tight text-foreground">{hall.name}</h2>
                        <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground/60 mt-0.5">
                          Inside <span className="text-primary">{venue?.name ?? "Unknown Venue"}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-4 pt-2">
                       <div className="flex items-center gap-2 rounded-2xl bg-muted/30 px-4 py-2 border border-border/40">
                         <Users size={14} className="text-primary/70" />
                         <span className="text-sm font-bold text-foreground">{hall.capacity} guests</span>
                       </div>
                       <div className="flex items-center gap-2 rounded-2xl bg-muted/30 px-4 py-2 border border-border/40">
                         <Banknote size={14} className="text-primary/70" />
                         <span className="text-sm font-bold text-foreground">PKR {hall.hallRent.toLocaleString()} Rent</span>
                       </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-3">
                    <StatusBadge value={hall.status} />
                    <button className="flex h-10 w-10 items-center justify-center rounded-2xl border border-border/50 bg-card text-muted-foreground transition-all hover:bg-primary hover:text-white hover:border-primary">
                       <ChevronRight size={18} />
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })
        )}
      </section>

      {/* Forms Sidebar */}
      <section className="space-y-8">
         <div className="sticky top-6 space-y-6">
            {/* Create Hall Form */}
            <form action={createHallAction} className="rounded-[2.5rem] border border-primary/20 bg-card p-8 shadow-elegant lg:glass-panel">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold tracking-tight text-foreground">Create Hall</h3>
                  <p className="text-xs font-medium text-muted-foreground mt-1">Add a new room to a building</p>
                </div>
                <div className="h-10 w-10 flex items-center justify-center rounded-2xl bg-primary text-white shadow-lg">
                  <Plus size={20} strokeWidth={3} />
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 ml-1">Parent Venue</label>
                  <select 
                    name="venueId" 
                    defaultValue=""
                    className="w-full rounded-2xl border border-border/50 bg-muted/20 px-4 py-3 text-sm focus:bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none" 
                    required
                  >
                    <option value="" disabled>Select a building...</option>
                    {venues.map((v) => (<option key={v.id} value={v.id}>{v.name}</option>))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 ml-1">Hall name</label>
                  <input name="name" placeholder="Executive Suite" className="w-full rounded-2xl border border-border/50 bg-muted/20 px-4 py-3 text-sm focus:bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none" required />
                </div>
                
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 ml-1">Capacity</label>
                    <input name="capacity" type="number" placeholder="500" className="w-full rounded-2xl border border-border/50 bg-muted/20 px-4 py-3 text-sm focus:bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none" required />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 ml-1">Hall rent</label>
                    <input name="hallRent" type="number" placeholder="50000" className="w-full rounded-2xl border border-border/50 bg-muted/20 px-4 py-3 text-sm focus:bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none" required />
                  </div>
                </div>

                <div className="space-y-1 pt-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 ml-1">Default Status</label>
                  <select name="status" className="w-full rounded-2xl border border-border/50 bg-muted/20 px-4 py-3 text-sm focus:bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none">
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>

                <button type="submit" className="w-full mt-4 flex items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-4 text-sm font-bold text-white shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98]">
                  Initialize Hall <ChevronRight size={18} />
                </button>
              </div>
            </form>

            <div className="rounded-[2.5rem] border border-border/50 bg-card p-8 shadow-elegant lg:glass-panel">
               <div className="flex items-center gap-3 text-primary mb-4">
                  <Package size={20} />
                  <h4 className="text-sm font-bold">Information Management</h4>
               </div>
               <p className="text-xs text-muted-foreground leading-relaxed">
                 Menus, Services, and Pricing Packages are managed at the <strong>Venue Level</strong> to ensure consistency across all halls in the same building.
               </p>
               <div className="mt-6 flex flex-col gap-2">
                  <a href="/venues" className="text-[10px] font-bold uppercase tracking-widest text-primary hover:underline flex items-center gap-1">
                    Go to Venues <ChevronRight size={10} />
                  </a>
               </div>
            </div>
         </div>
      </section>
    </motion.div>
  );
}
