"use client";

import { motion } from "framer-motion";
import { 
  Plus, 
  MapPin, 
  ChevronRight,
  Package,
  Settings2,
  Building2,
  Image as ImageIcon
} from "lucide-react";

import { createExtraServiceAction, createVenueAction, createMenuPackageAction } from "@/lib/actions/admin";
import type { ExtraService, Venue, MenuPackage } from "@/types";

import { StatusBadge } from "@/components/shared/status-badge";

interface VenueManagementViewProps {
  venues: Venue[];
  menuPackages: MenuPackage[];
  extraServices: ExtraService[];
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

export function VenueManagementView({
  venues,
  menuPackages,
  extraServices
}: VenueManagementViewProps) {
  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="grid gap-8 xl:grid-cols-[1.15fr_0.85fr] pb-12"
    >
      {/* Venue Listings */}
      <section className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">Marquee Locations</h2>
            <p className="text-sm font-medium text-muted-foreground">Manage your building properties and location-wide services</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Building2 size={20} />
          </div>
        </div>

        {venues.length === 0 ? (
          <div className="rounded-[2.5rem] border-2 border-dashed border-border/40 p-12 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-muted/30 text-muted-foreground mb-4">
              <Building2 size={32} />
            </div>
            <h3 className="text-lg font-bold text-foreground">No venues found</h3>
            <p className="text-sm text-muted-foreground mt-1">Start by creating your first marquee location in the sidebar.</p>
          </div>
        ) : (
          venues.map((venue) => (
            <motion.article
              key={venue.id}
              variants={item}
              className="group overflow-hidden rounded-[2.5rem] border border-border/50 bg-card shadow-elegant transition-all duration-500 hover:shadow-2xl lg:glass-card"
            >
              <div
                className="relative h-64 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                style={{
                  backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0.1), rgba(0,0,0,0.6)), url(${venue.coverImage})`
                }}
              >
                <div className="absolute top-6 right-6">
                  <StatusBadge value={venue.status} />
                </div>
                <div className="absolute bottom-6 left-8">
                  <h2 className="text-3xl font-bold tracking-tight text-white drop-shadow-md">{venue.name}</h2>
                  <div className="mt-2 flex items-center gap-2 text-white/90 text-sm font-medium">
                    <MapPin size={14} className="text-primary" />
                    {venue.city} • {venue.address}
                  </div>
                </div>
              </div>

              <div className="space-y-6 p-8">
                <p className="text-sm font-medium leading-relaxed text-muted-foreground/80">{venue.description}</p>

                <div className="grid gap-6 md:grid-cols-2 pt-4 border-t border-border/30">
                  {/* Menu Packages */}
                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-bold text-foreground mb-4">
                      <Package size={16} className="text-primary" />
                      Venue Menus
                    </h3>
                    <div className="space-y-3">
                      {menuPackages
                        .filter((item) => item.venueId === venue.id)
                        .map((pkg) => (
                          <div key={pkg.id} className="group/item rounded-2xl border border-border/40 p-4 transition-all hover:bg-muted/30 hover:border-primary/20">
                            <div className="flex items-center justify-between gap-4">
                              <p className="text-sm font-bold text-foreground group-hover/item:text-primary transition-colors">{pkg.name}</p>
                              <p className="text-xs font-bold text-primary">
                                PKR {pkg.pricePerHead.toLocaleString()}/head
                              </p>
                            </div>
                            <p className="mt-2 text-xs font-medium text-muted-foreground/60 line-clamp-1">{pkg.items.join(", ")}</p>
                          </div>
                        ))}
                      {menuPackages.filter(p => p.venueId === venue.id).length === 0 && (
                        <p className="text-xs text-muted-foreground italic">No menus added yet.</p>
                      )}
                    </div>
                  </div>

                  {/* Services */}
                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-bold text-foreground mb-4">
                      <Settings2 size={16} className="text-primary" />
                      Location Services
                    </h3>
                    <div className="space-y-3">
                      {extraServices
                        .filter((item) => item.venueId === venue.id)
                        .map((service) => (
                          <div key={service.id} className="group/item rounded-2xl border border-border/40 p-4 transition-all hover:bg-muted/30 hover:border-primary/20">
                            <div className="flex items-center justify-between gap-4">
                              <p className="text-sm font-bold text-foreground group-hover/item:text-primary transition-colors">{service.name}</p>
                              <p className="text-xs font-bold text-primary">
                                PKR {service.price.toLocaleString()}{" "}
                                {service.pricingModel === "per_guest" ? "/ guest" : ""}
                              </p>
                            </div>
                          </div>
                        ))}
                      {extraServices.filter(s => s.venueId === venue.id).length === 0 && (
                        <p className="text-xs text-muted-foreground italic">No extra services added yet.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.article>
          ))
        )}
      </section>

      {/* Forms Sidebar */}
      <section className="space-y-8">
         <div className="sticky top-6 space-y-6">
            {/* Create Venue Form */}
            <form action={createVenueAction} className="rounded-[2.5rem] border border-primary/20 bg-card p-8 shadow-elegant lg:glass-panel">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold tracking-tight text-foreground">Create Venue</h3>
                  <p className="text-xs font-medium text-muted-foreground mt-1">Register a new marquee/building</p>
                </div>
                <div className="h-10 w-10 flex items-center justify-center rounded-2xl bg-primary text-white shadow-lg">
                  <Plus size={20} strokeWidth={3} />
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 ml-1">Venue name</label>
                  <input name="name" placeholder="Grand Marquee & Gardens" className="w-full rounded-2xl border border-border/50 bg-muted/20 px-4 py-3 text-sm focus:bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none" required />
                </div>
                
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 ml-1">City</label>
                  <input name="city" placeholder="Lahore" className="w-full rounded-2xl border border-border/50 bg-muted/20 px-4 py-3 text-sm focus:bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none" required />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 ml-1">Full address</label>
                  <input name="address" placeholder="123 Main St, Sector H" className="w-full rounded-2xl border border-border/50 bg-muted/20 px-4 py-3 text-sm focus:bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none" required />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 ml-1">Description</label>
                  <textarea name="description" placeholder="A premium multi-space establishment..." rows={3} className="w-full rounded-2xl border border-border/50 bg-muted/20 px-4 py-3 text-sm focus:bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none" required />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 ml-1">Cover image URL</label>
                  <input name="coverImage" placeholder="https://..." className="w-full rounded-2xl border border-border/50 bg-muted/20 px-4 py-3 text-sm focus:bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none" required />
                </div>

                <button type="submit" className="w-full flex items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-4 text-sm font-bold text-white shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98]">
                  Register Venue <ChevronRight size={18} />
                </button>
              </div>
            </form>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-1">
              {/* Add Menu Package Form */}
              <form action={createMenuPackageAction} className="rounded-[2.5rem] border border-border/50 bg-card p-6 shadow-elegant lg:glass-panel">
                <h3 className="text-sm font-bold text-foreground mb-4">Add Menu (Venue-wide)</h3>
                <div className="space-y-4">
                  <select name="venueId" className="w-full rounded-xl border border-border/50 bg-muted/20 px-4 py-2.5 text-xs font-medium outline-none">
                    {venues.map((v) => (<option key={v.id} value={v.id}>{v.name}</option>))}
                  </select>
                  <input name="name" placeholder="Package name" className="w-full rounded-xl border border-border/50 bg-muted/20 px-4 py-2.5 text-xs outline-none" required />
                  <input name="pricePerHead" type="number" placeholder="Price per head" className="w-full rounded-xl border border-border/50 bg-muted/20 px-4 py-2.5 text-xs outline-none" required />
                  <textarea name="items" placeholder="Items (comma separated)" className="w-full rounded-xl border border-border/50 bg-muted/20 px-4 py-2.5 text-xs outline-none" required />
                  <button type="submit" className="w-full rounded-xl bg-muted border border-border/50 px-4 py-2.5 text-xs font-bold text-foreground transition-colors hover:bg-primary hover:text-white hover:border-primary">
                    Save Menu
                  </button>
                </div>
              </form>

              {/* Add Extra Service Form */}
              <form action={createExtraServiceAction} className="rounded-[2.5rem] border border-border/50 bg-card p-6 shadow-elegant lg:glass-panel">
                <h3 className="text-sm font-bold text-foreground mb-4">Add Service (Venue-wide)</h3>
                <div className="space-y-4">
                  <select name="venueId" className="w-full rounded-xl border border-border/50 bg-muted/20 px-4 py-2.5 text-xs font-medium outline-none">
                    {venues.map((v) => (<option key={v.id} value={v.id}>{v.name}</option>))}
                  </select>
                  <input name="name" placeholder="Service name" className="w-full rounded-xl border border-border/50 bg-muted/20 px-4 py-2.5 text-xs outline-none" required />
                  <input name="price" type="number" placeholder="Price" className="w-full rounded-xl border border-border/50 bg-muted/20 px-4 py-2.5 text-xs outline-none" required />
                  <select name="pricingModel" className="w-full rounded-xl border border-border/50 bg-muted/20 px-4 py-2.5 text-xs outline-none">
                    <option value="flat">Flat Price</option>
                    <option value="per_guest">Per Guest</option>
                  </select>
                  <button type="submit" className="w-full rounded-xl bg-muted border border-border/50 px-4 py-2.5 text-xs font-bold text-foreground transition-colors hover:bg-primary hover:text-white hover:border-primary">
                    Save Service
                  </button>
                </div>
              </form>
            </div>
         </div>
      </section>
    </motion.div>
  );
}
