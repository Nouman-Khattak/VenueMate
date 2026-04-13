"use client";

import { motion, AnimatePresence } from "framer-motion";
import { 
  Plus, 
  MapPin, 
  Users, 
  Banknote, 
  ChevronRight,
  Building2,
  LayoutDashboard,
  Package,
  X,
  Edit3
} from "lucide-react";
import { useState } from "react";

import { createHallAction, updateHallAction } from "@/lib/actions/admin";
import type { Hall, Venue } from "@/types";

import { StatusBadge } from "@/components/shared/status-badge";
import { SubmitButton } from "@/components/shared/submit-button";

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
  const [editingHall, setEditingHall] = useState<Hall | null>(null);
  const [selectedVenueId, setSelectedVenueId] = useState<string | null>(null);
  const [editError, setEditError] = useState<string | null>(null);

  // Filter halls by selected venue
  const filteredHalls = selectedVenueId
    ? halls.filter(hall => hall.venueId === selectedVenueId)
    : halls;

  const handleEditSubmit = async (formData: FormData) => {
    try {
      setEditError(null);
      await updateHallAction(formData);
      setEditingHall(null);
    } catch (err: any) {
      setEditError(err.message || "Failed to update hall");
    }
  };

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="grid gap-8 pb-32 xl:grid-cols-[1fr_380px] xl:pb-12"
    >
      {/* Hall Listings */}
      <section className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-foreground font-playfair">Room Inventory</h2>
            <p className="text-sm font-medium text-muted-foreground">Manage individual event spaces within your buildings</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-inner">
            <LayoutDashboard size={24} />
          </div>
        </div>

        {/* Venue Filter */}
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">Filter by:</span>
          <button
            onClick={() => setSelectedVenueId(null)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all border ${
              selectedVenueId === null
                ? 'bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20'
                : 'border-border/40 bg-muted/30 text-muted-foreground hover:bg-muted/60 hover:border-primary/40'
            }`}
          >
            All Venues
          </button>
          {venues.map((venue) => (
            <button
              key={venue.id}
              onClick={() => setSelectedVenueId(venue.id)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all border ${
                selectedVenueId === venue.id
                  ? 'bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20'
                  : 'border-border/40 bg-muted/30 text-muted-foreground hover:bg-muted/60 hover:border-primary/40'
              }`}
            >
              {venue.name}
            </button>
          ))}
        </div>

         {/* Count Info */}
         {selectedVenueId && (
           <div className="p-3 rounded-lg bg-primary/5 border border-primary/20 text-sm text-muted-foreground">
             <span className="font-semibold text-foreground">{filteredHalls.length}</span> hall{filteredHalls.length !== 1 ? 's' : ''} in {venues.find(v => v.id === selectedVenueId)?.name}
           </div>
         )}

        <div className="grid gap-6">
          {filteredHalls.length === 0 ? (
            <div className="rounded-[3rem] border-2 border-dashed border-border/40 p-16 text-center bg-card/30 backdrop-blur-md">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 text-primary mb-6 shadow-inner">
                <Plus size={40} />
              </div>
              <h3 className="text-2xl font-bold text-foreground font-playfair">No halls found</h3>
              <p className="text-sm text-muted-foreground mt-2 max-w-xs mx-auto">
                {selectedVenueId 
                  ? 'No halls in this venue yet. Create your first room using the management tools below.'
                  : 'Create your first room using the management tools below.'}
              </p>
            </div>
          ) : (
            filteredHalls.map((hall) => {
              const venue = venues.find(v => v.id === hall.venueId);
              return (
                <motion.article
                  key={hall.id}
                  variants={item}
                  className="group relative overflow-hidden rounded-[2.5rem] border border-border/50 bg-card shadow-elegant transition-all duration-300 hover:shadow-2xl lg:glass-card p-10"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                    <div className="space-y-6">
                      <div className="flex items-center gap-4">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-inner">
                          <Building2 size={28} />
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold tracking-tight text-foreground font-playfair">{hall.name}</h3>
                          <div className="mt-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground/60">
                            Managed within <span className="text-primary">{venue?.name ?? "Unknown Establishment"}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-4">
                         <div className="flex items-center gap-2.5 rounded-2xl bg-accent px-5 py-2.5 border border-primary/10">
                           <Users size={16} className="text-primary" />
                           <span className="text-sm font-bold text-foreground">{hall.capacity.toLocaleString()} Capacity</span>
                         </div>
                         <div className="flex items-center gap-2.5 rounded-2xl bg-accent px-5 py-2.5 border border-primary/10">
                           <Banknote size={16} className="text-primary" />
                           <span className="text-sm font-bold text-foreground">PKR {hall.hallRent.toLocaleString()} Base Rent</span>
                         </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-6 border-t border-border/30 lg:pt-0 lg:border-0 md:gap-4">
                      <StatusBadge value={hall.status} />
                      <button 
                        onClick={() => setEditingHall(hall)}
                        className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border/40 bg-muted/30 text-muted-foreground transition-all hover:bg-secondary hover:text-primary hover:border-secondary hover:scale-105 active:scale-95 shadow-soft"
                        title="Edit Hall"
                      >
                         <Edit3 size={18} />
                      </button>
                      <button className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border/40 bg-muted/30 text-muted-foreground transition-all hover:bg-primary hover:text-primary-foreground hover:border-primary hover:scale-105 active:scale-95 shadow-soft">
                         <ChevronRight size={20} />
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })
          )}
        </div>
      </section>

      {/* Forms Sidebar (Desktop) */}
      <section className="hidden xl:block">
        <div className="sticky top-6 space-y-6">
          <HallForms venues={venues} />
        </div>
      </section>

      {/* Mobile Form Drawer */}
      <MobileHallDrawer venues={venues} />

      {/* Edit Hall Modal */}
      <AnimatePresence>
        {editingHall && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingHall(null)}
              className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-md"
            />
            <motion.div
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-x-4 bottom-4 top-4 z-[110] mx-auto max-w-2xl overflow-y-auto rounded-[3.5rem] border border-white/20 bg-background/95 p-8 shadow-2xl backdrop-blur-2xl md:p-12"
            >
              <div className="mb-10 flex items-center justify-between">
                <div>
                  <h2 className="font-playfair text-4xl font-bold tracking-tight text-foreground">Update Space</h2>
                  <p className="mt-2 text-sm font-medium text-muted-foreground">Adjust configuration for {editingHall.name}</p>
                </div>
                <button 
                  onClick={() => setEditingHall(null)}
                  className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted/40 text-muted-foreground transition-all hover:bg-secondary hover:text-primary active:scale-90"
                >
                  <X size={28} />
                </button>
              </div>

              <form 
                action={handleEditSubmit}
                className="space-y-8"
              >
                <input type="hidden" name="hallId" value={editingHall.id} />
                
                {editError && (
                  <div className="p-4 rounded-xl bg-red-50 border border-red-200 dark:bg-red-900/20 dark:border-red-500/30">
                    <p className="text-sm font-semibold text-red-700 dark:text-red-400">{editError}</p>
                  </div>
                )}
                <div className="grid gap-8 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/80 ml-1">Parent Location</label>
                    <select 
                      name="venueId" 
                      defaultValue={editingHall.venueId}
                      className="w-full h-14 rounded-2xl border border-border/40 bg-muted/10 px-5 text-sm font-bold focus:bg-background focus:ring-4 focus:ring-primary/10 transition-all outline-none" 
                      required
                    >
                      {venues.map((v) => (<option key={v.id} value={v.id}>{v.name}</option>))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/80 ml-1">Room Title</label>
                    <input 
                      name="name" 
                      defaultValue={editingHall.name}
                      placeholder="Grand Ballroom" 
                      className="w-full h-14 rounded-2xl border border-border/40 bg-muted/10 px-5 text-sm font-bold focus:bg-background focus:ring-4 focus:ring-primary/10 transition-all outline-none" 
                      required 
                    />
                  </div>
                </div>

                <div className="grid gap-8 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/80 ml-1">Guest Limit</label>
                    <input 
                      name="capacity" 
                      type="number" 
                      defaultValue={editingHall.capacity}
                      placeholder="800" 
                      className="w-full h-14 rounded-2xl border border-border/40 bg-muted/10 px-5 text-sm font-bold focus:bg-background focus:ring-4 focus:ring-primary/10 transition-all outline-none" 
                      required 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/80 ml-1">Base Rental (PKR)</label>
                    <input 
                      name="hallRent" 
                      type="number" 
                      defaultValue={editingHall.hallRent}
                      placeholder="45000" 
                      className="w-full h-14 rounded-2xl border border-border/40 bg-muted/10 px-5 text-sm font-bold focus:bg-background focus:ring-4 focus:ring-primary/10 transition-all outline-none" 
                      required 
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/80 ml-1">Operational State</label>
                  <select 
                    name="status" 
                    defaultValue={editingHall.status} 
                    className="w-full h-14 rounded-2xl border border-border/40 bg-muted/10 px-5 text-sm font-bold focus:bg-background focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                  >
                    <option value="active">Active & Open</option>
                    <option value="inactive">System Maintenance</option>
                    <option value="archived">Archived / Hidden</option>
                  </select>
                </div>

                <div className="flex items-center gap-4 pt-4">
                  <button 
                    type="button"
                    onClick={() => setEditingHall(null)}
                    className="flex-1 h-14 rounded-2xl border border-border/60 text-sm font-bold text-muted-foreground transition-all hover:bg-muted/50"
                  >
                    Cancel
                  </button>
                  <SubmitButton 
                    loadingText="Saving Changes..."
                    className="flex-[2] h-14 bg-primary text-sm font-bold text-primary-foreground shadow-xl shadow-primary/20 rounded-2xl"
                  >
                    Update Hall <Edit3 size={18} className="ml-2" />
                  </SubmitButton>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function HallForms({ venues }: { venues: Venue[] }) {
  const [createError, setCreateError] = useState<string | null>(null);

  const handleCreateSubmit = async (formData: FormData) => {
    try {
      setCreateError(null);
      await createHallAction(formData);
    } catch (err: any) {
      setCreateError(err.message || "Failed to create hall");
    }
  };

  return (
    <div className="space-y-6">
      {/* Create Hall Form */}
      <form action={handleCreateSubmit} className="rounded-[2.5rem] border border-primary/20 bg-card p-8 shadow-elegant lg:glass-panel">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold tracking-tight text-foreground font-playfair">Initialize space</h3>
            <p className="text-xs font-medium text-muted-foreground mt-1">Configure a new room assignment</p>
          </div>
          <div className="h-12 w-12 flex items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
            <Plus size={24} strokeWidth={3} />
          </div>
        </div>

        {createError && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 dark:bg-red-900/20 dark:border-red-500/30">
            <p className="text-sm font-semibold text-red-700 dark:text-red-400">{createError}</p>
          </div>
        )}

        <div className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 ml-1">Parent Location</label>
            <select 
              name="venueId" 
              defaultValue=""
              className="w-full h-12 rounded-2xl border border-border/50 bg-muted/20 px-4 py-2.5 text-sm font-medium focus:bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none" 
              required
            >
              <option value="" disabled>Select establishment...</option>
              {venues.map((v) => (<option key={v.id} value={v.id}>{v.name}</option>))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 ml-1">Room Title</label>
            <input name="name" placeholder="Grand Ballroom" className="w-full h-12 rounded-2xl border border-border/50 bg-muted/20 px-4 py-2.5 text-sm focus:bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none" required />
          </div>
          
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 ml-1">Guest Limit</label>
              <input name="capacity" type="number" placeholder="800" className="w-full h-12 rounded-2xl border border-border/50 bg-muted/20 px-4 py-2.5 text-sm focus:bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none" required />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 ml-1">Base Rental</label>
              <input name="hallRent" type="number" placeholder="45000" className="w-full h-12 rounded-2xl border border-border/50 bg-muted/20 px-4 py-2.5 text-sm focus:bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none" required />
            </div>
          </div>

          <div className="space-y-1.5 pt-1">
            <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 ml-1">Operational State</label>
            <select name="status" defaultValue="active" className="w-full h-12 rounded-2xl border border-border/50 bg-muted/20 px-4 py-2.5 text-sm focus:bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none">
              <option value="active">Active & Open</option>
              <option value="inactive">System Maintenance</option>
            </select>
          </div>

          <SubmitButton 
            loadingText="Initializing..."
            className="w-full mt-4 h-14 bg-primary text-sm font-bold text-primary-foreground shadow-xl shadow-primary/20 rounded-2xl"
          >
            Initialize Hall <ChevronRight size={18} />
          </SubmitButton>
        </div>
      </form>

      <div className="rounded-[2.5rem] border border-border/50 bg-card p-8 shadow-elegant lg:glass-panel relative overflow-hidden group">
         <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Package size={80} />
         </div>
         <div className="flex items-center gap-3 text-primary mb-5">
            <Package size={20} />
            <h4 className="text-sm font-bold tracking-tight">System Architecture Note</h4>
         </div>
         <p className="text-xs text-muted-foreground leading-relaxed font-medium">
           Menus and Location Services are distributed at the <strong>Building Level</strong>. Changing these for an establishment will affect all rooms within it.
         </p>
         <div className="mt-8 flex flex-col gap-2">
            <a href="/venues" className="inline-flex items-center gap-2 rounded-xl bg-primary/5 px-4 py-2.5 text-[10px] font-bold uppercase tracking-widest text-primary transition-colors hover:bg-primary/10">
              Go to Location Manager <ChevronRight size={12} />
            </a>
         </div>
      </div>
    </div>
  );
}

function MobileHallDrawer({ venues }: { venues: Venue[] }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 flex h-16 items-center gap-3 rounded-full bg-secondary px-8 text-secondary-foreground shadow-2xl transition-transform hover:scale-105 active:scale-95 xl:hidden font-bold text-sm tracking-wide"
      >
        <Plus size={24} strokeWidth={3} />
        Add Hall
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-md xl:hidden"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-x-0 bottom-0 z-[70] max-h-[90vh] overflow-y-auto rounded-t-[3.5rem] border-t border-white/20 bg-background p-10 pb-16 shadow-2xl xl:hidden"
            >
              <div className="mx-auto mb-10 h-1.5 w-16 rounded-full bg-muted/60" onClick={() => setIsOpen(false)} />
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-bold font-playfair">Hall Configuration</h2>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
                >
                  <X size={24} />
                </button>
              </div>
              <HallForms venues={venues} />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
