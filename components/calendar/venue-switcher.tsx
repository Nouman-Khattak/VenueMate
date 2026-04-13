"use client";

import { Venue } from "@/types";
import { cn } from "@/lib/utils/cn";
import { Building2, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

interface VenueSwitcherProps {
  venues: Venue[];
  selectedVenueId: string | null;
  onSelect: (venueId: string) => void;
}

export function VenueSwitcher({ venues, selectedVenueId, onSelect }: VenueSwitcherProps) {
  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="px-4 py-2">
        <p className="text-[9px] font-bold uppercase tracking-[0.35em]" style={{ color: "#10b981" }}>
          Select Venue
        </p>
        <h3 className="text-sm font-bold text-gray-900 dark:text-white">
          Venues
        </h3>
      </div>

      {/* Venue List */}
      <div className="space-y-2 px-4 max-h-48 overflow-y-auto">
        {venues.length === 0 ? (
          <div className="text-center py-4">
            <p className="text-xs text-gray-500 dark:text-gray-400">No venues available</p>
          </div>
        ) : (
          venues.map((venue) => {
            const isActive = selectedVenueId === venue.id;

            return (
              <button
                key={venue.id}
                onClick={() => onSelect(venue.id)}
                className={cn(
                  "w-full group relative flex items-center gap-3 p-3 rounded-lg transition-all duration-300 text-left border",
                  isActive
                    ? "bg-emerald-500/20 border-emerald-500/50 shadow-md"
                    : "bg-gray-50 border-gray-200 hover:border-emerald-300 hover:bg-emerald-50/50 dark:bg-gray-700 dark:border-gray-600 dark:hover:bg-emerald-900/30"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="active-venue"
                    className="absolute inset-0 rounded-lg bg-gradient-to-r from-emerald-500/10 to-transparent"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}

                <div className={cn(
                  "h-8 w-8 rounded-md flex items-center justify-center transition-all duration-300 shrink-0 relative z-10",
                  isActive ? "bg-emerald-500 text-white" : "bg-gray-200 text-gray-500 group-hover:bg-emerald-200 group-hover:text-emerald-700 dark:bg-gray-600 dark:text-gray-400"
                )}>
                  <Building2 size={16} />
                </div>

                <div className="flex-1 min-w-0 relative z-10">
                  <p className={cn(
                    "font-semibold truncate text-sm",
                    isActive ? "text-emerald-700 dark:text-emerald-300" : "text-gray-700 group-hover:text-emerald-700 dark:text-gray-300 dark:group-hover:text-emerald-300"
                  )}>
                    {venue.name}
                  </p>
                  <p className={cn(
                    "text-[10px] uppercase tracking-wide mt-0.5",
                    isActive ? "text-emerald-600 dark:text-emerald-400" : "text-gray-500 dark:text-gray-400"
                  )}>
                    {venue.city}
                  </p>
                </div>

                <ChevronRight
                  size={14}
                  className={cn(
                    "transition-all duration-300 relative z-10",
                    isActive ? "text-emerald-500" : "text-gray-300 opacity-0 group-hover:opacity-100 group-hover:text-emerald-500"
                  )}
                />
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
