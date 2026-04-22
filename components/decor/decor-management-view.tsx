"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Edit2,
  Image as ImageIcon,
  Plus,
  Settings2,
  Sparkles,
  Trash2,
} from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import {
  createDecorPackageAction,
  deleteDecorPackageAction,
  updateDecorPackageAction,
} from "@/app/actions/decor-actions";
import { SubmitButton } from "@/components/shared/submit-button";
import { cn } from "@/lib/utils/cn";
import type { DecorPackage, Venue } from "@/types";

interface DecorManagementViewProps {
  venues: Venue[];
  selectedVenueId: string;
  decorPackages: DecorPackage[];
}

export function DecorManagementView({
  venues,
  selectedVenueId,
  decorPackages,
}: DecorManagementViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState<DecorPackage | null>(null);

  const handleVenueChange = (venueId: string) => {
    const params = new URLSearchParams(searchParams);
    params.set("venueId", venueId);
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this decor package?")) {
      return;
    }

    const formData = new FormData();
    formData.append("id", id);
    const result = await deleteDecorPackageAction(formData);

    if (result.success) {
      router.refresh();
      return;
    }

    alert(result.error);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-xs transition-all duration-300 focus-within:scale-[1.02]">
          <select
            value={selectedVenueId}
            onChange={(e) => handleVenueChange(e.target.value)}
            className="w-full appearance-none rounded-2xl border border-primary/20 bg-card px-5 py-3.5 pr-12 text-sm font-semibold text-foreground shadow-elegant outline-none transition-all focus:border-primary focus:ring-4 focus:ring-primary/10 lg:glass-card"
          >
            {venues.map((venue) => (
              <option key={venue.id} value={venue.id}>
                {venue.name}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-primary">
            <Settings2 size={18} />
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingPackage(null);
            setIsModalOpen(true);
          }}
          className="flex items-center justify-center gap-2 rounded-2xl bg-secondary px-6 py-3 text-sm font-bold text-white shadow-lg transition-transform hover:scale-105 active:scale-95"
          disabled={!selectedVenueId}
        >
          <Plus size={18} /> Add Decor Package
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {decorPackages.length === 0 ? (
          <EmptyState
            icon={<Sparkles size={40} />}
            title="No decor packages yet"
            description="Create optional stage, floral, or themed decor packages customers can choose during booking."
          />
        ) : (
          decorPackages.map((pkg) => (
            <DecorCard
              key={pkg.id}
              pkg={pkg}
              onEdit={() => {
                setEditingPackage(pkg);
                setIsModalOpen(true);
              }}
              onDelete={() => handleDelete(pkg.id)}
            />
          ))
        )}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <DecorModal
            editingPackage={editingPackage}
            onClose={() => setIsModalOpen(false)}
            onSaved={() => {
              router.refresh();
              setIsModalOpen(false);
            }}
            venueId={selectedVenueId}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function DecorCard({
  pkg,
  onEdit,
  onDelete,
}: {
  pkg: DecorPackage;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="group overflow-hidden rounded-[2.5rem] border border-border/50 bg-card shadow-elegant transition-all duration-300 lg:glass-card"
    >
      <div className="relative h-48 bg-muted/20">
        {pkg.imageUrl ? (
          <img src={pkg.imageUrl} alt={pkg.name} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-primary/30">
            <Sparkles size={44} />
          </div>
        )}
        <div className="absolute right-4 top-4 flex gap-2">
          <button
            type="button"
            onClick={onEdit}
            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/40 text-foreground backdrop-blur-md border border-white/20 shadow-sm transition-all hover:bg-white/60"
          >
            <Edit2 size={16} />
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-destructive/80 text-white backdrop-blur-md shadow-sm transition-all hover:bg-destructive"
          >
            <Trash2 size={16} />
          </button>
        </div>
        <div className="absolute bottom-4 left-6">
          <span className="rounded-full bg-primary px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-lg">
            Optional Add-on
          </span>
        </div>
      </div>

      <div className="space-y-4 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h4 className="text-xl font-bold tracking-tight text-foreground font-playfair">
              {pkg.name}
            </h4>
            <p className="mt-2 text-xs font-medium text-muted-foreground leading-relaxed">
              {pkg.description || "No package description provided."}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
              Flat Price
            </p>
            <p className="mt-1 text-2xl font-black text-primary">{Math.round(pkg.price)}</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function DecorModal({
  editingPackage,
  onClose,
  onSaved,
  venueId,
}: {
  editingPackage: DecorPackage | null;
  onClose: () => void;
  onSaved: () => void;
  venueId: string;
}) {
  const [imagePreview, setImagePreview] = useState<string | null>(editingPackage?.imageUrl || null);

  async function handleSubmit(formData: FormData) {
    const result = editingPackage
      ? await updateDecorPackageAction(formData)
      : await createDecorPackageAction(formData);

    if (result.success) {
      onSaved();
      return;
    }

    alert(result.error);
  }

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setImagePreview(URL.createObjectURL(file));
  };

  return (
    <ModalLayout title={editingPackage ? "Edit Decor Package" : "Add Decor Package"} onClose={onClose}>
      <form action={handleSubmit} className="space-y-5">
        <input type="hidden" name="venueId" value={venueId} />
        {editingPackage && <input type="hidden" name="id" value={editingPackage.id} />}

        <div className="flex gap-5">
          <div className="relative group flex-shrink-0">
            <div className="flex h-32 w-32 flex-col items-center justify-center overflow-hidden rounded-3xl border-2 border-dashed border-border/40 bg-muted/20 transition-all group-hover:bg-muted/30 group-hover:border-primary/30">
              {imagePreview ? (
                <img src={imagePreview} alt="Preview" className="h-full w-full object-cover" />
              ) : (
                <>
                  <ImageIcon size={24} className="mb-2 text-muted-foreground/50" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40">
                    Upload
                  </span>
                </>
              )}
            </div>
            <input
              type="file"
              name="decorImage"
              accept="image/*"
              onChange={handleImageChange}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
          </div>

          <div className="flex-1 space-y-4">
            <div className="space-y-1">
              <label className="ml-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70">
                Package Name
              </label>
              <input
                name="name"
                defaultValue={editingPackage?.name}
                placeholder="e.g. Floral Stage Elegance"
                className="w-full rounded-2xl border border-border/50 bg-muted/20 px-4 py-3 text-sm font-semibold outline-none transition-all focus:bg-background focus:ring-2 focus:ring-primary/20"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="ml-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70">
                Flat Price
              </label>
              <input
                name="price"
                type="number"
                defaultValue={editingPackage?.price}
                placeholder="75000"
                className="w-full rounded-2xl border border-border/50 bg-muted/20 px-4 py-3 text-sm font-bold outline-none transition-all focus:bg-background focus:ring-2 focus:ring-primary/20"
                required
              />
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <label className="ml-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70">
            Description
          </label>
          <textarea
            name="description"
            defaultValue={editingPackage?.description}
            rows={4}
            placeholder="Describe the included floral styling, stage treatment, lighting, entrance, or theme details."
            className="w-full rounded-2xl border border-border/50 bg-muted/20 px-4 py-3.5 text-sm outline-none transition-all focus:bg-background focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <SubmitButton
          className={cn(
            "mt-2 w-full rounded-2xl py-4 font-bold text-white shadow-lg",
            editingPackage ? "bg-secondary shadow-secondary/20" : "bg-primary shadow-primary/20"
          )}
        >
          {editingPackage ? "Update Decor Package" : "Save Decor Package"}
        </SubmitButton>
      </form>
    </ModalLayout>
  );
}

function ModalLayout({
  children,
  onClose,
  title,
}: {
  children: React.ReactNode;
  onClose: () => void;
  title: string;
}) {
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
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl bg-muted p-3 text-muted-foreground transition-colors hover:bg-muted/80"
          >
            <CloseIcon size={20} />
          </button>
        </div>
        {children}
      </motion.div>
    </div>
  );
}

function CloseIcon({ size }: { size: number }) {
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
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

function EmptyState({
  description,
  icon,
  title,
}: {
  description: string;
  icon: React.ReactNode;
  title: string;
}) {
  return (
    <div className="col-span-full flex flex-col items-center rounded-[3rem] border-2 border-dashed border-border/40 bg-card/30 p-16 text-center backdrop-blur-md">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 text-primary shadow-inner">
        {icon}
      </div>
      <h3 className="font-playfair text-2xl font-bold text-foreground">{title}</h3>
      <p className="mx-auto mt-2 max-w-xs text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
