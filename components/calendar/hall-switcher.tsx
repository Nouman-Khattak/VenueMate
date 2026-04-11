"use client";

import { Hall } from "@/types";
import { cn } from "@/lib/utils/cn";
import { LayoutGrid, Building2, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

interface HallSwitcherProps {
  halls: Hall[];
  selectedHallId: string | null;
  onSelect: (hallId: string) => void;
}

export function HallSwitcher({ halls, selectedHallId, onSelect }: HallSwitcherProps) {
  return (
    <aside className="w-72 shrink-0 space-y-6">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 bg-emerald-500/20 rounded-xl flex items-center justify-center border border-emerald-500/30">
          <LayoutGrid className="text-emerald-400" size={20} />
        </div>
        <div>
          <h2 className="text-[10px] font-bold uppercase tracking-[0.3em] text-emerald-400 leading-none mb-1">Inventory</h2>
          <p className="text-xl font-serif font-bold text-gray-900 dark:text-white">Hall Selection</p>
        </div>
      </div>

      <div className="space-y-2">
        {halls.map((hall) => {
          const isActive = selectedHallId === hall.id;

          return (
            <button
              key={hall.id}
              onClick={() => onSelect(hall.id)}
              className={cn(
                "w-full group relative flex items-center gap-3 p-4 rounded-2xl transition-all duration-300 text-left border",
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

              <div className={cn(
                "h-10 w-10 rounded-xl flex items-center justify-center transition-all duration-300 shrink-0 relative z-10",
                isActive ? "bg-emerald-500 text-emerald-950" : "bg-gray-100 text-gray-400 group-hover:bg-emerald-100 group-hover:text-emerald-700 dark:bg-gray-700 dark:text-gray-400"
              )}>
                <Building2 size={18} />
              </div>

              <div className="flex-1 min-w-0 relative z-10">
                <p className={cn(
                  "font-bold truncate text-sm",
                  isActive ? "text-white" : "text-gray-800 group-hover:text-emerald-800 dark:text-gray-200 dark:group-hover:text-emerald-300"
                )}>
                  {hall.name}
                </p>
                <p className={cn(
                  "text-[10px] uppercase font-bold tracking-widest mt-0.5",
                  isActive ? "text-emerald-400" : "text-gray-400"
                )}>
                  Cap: {hall.capacity}
                </p>
              </div>

              <ChevronRight
                size={16}
                className={cn(
                  "transition-all duration-300 relative z-10",
                  isActive ? "text-emerald-400" : "text-gray-300 opacity-0 group-hover:opacity-100 group-hover:text-emerald-500"
                )}
              />
            </button>
          );
        })}
      </div>

      <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 dark:bg-emerald-900/20 dark:border-emerald-500/20">
        <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400 mb-1">Live Insight</p>
        <p className="text-xs text-emerald-600/70 dark:text-emerald-500/60 leading-relaxed">
          Select a hall to view its specific availability cycle and slot distribution.
        </p>
      </div>
    </aside>
  );
}
