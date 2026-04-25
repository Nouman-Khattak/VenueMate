"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Edit2,
  Image as ImageIcon,
  Layers3,
  ListChecks,
  Plus,
  Settings2,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  UploadCloud,
  X
} from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { deleteDecorPackageAction, saveDecorPackageAction } from "@/app/actions/decor-actions";
import { SubmitButton } from "@/components/shared/submit-button";
import { cn } from "@/lib/utils/cn";
import type { DecorCustomizationOptionType, DecorPackage, Venue } from "@/types";

interface DecorManagementViewProps {
  venues: Venue[];
  selectedVenueId: string;
  decorPackages: DecorPackage[];
}

type DraftItem = {
  clientKey: string;
  id?: string;
  name: string;
  category: string;
  description: string;
  imageUrl: string;
  imagePreviewUrl?: string;
  imageFileName?: string;
  includedNote: string;
  isActive: boolean;
};

type DraftAddon = {
  clientKey: string;
  id?: string;
  name: string;
  category: string;
  description: string;
  extraPrice: number;
  imageUrl: string;
  imagePreviewUrl?: string;
  imageFileName?: string;
  isActive: boolean;
};

type DraftCustomizationValue = {
  id?: string;
  valueLabel: string;
  priceDelta: number;
  isActive: boolean;
};

type DraftCustomizationOption = {
  id?: string;
  optionName: string;
  optionType: DecorCustomizationOptionType;
  isRequired: boolean;
  values: DraftCustomizationValue[];
};

const tabs = [
  { id: "basic", label: "Basic Info", icon: Sparkles },
  { id: "items", label: "Included Items", icon: ListChecks },
  { id: "addons", label: "Add-ons", icon: Layers3 },
  { id: "customization", label: "Customization", icon: SlidersHorizontal },
  { id: "preview", label: "Preview", icon: CheckCircle2 }
] as const;

const itemCategories = ["Stage Decor", "Floral Decor", "Entrance Decor", "Lighting Decor", "Seating/Table Decor", "Backdrop/Photo Booth"];
const addonCategories = ["Floral", "Lighting", "Signage", "Seating", "Photo Booth", "Stage Upgrade"];
const themeTypes = ["Mehndi", "Barat", "Walima", "Birthday", "Corporate", "Engagement", "Nikah", "Custom"];

function createDraftKey(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function DecorManagementView({ venues, selectedVenueId, decorPackages }: DecorManagementViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState<DecorPackage | null>(null);

  const activeCount = decorPackages.filter((pkg) => pkg.status !== "inactive").length;
  const addonCount = decorPackages.reduce((sum, pkg) => sum + pkg.addons.length, 0);
  const customizationCount = decorPackages.reduce((sum, pkg) => sum + pkg.customizationOptions.length, 0);

  const handleVenueChange = (venueId: string) => {
    const params = new URLSearchParams(searchParams);
    params.set("venueId", venueId);
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this decor package and its package configuration?")) {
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
      <div className="grid gap-4 md:grid-cols-3">
        <Metric label="Active Packages" value={activeCount} />
        <Metric label="Available Add-ons" value={addonCount} />
        <Metric label="Customization Rules" value={customizationCount} />
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-xs transition-all duration-300 focus-within:scale-[1.02]">
          <select
            value={selectedVenueId}
            onChange={(event) => handleVenueChange(event.target.value)}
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
            description="Create themed packages with included decor sections, optional add-ons, and controlled customer customizations."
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
            key={editingPackage?.id || "new"}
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

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-[2rem] border border-border/40 bg-card p-5 shadow-elegant lg:glass-card">
      <p className="text-[10px] font-black uppercase tracking-[0.22em] text-muted-foreground">{label}</p>
      <p className="mt-2 font-bodoni text-3xl font-bold text-foreground">{value}</p>
    </div>
  );
}

function DecorCard({ pkg, onEdit, onDelete }: { pkg: DecorPackage; onEdit: () => void; onDelete: () => void }) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="group overflow-hidden rounded-[2.5rem] border border-border/50 bg-card shadow-elegant transition-all duration-300 lg:glass-card"
    >
      <div className="relative h-48 bg-muted/20">
        {pkg.coverImageUrl || pkg.imageUrl ? (
          <img src={pkg.coverImageUrl || pkg.imageUrl} alt={pkg.name} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-primary/30">
            <Sparkles size={44} />
          </div>
        )}
        <div className="absolute right-4 top-4 flex gap-2">
          <IconButton label="Edit package" onClick={onEdit}>
            <Edit2 size={16} />
          </IconButton>
          <IconButton label="Delete package" onClick={onDelete} destructive>
            <Trash2 size={16} />
          </IconButton>
        </div>
        <div className="absolute bottom-4 left-6 flex flex-wrap gap-2">
          <span className="rounded-full bg-primary px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-lg">
            {pkg.themeType || "Decor"}
          </span>
          <span className={cn("rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider shadow-lg", pkg.status === "active" ? "bg-emerald-500 text-white" : "bg-slate-500 text-white")}>
            {pkg.status}
          </span>
        </div>
      </div>

      <div className="space-y-4 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h4 className="font-playfair text-xl font-bold tracking-tight text-foreground">{pkg.name}</h4>
            <p className="mt-2 text-xs font-medium leading-relaxed text-muted-foreground">
              {pkg.shortDescription || pkg.description || "No package summary provided."}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Base</p>
            <p className="mt-1 text-2xl font-black text-primary">{Math.round(pkg.basePrice || pkg.price)}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 border-t border-border/30 pt-4 text-center">
          <MiniCount label="Items" value={pkg.items.length} />
          <MiniCount label="Add-ons" value={pkg.addons.length} />
          <MiniCount label="Options" value={pkg.customizationOptions.length} />
        </div>
      </div>
    </motion.div>
  );
}

function DecorModal({
  editingPackage,
  onClose,
  onSaved,
  venueId
}: {
  editingPackage: DecorPackage | null;
  onClose: () => void;
  onSaved: () => void;
  venueId: string;
}) {
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]["id"]>("basic");
  const [imagePreview, setImagePreview] = useState<string | null>(editingPackage?.coverImageUrl || editingPackage?.imageUrl || null);
  const [coverFileName, setCoverFileName] = useState("");
  const [galleryUrls, setGalleryUrls] = useState<string[]>(editingPackage?.galleryImages || []);
  const [galleryPreviews, setGalleryPreviews] = useState<{ key: string; name: string; url: string }[]>([]);
  const [items, setItems] = useState<DraftItem[]>(() =>
    editingPackage?.items.map((link, index) => ({
      clientKey: link.item.id || `item-${index}`,
      id: link.item.id,
      name: link.item.name,
      category: link.item.category,
      description: link.item.description || "",
      imageUrl: link.item.imageUrl || "",
      includedNote: link.includedNote || "",
      isActive: link.item.isActive
    })) || []
  );
  const [addons, setAddons] = useState<DraftAddon[]>(() =>
    editingPackage?.addons.map((link, index) => ({
      clientKey: link.addon.id || `addon-${index}`,
      id: link.addon.id,
      name: link.addon.name,
      category: link.addon.category,
      description: link.addon.description || "",
      extraPrice: link.addon.extraPrice,
      imageUrl: link.addon.imageUrl || "",
      isActive: link.addon.isActive
    })) || []
  );
  const [options, setOptions] = useState<DraftCustomizationOption[]>(() =>
    editingPackage?.customizationOptions.map((option) => ({
      id: option.id,
      optionName: option.optionName,
      optionType: option.optionType,
      isRequired: option.isRequired,
      values: option.values.map((value) => ({
        id: value.id,
        valueLabel: value.valueLabel,
        priceDelta: value.priceDelta,
        isActive: value.isActive
      }))
    })) || []
  );

  const summary = useMemo(() => {
    const activeAddons = addons.filter((addon) => addon.isActive);
    return {
      items: items.filter((item) => item.name.trim()).length,
      addons: activeAddons.length,
      addonUpsell: activeAddons.reduce((sum, addon) => sum + Number(addon.extraPrice || 0), 0),
      options: options.filter((option) => option.optionName.trim()).length
    };
  }, [addons, items, options]);

  async function handleSubmit(formData: FormData) {
    formData.set("items", JSON.stringify(items));
    formData.set("addons", JSON.stringify(addons));
    formData.set("customizationOptions", JSON.stringify(options));

    const result = await saveDecorPackageAction(formData);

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
    setCoverFileName(file.name);
  };

  const handleGalleryChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setGalleryPreviews(files.map((file) => ({
      key: createDraftKey("gallery"),
      name: file.name,
      url: URL.createObjectURL(file)
    })));
  };

  const handleItemImageChange = (index: number, file: File) => {
    const previewUrl = URL.createObjectURL(file);
    setItems(items.map((item, rowIndex) => rowIndex === index ? {
      ...item,
      imagePreviewUrl: previewUrl,
      imageFileName: file.name
    } : item));
  };

  const handleAddonImageChange = (index: number, file: File) => {
    const previewUrl = URL.createObjectURL(file);
    setAddons(addons.map((addon, rowIndex) => rowIndex === index ? {
      ...addon,
      imagePreviewUrl: previewUrl,
      imageFileName: file.name
    } : addon));
  };

  return (
    <ModalLayout title={editingPackage ? "Edit Decor Package" : "Add Decor Package"} onClose={onClose}>
      <form action={handleSubmit} className="space-y-6">
        <input type="hidden" name="venueId" value={venueId} />
        {editingPackage && <input type="hidden" name="id" value={editingPackage.id} />}
        <input type="hidden" name="items" />
        <input type="hidden" name="addons" />
        <input type="hidden" name="customizationOptions" />
        <input type="hidden" name="galleryImages" value={galleryUrls.join("\n")} />

        <div className="flex gap-2 overflow-x-auto rounded-2xl bg-muted/20 p-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex min-w-fit items-center gap-2 rounded-xl px-4 py-2 text-[10px] font-black uppercase tracking-widest transition-all",
                  activeTab === tab.id ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:bg-background"
                )}
              >
                <Icon size={14} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeTab === "basic" && (
          <div className="space-y-5">
            <div className="flex gap-5">
              <SingleImagePicker
                inputName="decorImage"
                label="Cover Image"
                fileName={coverFileName}
                previewUrl={imagePreview}
                onChange={handleImageChange}
              />

              <div className="grid flex-1 gap-4 md:grid-cols-2">
                <Field label="Package Name">
                  <input name="name" defaultValue={editingPackage?.name} placeholder="Royal Mehndi Stage" className={inputClass} required />
                </Field>
                <Field label="Base Price">
                  <input name="basePrice" type="number" min={0} defaultValue={editingPackage?.basePrice || editingPackage?.price} placeholder="75000" className={inputClass} required />
                </Field>
                <Field label="Theme Type">
                  <select name="themeType" defaultValue={editingPackage?.themeType || ""} className={inputClass}>
                    <option value="">Select theme</option>
                    {themeTypes.map((theme) => (
                      <option key={theme} value={theme.toLowerCase()}>{theme}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Suitable Event">
                  <input name="suitableEventType" defaultValue={editingPackage?.suitableEventType || ""} placeholder="Mehndi, Barat, Birthday" className={inputClass} />
                </Field>
                <Field label="Status">
                  <select name="status" defaultValue={editingPackage?.status || "active"} className={inputClass}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </Field>
                <div className="md:col-span-2">
                  <GalleryPicker
                    existingUrls={galleryUrls}
                    previews={galleryPreviews}
                    onChange={handleGalleryChange}
                    onRemoveExisting={(url) => setGalleryUrls(galleryUrls.filter((item) => item !== url))}
                  />
                </div>
              </div>
            </div>

            <Field label="Short Description">
              <input name="shortDescription" defaultValue={editingPackage?.shortDescription || ""} placeholder="A quick customer-facing summary." className={inputClass} />
            </Field>
            <Field label="Full Description">
              <textarea name="description" defaultValue={editingPackage?.description} rows={4} placeholder="Describe the included stage, floral treatment, lighting, entrance, seating, and theme details." className={inputClass} />
            </Field>
          </div>
        )}

        {activeTab === "items" && (
          <RepeatableSection
            emptyText="Add stage, floral, entrance, lighting, seating, or photo booth sections included in this package."
            onAdd={() => setItems([...items, { clientKey: createDraftKey("item"), name: "", category: "Stage Decor", description: "", imageUrl: "", includedNote: "", isActive: true }])}
          >
            {items.map((item, index) => (
              <ConfigRow key={item.clientKey} onRemove={() => setItems(items.filter((_, rowIndex) => rowIndex !== index))}>
                <Field label="Item Name"><input value={item.name} onChange={(event) => updateItem(index, "name", event.target.value, items, setItems)} className={inputClass} placeholder="Fresh floral stage frame" /></Field>
                <Field label="Category"><SelectList value={item.category} options={itemCategories} onChange={(value) => updateItem(index, "category", value, items, setItems)} /></Field>
                <SingleImagePicker
                  inputName={`itemImage-${item.clientKey}`}
                  label="Item Image"
                  fileName={item.imageFileName}
                  previewUrl={item.imagePreviewUrl || item.imageUrl}
                  compact
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) {
                      handleItemImageChange(index, file);
                    }
                  }}
                />
                <Field label="Included Note"><input value={item.includedNote} onChange={(event) => updateItem(index, "includedNote", event.target.value, items, setItems)} className={inputClass} placeholder="Included in base package" /></Field>
                <Field label="Description"><textarea value={item.description} onChange={(event) => updateItem(index, "description", event.target.value, items, setItems)} rows={2} className={inputClass} /></Field>
                <Toggle label="Active" checked={item.isActive} onChange={(checked) => updateItem(index, "isActive", checked, items, setItems)} />
              </ConfigRow>
            ))}
          </RepeatableSection>
        )}

        {activeTab === "addons" && (
          <RepeatableSection
            emptyText="Add optional upgrades customers can select during booking."
            onAdd={() => setAddons([...addons, { clientKey: createDraftKey("addon"), name: "", category: "Floral", description: "", extraPrice: 0, imageUrl: "", isActive: true }])}
          >
            {addons.map((addon, index) => (
              <ConfigRow key={addon.clientKey} onRemove={() => setAddons(addons.filter((_, rowIndex) => rowIndex !== index))}>
                <Field label="Add-on Name"><input value={addon.name} onChange={(event) => updateAddon(index, "name", event.target.value, addons, setAddons)} className={inputClass} placeholder="Premium stage lighting" /></Field>
                <Field label="Category"><SelectList value={addon.category} options={addonCategories} onChange={(value) => updateAddon(index, "category", value, addons, setAddons)} /></Field>
                <Field label="Extra Price"><input type="number" min={0} value={addon.extraPrice} onChange={(event) => updateAddon(index, "extraPrice", Number(event.target.value), addons, setAddons)} className={inputClass} /></Field>
                <SingleImagePicker
                  inputName={`addonImage-${addon.clientKey}`}
                  label="Add-on Image"
                  fileName={addon.imageFileName}
                  previewUrl={addon.imagePreviewUrl || addon.imageUrl}
                  compact
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) {
                      handleAddonImageChange(index, file);
                    }
                  }}
                />
                <Field label="Description"><textarea value={addon.description} onChange={(event) => updateAddon(index, "description", event.target.value, addons, setAddons)} rows={2} className={inputClass} /></Field>
                <Toggle label="Active" checked={addon.isActive} onChange={(checked) => updateAddon(index, "isActive", checked, addons, setAddons)} />
              </ConfigRow>
            ))}
          </RepeatableSection>
        )}

        {activeTab === "customization" && (
          <RepeatableSection
            emptyText="Define controlled choices such as flower color, lighting tone, stage style, welcome board text, or seating style."
            onAdd={() => setOptions([...options, { optionName: "", optionType: "select", isRequired: false, values: [{ valueLabel: "", priceDelta: 0, isActive: true }] }])}
          >
            {options.map((option, index) => (
              <ConfigRow key={index} onRemove={() => setOptions(options.filter((_, rowIndex) => rowIndex !== index))}>
                <Field label="Option Name"><input value={option.optionName} onChange={(event) => updateOption(index, "optionName", event.target.value, options, setOptions)} className={inputClass} placeholder="Flower color" /></Field>
                <Field label="Type">
                  <select value={option.optionType} onChange={(event) => updateOption(index, "optionType", event.target.value as DecorCustomizationOptionType, options, setOptions)} className={inputClass}>
                    <option value="select">Select</option>
                    <option value="radio">Radio</option>
                    <option value="text">Text</option>
                  </select>
                </Field>
                <Toggle label="Required" checked={option.isRequired} onChange={(checked) => updateOption(index, "isRequired", checked, options, setOptions)} />
                {option.optionType !== "text" && (
                  <div className="md:col-span-2">
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Allowed Values</p>
                      <button type="button" onClick={() => addOptionValue(index, options, setOptions)} className="text-[10px] font-black uppercase tracking-widest text-primary">Add Value</button>
                    </div>
                    <div className="space-y-2">
                      {option.values.map((value, valueIndex) => (
                        <div key={valueIndex} className="grid gap-2 rounded-2xl bg-muted/20 p-3 md:grid-cols-[1fr_140px_40px]">
                          <input value={value.valueLabel} onChange={(event) => updateOptionValue(index, valueIndex, "valueLabel", event.target.value, options, setOptions)} className={inputClass} placeholder="White and gold" />
                          <input type="number" value={value.priceDelta} onChange={(event) => updateOptionValue(index, valueIndex, "priceDelta", Number(event.target.value), options, setOptions)} className={inputClass} placeholder="0" />
                          <button type="button" onClick={() => removeOptionValue(index, valueIndex, options, setOptions)} className="flex h-10 items-center justify-center rounded-xl bg-destructive/10 text-destructive"><X size={14} /></button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </ConfigRow>
            ))}
          </RepeatableSection>
        )}

        {activeTab === "preview" && (
          <div className="grid gap-4 md:grid-cols-4">
            <PreviewStat label="Included Sections" value={summary.items} />
            <PreviewStat label="Optional Add-ons" value={summary.addons} />
            <PreviewStat label="Upsell Potential" value={summary.addonUpsell.toLocaleString()} />
            <PreviewStat label="Custom Options" value={summary.options} />
          </div>
        )}

        <SubmitButton className="mt-2 rounded-2xl bg-primary py-4 font-bold text-white shadow-lg shadow-primary/20">
          {editingPackage ? "Update Decor Package" : "Save Decor Package"}
        </SubmitButton>
      </form>
    </ModalLayout>
  );
}

const inputClass = "w-full rounded-2xl border border-border/50 bg-muted/20 px-4 py-3 text-sm font-semibold outline-none transition-all focus:bg-background focus:ring-2 focus:ring-primary/20";

function Field({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <label className="space-y-1">
      <span className="ml-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70">{label}</span>
      {children}
    </label>
  );
}

function SingleImagePicker({
  compact,
  fileName,
  inputName,
  label,
  onChange,
  previewUrl
}: {
  compact?: boolean;
  fileName?: string;
  inputName: string;
  label: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  previewUrl?: string | null;
}) {
  return (
    <label className={cn("group block space-y-1", compact && "min-h-full")}>
      <span className="ml-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70">{label}</span>
      <div className={cn(
        "relative flex cursor-pointer overflow-hidden rounded-3xl border-2 border-dashed border-border/50 bg-muted/20 transition-all hover:border-primary/40 hover:bg-muted/30",
        compact ? "min-h-[120px] items-center gap-4 p-3" : "h-36 w-36 items-center justify-center"
      )}>
        {previewUrl ? (
          <>
            <img src={previewUrl} alt={label} className={cn("object-cover", compact ? "h-24 w-24 rounded-2xl" : "h-full w-full")} />
            <div className={cn(
              "absolute inset-0 flex items-center justify-center bg-black/45 text-white opacity-0 transition-opacity group-hover:opacity-100",
              compact && "static flex-1 bg-transparent text-foreground opacity-100"
            )}>
              <div className="flex items-center gap-2 rounded-2xl bg-white/15 px-3 py-2 text-[10px] font-black uppercase tracking-widest backdrop-blur-md">
                <UploadCloud size={14} />
                Replace
              </div>
            </div>
          </>
        ) : (
          <div className={cn("flex flex-col items-center justify-center text-center text-muted-foreground/60", compact && "w-full py-6")}>
            <ImageIcon size={24} className="mb-2" />
            <span className="text-[10px] font-black uppercase tracking-widest">Select Image</span>
          </div>
        )}
        <input type="file" name={inputName} accept="image/*" onChange={onChange} className="absolute inset-0 cursor-pointer opacity-0" />
      </div>
      {fileName && <p className="line-clamp-1 px-1 text-[10px] font-semibold text-primary">{fileName}</p>}
    </label>
  );
}

function GalleryPicker({
  existingUrls,
  onChange,
  onRemoveExisting,
  previews
}: {
  existingUrls: string[];
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveExisting: (url: string) => void;
  previews: { key: string; name: string; url: string }[];
}) {
  return (
    <div className="space-y-2">
      <span className="ml-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70">Gallery Images</span>
      <div className="grid gap-3 rounded-3xl border border-border/50 bg-muted/10 p-3 md:grid-cols-[160px_1fr]">
        <label className="flex min-h-[124px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border/50 bg-background/60 text-center text-muted-foreground/60 transition-all hover:border-primary/40 hover:text-primary">
          <UploadCloud size={22} className="mb-2" />
          <span className="text-[10px] font-black uppercase tracking-widest">Select Images</span>
          <input type="file" name="galleryImageFiles" accept="image/*" multiple onChange={onChange} className="sr-only" />
        </label>

        <div className="grid min-h-[124px] grid-cols-3 gap-2 md:grid-cols-4">
          {existingUrls.map((url) => (
            <div key={url} className="group relative overflow-hidden rounded-2xl bg-muted">
              <img src={url} alt="Gallery image" className="h-24 w-full object-cover" />
              <button
                type="button"
                onClick={() => onRemoveExisting(url)}
                aria-label="Remove gallery image"
                className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-xl bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100"
              >
                <X size={14} />
              </button>
            </div>
          ))}
          {previews.map((preview) => (
            <div key={preview.key} className="overflow-hidden rounded-2xl bg-muted">
              <img src={preview.url} alt={preview.name} className="h-24 w-full object-cover" />
            </div>
          ))}
          {existingUrls.length === 0 && previews.length === 0 && (
            <div className="col-span-full flex h-24 items-center justify-center rounded-2xl bg-background/50 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40">
              No gallery images
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SelectList({ onChange, options, value }: { onChange: (value: string) => void; options: string[]; value: string }) {
  return (
    <select value={value} onChange={(event) => onChange(event.target.value)} className={inputClass}>
      {options.map((option) => (
        <option key={option} value={option}>{option}</option>
      ))}
    </select>
  );
}

function Toggle({ checked, label, onChange }: { checked: boolean; label: string; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex items-center gap-3 self-end rounded-2xl bg-muted/20 px-4 py-3 text-xs font-bold text-foreground">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="h-4 w-4 accent-primary" />
      {label}
    </label>
  );
}

function RepeatableSection({ children, emptyText, onAdd }: { children: React.ReactNode; emptyText: string; onAdd: () => void }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-2xl border border-border/40 bg-muted/10 p-4">
        <p className="max-w-lg text-xs font-medium leading-relaxed text-muted-foreground">{emptyText}</p>
        <button type="button" onClick={onAdd} className="flex items-center gap-2 rounded-2xl bg-secondary px-4 py-2 text-xs font-bold text-white">
          <Plus size={14} /> Add
        </button>
      </div>
      <div className="max-h-[48vh] space-y-4 overflow-y-auto pr-2">{children}</div>
    </div>
  );
}

function ConfigRow({ children, onRemove }: { children: React.ReactNode; onRemove: () => void }) {
  return (
    <div className="relative grid gap-4 rounded-[2rem] border border-border/40 bg-card p-5 md:grid-cols-2">
      <button type="button" onClick={onRemove} className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
        <Trash2 size={14} />
      </button>
      {children}
    </div>
  );
}

function PreviewStat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-3xl border border-border/40 bg-muted/20 p-5">
      <p className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-black text-primary">{value}</p>
    </div>
  );
}

function MiniCount({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="text-lg font-black text-foreground">{value}</p>
      <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">{label}</p>
    </div>
  );
}

function IconButton({ children, destructive, label, onClick }: { children: React.ReactNode; destructive?: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        "flex h-10 w-10 items-center justify-center rounded-2xl border border-white/20 bg-white/40 text-foreground shadow-sm backdrop-blur-md transition-all hover:bg-white/60",
        destructive && "bg-destructive/80 text-white hover:bg-destructive"
      )}
    >
      {children}
    </button>
  );
}

function ModalLayout({ children, onClose, title }: { children: React.ReactNode; onClose: () => void; title: string }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-md" />
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-[3rem] border border-white/20 bg-card p-8 shadow-2xl lg:glass-panel"
      >
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-playfair text-3xl font-bold tracking-tight">{title}</h2>
          <button type="button" onClick={onClose} className="rounded-2xl bg-muted p-3 text-muted-foreground transition-colors hover:bg-muted/80">
            <X size={20} />
          </button>
        </div>
        {children}
      </motion.div>
    </div>
  );
}

function EmptyState({ description, icon, title }: { description: string; icon: React.ReactNode; title: string }) {
  return (
    <div className="col-span-full flex flex-col items-center rounded-[3rem] border-2 border-dashed border-border/40 bg-card/30 p-16 text-center backdrop-blur-md">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 text-primary shadow-inner">{icon}</div>
      <h3 className="font-playfair text-2xl font-bold text-foreground">{title}</h3>
      <p className="mx-auto mt-2 max-w-xs text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

function updateItem<K extends keyof DraftItem>(index: number, key: K, value: DraftItem[K], items: DraftItem[], setItems: (items: DraftItem[]) => void) {
  setItems(items.map((item, rowIndex) => (rowIndex === index ? { ...item, [key]: value } : item)));
}

function updateAddon<K extends keyof DraftAddon>(index: number, key: K, value: DraftAddon[K], addons: DraftAddon[], setAddons: (addons: DraftAddon[]) => void) {
  setAddons(addons.map((addon, rowIndex) => (rowIndex === index ? { ...addon, [key]: value } : addon)));
}

function updateOption<K extends keyof DraftCustomizationOption>(
  index: number,
  key: K,
  value: DraftCustomizationOption[K],
  options: DraftCustomizationOption[],
  setOptions: (options: DraftCustomizationOption[]) => void
) {
  setOptions(options.map((option, rowIndex) => (rowIndex === index ? { ...option, [key]: value } : option)));
}

function addOptionValue(index: number, options: DraftCustomizationOption[], setOptions: (options: DraftCustomizationOption[]) => void) {
  setOptions(options.map((option, rowIndex) => rowIndex === index ? { ...option, values: [...option.values, { valueLabel: "", priceDelta: 0, isActive: true }] } : option));
}

function updateOptionValue<K extends keyof DraftCustomizationValue>(
  optionIndex: number,
  valueIndex: number,
  key: K,
  value: DraftCustomizationValue[K],
  options: DraftCustomizationOption[],
  setOptions: (options: DraftCustomizationOption[]) => void
) {
  setOptions(options.map((option, rowIndex) => {
    if (rowIndex !== optionIndex) {
      return option;
    }

    return {
      ...option,
      values: option.values.map((optionValue, optionValueIndex) => (
        optionValueIndex === valueIndex ? { ...optionValue, [key]: value } : optionValue
      ))
    };
  }));
}

function removeOptionValue(optionIndex: number, valueIndex: number, options: DraftCustomizationOption[], setOptions: (options: DraftCustomizationOption[]) => void) {
  setOptions(options.map((option, rowIndex) => rowIndex === optionIndex ? { ...option, values: option.values.filter((_, rowValueIndex) => rowValueIndex !== valueIndex) } : option));
}
