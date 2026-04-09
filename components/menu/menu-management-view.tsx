"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Plus, 
  Utensils, 
  Package as PackageIcon, 
  Settings2, 
  ChevronRight,
  Trash2,
  Edit2,
  Search,
  Filter,
  Image as ImageIcon
} from "lucide-react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";

import type { MenuCategory, MenuItem, MenuPackage, Venue } from "@/types";
import { createMenuItemAction, updateMenuItemAction, deleteMenuItemAction, upsertPackageAction } from "@/app/actions/menu-actions";
import { SubmitButton } from "@/components/shared/submit-button";
import { cn } from "@/lib/utils/cn";

interface MenuManagementViewProps {
  venues: Venue[];
  selectedVenueId: string;
  menuData: {
    categories: MenuCategory[];
    items: MenuItem[];
    packages: MenuPackage[];
  };
}

export function MenuManagementView({
  venues,
  selectedVenueId,
  menuData
}: MenuManagementViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  const [activeTab, setActiveTab] = useState<"dishes" | "packages">("dishes");
  const [isDishModalOpen, setIsDishModalOpen] = useState(false);
  const [isPackageModalOpen, setIsPackageModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [editingPackage, setEditingPackage] = useState<MenuPackage | null>(null);

  const handleVenueChange = (venueId: string) => {
    const params = new URLSearchParams(searchParams);
    params.set("venueId", venueId);
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="space-y-8">
      {/* Venue Selector */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-xs transition-all duration-300 focus-within:scale-[1.02]">
          <select 
            value={selectedVenueId}
            onChange={(e) => handleVenueChange(e.target.value)}
            className="w-full appearance-none rounded-2xl border border-primary/20 bg-card px-5 py-3.5 pr-12 text-sm font-semibold text-foreground shadow-elegant outline-none transition-all focus:border-primary focus:ring-4 focus:ring-primary/10 lg:glass-card"
          >
            {venues.map((v) => (
              <option key={v.id} value={v.id}>{v.name}</option>
            ))}
          </select>
          <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-primary">
            <Settings2 size={18} />
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-[1.25rem] bg-muted/30 p-1.5 border border-border/40">
          <button 
            onClick={() => setActiveTab("dishes")}
            className={cn(
              "flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition-all",
              activeTab === "dishes" ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-muted/50"
            )}
          >
            <Utensils size={14} /> Dishes
          </button>
          <button 
            onClick={() => setActiveTab("packages")}
            className={cn(
              "flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition-all",
              activeTab === "packages" ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-muted/50"
            )}
          >
            <PackageIcon size={14} /> Packages
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === "dishes" ? (
          <motion.div
            key="dishes"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold font-playfair">Dish Library</h3>
              <button 
                onClick={() => {
                  setEditingItem(null);
                  setIsDishModalOpen(true);
                }}
                className="flex items-center gap-2 rounded-2xl bg-secondary px-6 py-3 text-sm font-bold text-white shadow-lg transition-transform hover:scale-105 active:scale-95"
              >
                <Plus size={18} /> Add New Dish
              </button>
            </div>

            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {menuData.items.length === 0 ? (
                <EmptyState 
                  icon={<Utensils size={40} />} 
                  title="No dishes added" 
                  description="Start by adding individual items like Biryani, Karahi, or Desserts."
                />
              ) : (
                menuData.items.map((item) => (
                  <DishCard 
                    key={item.id} 
                    item={item} 
                    onEdit={() => {
                      setEditingItem(item);
                      setIsDishModalOpen(true);
                    }}
                  />
                ))
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="packages"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold font-playfair">Menu Packages</h3>
              <button 
                onClick={() => {
                  setEditingPackage(null);
                  setIsPackageModalOpen(true);
                }}
                className="flex items-center gap-2 rounded-2xl bg-secondary px-6 py-3 text-sm font-bold text-white shadow-lg transition-transform hover:scale-105 active:scale-95"
              >
                <Plus size={18} /> Create Package
              </button>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {menuData.packages.length === 0 ? (
                <EmptyState 
                  icon={<PackageIcon size={40} />} 
                  title="No packages defined" 
                  description="Create packages (e.g., Platinum, Gold) and define their dish slots."
                />
              ) : (
                menuData.packages.map((pkg) => (
                  <PackageCard 
                    key={pkg.id} 
                    pkg={pkg}
                    onEdit={() => {
                      setEditingPackage(pkg);
                      setIsPackageModalOpen(true);
                    }}
                  />
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modals */}
      <AnimatePresence>
        {isDishModalOpen && (
          <DishModal 
            onClose={() => setIsDishModalOpen(false)} 
            categories={menuData.categories}
            venueId={selectedVenueId}
            editingItem={editingItem}
          />
        )}
        {isPackageModalOpen && (
          <PackageModal 
            onClose={() => setIsPackageModalOpen(false)} 
            categories={menuData.categories}
            venueId={selectedVenueId}
            editingPackage={editingPackage}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function DishCard({ item, onEdit }: { item: MenuItem; onEdit: () => void }) {
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="group overflow-hidden rounded-[2.5rem] border border-border/50 bg-card shadow-elegant transition-all duration-300 lg:glass-card"
    >
      <div className="relative h-40 bg-muted/30">
        {item.imageUrl ? (
          <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground/40">
            <Utensils size={40} />
          </div>
        )}
        <div className="absolute top-4 right-4 flex gap-2">
          <button 
            onClick={onEdit}
            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/40 backdrop-blur-md border border-white/20 text-foreground hover:bg-white/60 transition-all shadow-sm"
          >
            <Edit2 size={16} />
          </button>
        </div>
        <div className="absolute bottom-4 left-6">
          <span className="rounded-full bg-primary px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-lg">
            {item.category?.name}
          </span>
        </div>
      </div>
      <div className="p-6">
        <h4 className="text-lg font-bold tracking-tight text-foreground font-playfair">{item.name}</h4>
        <p className="mt-2 text-xs font-medium text-muted-foreground line-clamp-2 leading-relaxed">
          {item.description || "No description provided."}
        </p>
      </div>
    </motion.div>
  );
}

function PackageCard({ pkg, onEdit }: { pkg: MenuPackage; onEdit: () => void }) {
  return (
    <motion.div 
      whileHover={{ scale: 1.01 }}
      className="group flex flex-col sm:flex-row rounded-[2.5rem] border border-border/50 bg-card shadow-elegant lg:glass-card overflow-hidden"
    >
      <div className="flex-1 p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-2xl font-bold tracking-tight font-playfair">{pkg.name}</h4>
            <div className="mt-2 flex items-center gap-2">
              <span className="text-3xl font-black text-primary font-sans">{Math.round(pkg.pricePerHead)}</span>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">PKR / Head</span>
            </div>
          </div>
          <button 
            onClick={onEdit}
            className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all shadow-inner"
          >
            <Edit2 size={20} />
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {pkg.slots?.map((slot) => (
            <div key={slot.id} className="flex items-center gap-3 rounded-[1.25rem] bg-muted/30 p-3 border border-border/40">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-background shadow-sm text-primary font-bold text-sm">
                {slot.quantity}
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 leading-none">Category</p>
                <p className="mt-1 text-xs font-bold text-foreground">{slot.category?.name}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-primary/5 p-8 flex flex-col items-center justify-center gap-2 border-l border-primary/10 sm:w-48">
        <PackageIcon size={32} className="text-primary/40" />
        <span className="text-[10px] font-extrabold uppercase tracking-[0.3em] text-primary/60 text-center">Active Package</span>
      </div>
    </motion.div>
  );
}

function DishModal({ onClose, categories, venueId, editingItem }: any) {
  const [imagePreview, setImagePreview] = useState<string | null>(editingItem?.imageUrl || null);

  async function handleSubmit(formData: FormData) {
    const result = editingItem 
      ? await updateMenuItemAction(formData)
      : await createMenuItemAction(formData);
    
    if (result.success) onClose();
    else alert(result.error);
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setImagePreview(url);
    }
  };

  return (
    <ModalLayout title={editingItem ? "Edit Dish" : "Add New Dish"} onClose={onClose}>
      <form action={handleSubmit} className="space-y-5">
        <input type="hidden" name="venueId" value={venueId} />
        {editingItem && <input type="hidden" name="id" value={editingItem.id} />}
        
        <div className="flex gap-5">
          {/* Image Upload Area */}
          <div className="relative group flex-shrink-0">
            <div className="h-32 w-32 rounded-3xl border-2 border-dashed border-border/40 bg-muted/20 flex flex-col items-center justify-center overflow-hidden transition-all group-hover:bg-muted/30 group-hover:border-primary/30">
              {imagePreview ? (
                <img src={imagePreview} alt="Preview" className="h-full w-full object-cover" />
              ) : (
                <>
                  <ImageIcon size={24} className="text-muted-foreground/50 mb-2" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40">Upload</span>
                </>
              )}
            </div>
            <input 
              type="file" 
              name="dishImage"
              accept="image/*"
              onChange={handleImageChange}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
            {imagePreview && (
              <button 
                type="button"
                onClick={() => setImagePreview(null)}
                className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-destructive text-white flex items-center justify-center shadow-lg transition-transform hover:scale-110"
              >
                <X size={12} />
              </button>
            )}
          </div>

          <div className="flex-1 space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 ml-1">Dish Name</label>
              <input 
                name="name" 
                defaultValue={editingItem?.name}
                placeholder="e.g. Special Chicken Karahi" 
                className="w-full rounded-2xl border border-border/50 bg-muted/20 px-4 py-3 text-sm outline-none focus:bg-background focus:ring-2 focus:ring-primary/20 transition-all font-semibold" 
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 ml-1">Category</label>
              <select 
                name="categoryId" 
                defaultValue={editingItem?.categoryId}
                className="w-full rounded-2xl border border-border/50 bg-muted/20 px-4 py-3 text-sm outline-none focus:bg-background transition-all font-medium" 
                required
              >
                <option value="">Select Category</option>
                {categories.map((c: MenuCategory) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 ml-1">Description (Optional)</label>
          <textarea 
            name="description" 
            defaultValue={editingItem?.description}
            rows={3}
            placeholder="Ingredients or details..." 
            className="w-full rounded-2xl border border-border/50 bg-muted/20 px-4 py-3.5 text-sm outline-none focus:bg-background focus:ring-2 focus:ring-primary/20 transition-all" 
          />
        </div>

        <SubmitButton 
          className="w-full mt-2 rounded-2xl bg-secondary py-4 font-bold text-white shadow-lg shadow-secondary/20"
        >
          {editingItem ? "Update Dish" : "Save to Library"}
        </SubmitButton>
      </form>
    </ModalLayout>
  );
}

function PackageModal({ onClose, categories, venueId, editingPackage }: any) {
  const [slots, setSlots] = useState<any[]>(
    editingPackage?.slots?.map((s: any) => ({ categoryId: s.categoryId, quantity: s.quantity })) || []
  );

  async function handleSubmit(formData: FormData) {
    const data = {
      id: editingPackage?.id,
      venueId,
      name: formData.get("name"),
      pricePerHead: formData.get("pricePerHead"),
      slots: slots
    };

    const result = await upsertPackageAction(data);
    if (result.success) onClose();
    else alert(result.error);
  }

  const addSlot = () => setSlots([...slots, { categoryId: "", quantity: 1 }]);
  const updateSlot = (idx: number, field: string, value: any) => {
    const newSlots = [...slots];
    newSlots[idx] = { ...newSlots[idx], [field]: value };
    setSlots(newSlots);
  };
  const removeSlot = (idx: number) => setSlots(slots.filter((_, i) => i !== idx));

  return (
    <ModalLayout title={editingPackage ? "Edit Package" : "Create Package"} onClose={onClose}>
      <form action={handleSubmit} className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 ml-1">Package Name</label>
            <input 
              name="name" 
              defaultValue={editingPackage?.name}
              placeholder="e.g. Gold" 
              className="w-full rounded-2xl border border-border/50 bg-muted/20 px-4 py-3 text-sm outline-none focus:bg-background" 
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 ml-1">Price / Head</label>
            <input 
              name="pricePerHead" 
              type="number"
              defaultValue={editingPackage?.pricePerHead}
              placeholder="1500" 
              className="w-full rounded-2xl border border-border/50 bg-muted/20 px-4 py-3 text-sm outline-none focus:bg-background font-mono font-bold" 
              required
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 ml-1">Slot Quantity Rules</label>
            <button 
              type="button" 
              onClick={addSlot}
              className="flex items-center gap-1.5 text-[10px] font-black uppercase text-secondary hover:underline"
            >
              <Plus size={12} /> Add Rule
            </button>
          </div>

          <div className="space-y-3">
            {slots.map((slot, idx) => (
              <motion.div 
                key={idx} 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-3 rounded-2xl bg-muted/20 border border-border/30 p-2 pl-4"
              >
                <select 
                  value={slot.categoryId}
                  onChange={(e) => updateSlot(idx, "categoryId", e.target.value)}
                  className="flex-1 bg-transparent text-sm font-semibold outline-none"
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map((c: MenuCategory) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <input 
                  type="number" 
                  value={slot.quantity}
                  onChange={(e) => updateSlot(idx, "quantity", e.target.value)}
                  className="w-16 rounded-xl border border-border/50 bg-background px-3 py-2 text-center text-sm font-bold outline-none"
                  min="1"
                  required
                />
                <button 
                  type="button"
                  onClick={() => removeSlot(idx)}
                  className="p-3 text-muted-foreground hover:text-destructive transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </motion.div>
            ))}
            {slots.length === 0 && (
              <div className="rounded-2xl border-2 border-dashed border-border/60 py-8 text-center bg-muted/10">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">No slots defined yet</p>
              </div>
            )}
          </div>
        </div>

        <SubmitButton className="w-full rounded-2xl bg-primary py-4 font-bold text-white shadow-lg shadow-primary/20">
          Save Package Configuration
        </SubmitButton>
      </form>
    </ModalLayout>
  );
}

function ModalLayout({ children, title, onClose }: any) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-md"
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative w-full max-w-xl rounded-[3rem] border border-white/20 bg-card p-10 shadow-2xl lg:glass-panel"
      >
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-3xl font-bold font-playfair tracking-tight">{title}</h2>
          <button onClick={onClose} className="rounded-2xl bg-muted p-3 text-muted-foreground transition-colors hover:bg-muted/80">
            <X size={20} />
          </button>
        </div>
        {children}
      </motion.div>
    </div>
  );
}

function X({ size }: { size: number }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2.5" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
    >
      <path d="M18 6 6 18" /><path d="m6 6 12 12" />
    </svg>
  );
}

function EmptyState({ icon, title, description }: any) {
  return (
    <div className="col-span-full rounded-[3rem] border-2 border-dashed border-border/40 p-16 text-center bg-card/30 backdrop-blur-md flex flex-col items-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 text-primary mb-6 shadow-inner">
        {icon}
      </div>
      <h3 className="text-2xl font-bold text-foreground font-playfair">{title}</h3>
      <p className="text-sm text-muted-foreground mt-2 max-w-xs mx-auto">{description}</p>
    </div>
  );
}
