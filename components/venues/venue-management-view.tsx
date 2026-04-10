"use client";

import { motion, AnimatePresence } from "framer-motion";
import { 
  Plus, 
  MapPin, 
  ChevronRight,
  Package,
  Settings2,
  Building2,
  Image as ImageIcon,
  RotateCcw,
  X,
  Edit2
} from "lucide-react";
import { useState, useRef, useEffect, useActionState } from "react";

import { createExtraServiceAction, createVenueAction, createMenuPackageAction, updateVenueAction } from "@/lib/actions/admin";
import type { ExtraService, Venue, MenuPackage } from "@/types";

import { StatusBadge } from "@/components/shared/status-badge";
import { SubmitButton } from "@/components/shared/submit-button";
import { cn } from "@/lib/utils/cn";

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
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formRef, setFormRef] = useState<HTMLFormElement | null>(null);
  const [editingVenue, setEditingVenue] = useState<Venue | null>(null);

  const [state, formAction] = useActionState(
    editingVenue ? updateVenueAction : createVenueAction, 
    null as any
  );

  useEffect(() => {
    if (state?.success) {
      setPreview(null);
      setEditingVenue(null);
      formRef?.reset();
    }
  }, [state, formRef]);

  const handleEdit = (venue: Venue) => {
    setEditingVenue(venue);
    setPreview(venue.coverImage);
    // On mobile, this will be handled by the drawer state if we passed it, 
    // but for now let's just ensure the form has the data.
  };

  const handleCancelEdit = () => {
    setEditingVenue(null);
    setPreview(null);
    formRef?.reset();
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setPreview(url);
    } else {
      setPreview(null);
    }
  };

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="grid gap-8 pb-32 xl:grid-cols-[1fr_400px] xl:pb-12"
    >
      {/* Venue Listings */}
      <section className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-foreground font-playfair">Marquee Locations</h2>
            <p className="text-sm font-medium text-muted-foreground">Manage your building properties and location-wide services</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-inner">
            <Building2 size={24} />
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 2xl:grid-cols-3">
          {venues.length === 0 ? (
            <div className="col-span-full rounded-[3rem] border-2 border-dashed border-border/40 p-16 text-center bg-card/30 backdrop-blur-md">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 text-primary mb-6 shadow-inner">
                <Building2 size={40} />
              </div>
              <h3 className="text-2xl font-bold text-foreground font-playfair">No venues found</h3>
              <p className="text-sm text-muted-foreground mt-2 max-w-xs mx-auto">Start by creating your first marquee location using the "Plus" button below.</p>
            </div>
          ) : (
            venues.map((venue) => (
              <motion.article
                key={venue.id}
                variants={item}
                className="group relative overflow-hidden rounded-[2.5rem] border border-border/50 bg-card shadow-elegant transition-all duration-500 hover:shadow-2xl lg:glass-card h-full flex flex-col"
              >
                <div
                  className="relative h-48 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                  style={{
                    backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0.05), rgba(0,0,0,0.6)), url(${venue.coverImage})`
                  }}
                >
                  <div className="absolute top-4 right-4 flex gap-2">
                    <button 
                      onClick={(e) => {
                        e.preventDefault();
                        handleEdit(venue);
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/20 backdrop-blur-md text-white border border-white/30 hover:bg-white/40 transition-colors shadow-lg"
                    >
                      <Edit2 size={14} />
                    </button>
                    <StatusBadge value={venue.status} />
                  </div>
                  <div className="absolute bottom-4 left-6 right-4">
                    <h3 className="text-xl font-bold tracking-tight text-white drop-shadow-md font-playfair truncate">{venue.name}</h3>
                    <div className="mt-1 flex items-center gap-1.5 text-white/90 text-[10px] font-medium tracking-wide">
                      <MapPin size={10} className="text-secondary" />
                      <span className="truncate">{venue.city} • {venue.address}</span>
                    </div>
                  </div>
                </div>

                <div className="flex-1 space-y-4 p-6 flex flex-col">
                  <p className="text-xs font-medium leading-relaxed text-muted-foreground/80 line-clamp-2">{venue.description}</p>

                  <div className="space-y-4 pt-4 border-t border-border/30 mt-auto">
                    {/* Compact info preview */}
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
                      <div className="flex items-center gap-1.5">
                        <Package size={12} className="text-primary" />
                        {menuPackages.filter(p => p.venueId === venue.id).length} Menus
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Settings2 size={12} className="text-primary" />
                        {extraServices.filter(s => s.venueId === venue.id).length} Services
                      </div>
                    </div>
                    
                    <button className="w-full rounded-2xl bg-muted/50 py-3 text-[10px] font-bold uppercase tracking-widest text-foreground transition-all hover:bg-primary hover:text-primary-foreground hover:scale-[1.02] active:scale-[0.98]">
                      Management Suite
                    </button>
                  </div>
                </div>
              </motion.article>
            ))
          )}
        </div>
      </section>

      {/* Forms Sidebar (Desktop) */}
      <section className="hidden xl:block">
        <div className="sticky top-6 space-y-6">
          <VenueForms 
            venues={venues} 
            fileInputRef={fileInputRef} 
            handleImageChange={handleImageChange} 
            preview={preview} 
            formAction={formAction}
            state={state}
            setFormRef={setFormRef}
            editingVenue={editingVenue}
            onCancelEdit={handleCancelEdit}
          />
        </div>
      </section>

      {/* Mobile Form Drawer */}
      <MobileFormDrawer 
        venues={venues} 
        fileInputRef={fileInputRef} 
        handleImageChange={handleImageChange} 
        preview={preview} 
        formAction={formAction}
        state={state}
        setFormRef={setFormRef}
        editingVenue={editingVenue}
        onCancelEdit={handleCancelEdit}
      />
    </motion.div>
  );
}

function VenueForms({ 
  venues, 
  fileInputRef, 
  handleImageChange, 
  preview, 
  formAction, 
  state, 
  setFormRef,
  editingVenue,
  onCancelEdit
}: any) {
  return (
    <div className="space-y-6">
      {/* Create/Edit Venue Form */}
      <form 
        ref={(el) => setFormRef(el)}
        action={formAction} 
        className="rounded-[2.5rem] border border-primary/20 bg-card p-8 shadow-elegant lg:glass-panel"
      >
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold tracking-tight text-foreground font-playfair">
              {editingVenue ? "Edit Venue" : "Create Venue"}
            </h3>
            <p className="text-xs font-medium text-muted-foreground mt-1">
              {editingVenue ? `Updating ${editingVenue.name}` : "Register a new marquee/building"}
            </p>
          </div>
          <div className="h-10 w-10 flex items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg">
            {editingVenue ? <Edit2 size={20} /> : <Plus size={20} strokeWidth={3} />}
          </div>
        </div>

        {editingVenue && (
          <input type="hidden" name="venueId" value={editingVenue.id} />
        )}

        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 ml-1">Venue name</label>
            <input 
              name="name" 
              placeholder="Grand Marquee & Gardens" 
              defaultValue={editingVenue?.name}
              key={`name-${editingVenue?.id}`}
              className="w-full rounded-2xl border border-border/50 bg-muted/20 px-4 py-3 text-sm focus:bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none" 
              required 
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 ml-1">City</label>
              <input 
                name="city" 
                placeholder="Lahore" 
                defaultValue={editingVenue?.city}
                key={`city-${editingVenue?.id}`}
                className="w-full rounded-2xl border border-border/50 bg-muted/20 px-4 py-3 text-sm focus:bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none" 
                required 
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 ml-1">Status</label>
              <select 
                name="status" 
                defaultValue={editingVenue?.status || "active"} 
                key={`status-${editingVenue?.id}`}
                className="w-full rounded-2xl border border-border/50 bg-muted/20 px-4 py-3 text-sm focus:bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 ml-1">Full address</label>
            <input 
              name="address" 
              placeholder="123 Main St, Sector H" 
              defaultValue={editingVenue?.address}
              key={`address-${editingVenue?.id}`}
              className="w-full rounded-2xl border border-border/50 bg-muted/20 px-4 py-3 text-sm focus:bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none" 
              required 
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 ml-1">Description</label>
            <textarea 
              name="description" 
              placeholder="A premium multi-space establishment..." 
              rows={3} 
              defaultValue={editingVenue?.description}
              key={`desc-${editingVenue?.id}`}
              className="w-full rounded-2xl border border-border/50 bg-muted/20 px-4 py-3 text-sm focus:bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none" 
              required 
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 ml-1">Cover Image</label>
            <div className="relative group/upload">
              <input 
                type="file"
                name="coverImage"
                ref={fileInputRef}
                onChange={handleImageChange}
                accept="image/*"
                className="hidden"
                required={!editingVenue}
              />
              <div 
                onClick={() => fileInputRef.current?.click()}
                className={`w-full aspect-video rounded-2xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center gap-2 overflow-hidden ${
                  preview ? "border-primary/40 bg-muted/10" : "border-border/60 bg-muted/20 hover:bg-muted/30 hover:border-primary/40"
                }`}
              >
                {preview ? (
                  <div className="relative w-full h-full group">
                    <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="text-white text-xs font-bold flex items-center gap-2">
                        Change Image <RotateCcw size={14} />
                      </span>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-background shadow-sm text-muted-foreground group-hover/upload:text-primary transition-colors">
                      <ImageIcon size={20} />
                    </div>
                    <div className="text-center">
                      <p className="text-xs font-bold text-foreground font-playfair">Upload Photo</p>
                      <p className="text-[10px] font-medium text-muted-foreground mt-0.5">JPG, PNG up to 5MB</p>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {state?.error && (
            <p className="text-xs font-bold text-destructive bg-destructive/10 p-3 rounded-xl border border-destructive/20 mb-2">
              {state.error}
            </p>
          )}

          <div className="flex gap-3">
            {editingVenue && (
              <button
                type="button"
                onClick={onCancelEdit}
                className="flex-1 rounded-2xl border border-border bg-muted/30 px-4 py-4 text-sm font-bold text-muted-foreground hover:bg-muted/50 transition-all"
              >
                Cancel
              </button>
            )}
            <SubmitButton 
              loadingText={editingVenue ? "Updating..." : "Registering..."}
              className={cn(
                "flex-grow bg-primary py-4 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 rounded-2xl",
                editingVenue && "bg-secondary text-secondary-foreground shadow-secondary/20"
              )}
            >
              {editingVenue ? "Update Details" : "Register Venue"} <ChevronRight size={18} />
            </SubmitButton>
          </div>
        </div>
      </form>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-1">
        {/* Add Menu Package Form */}
        <form 
          action={async (fd) => { await createMenuPackageAction(fd); }} 
          className="rounded-[2.5rem] border border-border/50 bg-card p-6 shadow-elegant lg:glass-panel"
        >
          <h3 className="text-sm font-bold text-foreground mb-4 font-playfair">Add Menu (Quick Save)</h3>
          <div className="space-y-3">
            <select name="venueId" className="w-full rounded-xl border border-border/50 bg-muted/20 px-4 py-2.5 text-xs outline-none h-11" required>
              <option value="">Select Venue</option>
              {venues.map((v: Venue) => <option key={v.id} value={v.id}>{v.name}</option>)}
            </select>
            <input name="name" placeholder="Package name" className="w-full rounded-xl border border-border/50 bg-muted/20 px-4 py-2.5 text-xs outline-none h-11" required />
            <input name="pricePerHead" type="number" placeholder="Price per head" className="w-full rounded-xl border border-border/50 bg-muted/20 px-4 py-2.5 text-xs outline-none h-11" required />
            <p className="text-[10px] text-muted-foreground px-2 italic">Note: Advanced slot configuration available in Menu Management dashboard.</p>
              <SubmitButton 
                loadingText="Saving..."
                className="rounded-xl bg-primary/10 border border-primary/20 py-3 text-xs font-bold text-primary hover:bg-primary hover:text-primary-foreground"
              >
              Save Menu Package
            </SubmitButton>
          </div>
        </form>

        {/* Add Extra Service Form */}
        <form 
          action={async (fd) => { await createExtraServiceAction(fd); }} 
          className="rounded-[2.5rem] border border-border/50 bg-card p-6 shadow-elegant lg:glass-panel"
        >
          <h3 className="text-sm font-bold text-foreground mb-4 font-playfair">Add Extra Service</h3>
          <div className="space-y-3">
            <select name="venueId" className="w-full rounded-xl border border-border/50 bg-muted/20 px-4 py-2.5 text-xs outline-none h-11" required>
              <option value="">Select Venue</option>
              {venues.map((v: Venue) => <option key={v.id} value={v.id}>{v.name}</option>)}
            </select>
            <input name="name" placeholder="Service name (e.g., DJ)" className="w-full rounded-xl border border-border/50 bg-muted/20 px-4 py-2.5 text-xs outline-none h-11" required />
            <input name="price" type="number" placeholder="Price" className="w-full rounded-xl border border-border/50 bg-muted/20 px-4 py-2.5 text-xs outline-none h-11" required />
            <select name="pricingModel" className="w-full rounded-xl border border-border/50 bg-muted/20 px-4 py-2.5 text-xs outline-none h-11">
              <option value="flat">Flat Price</option>
              <option value="per_guest">Per Guest</option>
            </select>
              <SubmitButton 
                loadingText="Saving..."
                className="rounded-xl bg-primary/10 border border-primary/20 py-3 text-xs font-bold text-primary hover:bg-primary hover:text-primary-foreground"
              >
              Save Extra Service
            </SubmitButton>
          </div>
        </form>
      </div>
    </div>
  );
}

function MobileFormDrawer({ venues, fileInputRef, handleImageChange, preview, formAction, state, formRef }: any) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-8 right-8 z-50 flex h-16 w-16 items-center justify-center rounded-full bg-secondary text-secondary-foreground shadow-2xl transition-transform hover:scale-110 active:scale-95 xl:hidden"
      >
        <Plus size={32} strokeWidth={3} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-md xl:hidden"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-x-0 bottom-0 z-[70] max-h-[90vh] overflow-y-auto rounded-t-[3rem] border-t border-white/20 bg-background p-8 pb-12 shadow-2xl xl:hidden"
            >
              <div className="mx-auto mb-8 h-1.5 w-12 rounded-full bg-muted" onClick={() => setIsOpen(false)} />
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold font-playfair">Management Tools</h2>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="flex h-10 w-10 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
                >
                  <X size={20} />
                </button>
              </div>
              <VenueForms 
                venues={venues} 
                fileInputRef={fileInputRef} 
                handleImageChange={handleImageChange} 
                preview={preview} 
                formAction={formAction}
                state={state}
                formRef={formRef}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
