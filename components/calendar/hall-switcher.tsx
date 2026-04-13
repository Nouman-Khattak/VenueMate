"use client";

import { Hall, Venue } from "@/types";
import { cn } from "@/lib/utils/cn";
import { LayoutGrid, Building2, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { VenueSwitcher } from "./venue-switcher";

interface HallSwitcherProps {
  venues: Venue[];
  halls: Hall[];
  selectedVenueId: string | null;
  selectedHallId: string | null;
  onVenueSelect: (venueId: string) => void;
  onHallSelect: (hallId: string) => void;
}

export function HallSwitcher({
  venues,
  halls,
  selectedVenueId,
  selectedHallId,
  onVenueSelect,
  onHallSelect,
}: HallSwitcherProps) {
  // Filter halls by selected venue
  const filteredHalls = selectedVenueId
    ? halls.filter((hall) => hall.venueId === selectedVenueId)
    : [];

  const selectedVenue = venues.find((v) => v.id === selectedVenueId);

  return (
    <aside className="w-72 shrink-0 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 bg-emerald-500/20 rounded-xl flex items-center justify-center border border-emerald-500/30">
          <LayoutGrid className="text-emerald-400" size={20} />
        </div>
        <div>
          <h2 className="text-[10px] font-bold uppercase tracking-[0.3em] text-emerald-400 leading-none mb-1">
            INVENTORY
          </h2>
          <p className="text-xl font-serif font-bold text-gray-900 dark:text-white">
            Selection
          </p>
        </div>
      </div>

      {/* Venue Switcher */}
      <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
        <VenueSwitcher
          venues={venues}
          selectedVenueId={selectedVenueId}
          onSelect={onVenueSelect}
        />
      </div>

      {/* Hall Selection */}
      {selectedVenueId ? (
        <div className="space-y-3">
          {/* Venue Info */}
          {selectedVenue && (
            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 dark:bg-emerald-900/20 dark:border-emerald-500/30">
              <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400 mb-1">
                Selected Venue
              </p>
              <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                {selectedVenue.name}
              </p>
              <p className="text-xs text-emerald-600/70 dark:text-emerald-500/60 mt-1">
                {selectedVenue.city}
              </p>
            </div>
          )}

          {/* Hall List */}
          <div className="space-y-2">
            <div className="px-4">
              <p className="text-[9px] font-bold uppercase tracking-[0.35em]" style={{ color: "#10b981" }}>
                Available Halls
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                {filteredHalls.length} hall{filteredHalls.length !== 1 ? "s" : ""} available
              </p>
            </div>

            {filteredHalls.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  No halls available in this venue
                </p>
              </div>
            ) : (
              filteredHalls.map((hall) => {
                const isActive = selectedHallId === hall.id;

                return (
                  <button
                    key={hall.id}
                    onClick={() => onHallSelect(hall.id)}
                    className={cn(
                      "w-full group relative flex items-center gap-3 p-4 rounded-2xl transition-all duration-300 text-left border mx-4",
                      isActive
                        ? "bg-emerald-900 border-emerald-500/40 shadow-lg shadow-emerald-900/20"
                        : "bg-white border-gray-200 hover:border-emerald-300 hover:bg-emerald-50 dark:bg-gray-800 dark:border-gray-700 dark:hover:bg-emerald-900/30"
                    )}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="active-hall"
                        className="absolute inset-0 rounded-2xl bg-gradient-to-r from-emerald-500/10 to-transparent"
                        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                      />
                    )}

                    <div
                      className={cn(
                        "h-10 w-10 rounded-xl flex items-center justify-center transition-all duration-300 shrink-0 relative z-10",
                        isActive
                          ? "bg-emerald-500 text-emerald-950"
                          : "bg-gray-100 text-gray-400 group-hover:bg-emerald-100 group-hover:text-emerald-700 dark:bg-gray-700 dark:text-gray-400"
                      )}
                    >
                      <Building2 size={18} />
                    </div>

                    <div className="flex-1 min-w-0 relative z-10">
                      <p
                        className={cn(
                          "font-bold truncate text-sm",
                          isActive
                            ? "text-white"
                            : "text-gray-800 group-hover:text-emerald-800 dark:text-gray-200 dark:group-hover:text-emerald-300"
                        )}
                      >
                        {hall.name}
                      </p>
                      <p
                        className={cn(
                          "text-[10px] uppercase font-bold tracking-widest mt-0.5",
                          isActive ? "text-emerald-400" : "text-gray-400"
                        )}
                      >
                        Cap: {hall.capacity}
                      </p>
                    </div>

                    <ChevronRight
                      size={16}
                      className={cn(
                        "transition-all duration-300 relative z-10",
                        isActive
                          ? "text-emerald-400"
                          : "text-gray-300 opacity-0 group-hover:opacity-100 group-hover:text-emerald-500"
                      )}
                    />
                  </button>
                );
              })
            )}
          </div>
        </div>
      ) : (
        // Empty state when no venue selected
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 dark:bg-amber-900/20 dark:border-amber-500/20">
          <p className="text-[10px] font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400 mb-1">
            Select a Venue
          </p>
          <p className="text-xs text-amber-600/70 dark:text-amber-500/60 leading-relaxed">
            Choose a venue above to view its halls and manage availability.
          </p>
        </div>
      )}

      {/* Info Box */}
      {selectedHallId && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 dark:bg-emerald-900/20 dark:border-emerald-500/20">
          <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400 mb-1">
            Live Insight
          </p>
          <p className="text-xs text-emerald-600/70 dark:text-emerald-500/60 leading-relaxed">
            Selected hall is ready for occupancy monitoring. View lunch and dinner slots with precise controls.
          </p>
        </div>
      )}
    </aside>
  );
}
