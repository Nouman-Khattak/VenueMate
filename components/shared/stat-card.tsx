"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string;
  hint: string;
  icon: LucideIcon;
}

export function StatCard({ label, value, hint, icon: Icon }: StatCardProps) {
  return (
    <motion.article 
      whileHover={{ y: -4, scale: 1.01 }}
      className="group relative overflow-hidden rounded-3xl border border-border/40 bg-card p-6 shadow-sm transition-all duration-300 hover:shadow-xl hover:border-secondary/30 lg:glass-card"
    >
      <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-secondary/5 blur-2xl transition-transform duration-700 group-hover:scale-150 group-hover:bg-secondary/10" />
      
      <div className="relative z-10 flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-muted-foreground/50 transition-colors group-hover:text-secondary group-hover:tracking-[0.3em] duration-500">
          {label}
        </span>
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-secondary/10 text-secondary transition-all duration-500 group-hover:bg-secondary group-hover:text-primary group-hover:rotate-[30deg] shadow-lg shadow-secondary/10">
          <Icon size={20} strokeWidth={2} />
        </div>
      </div>
      
      <div className="relative z-10 mt-6 space-y-1">
        <h4 className="font-bodoni text-4xl font-bold tracking-tight text-foreground transition-all duration-300 group-hover:translate-x-1">
          {value}
        </h4>
        <p className="text-[9px] font-medium uppercase tracking-[0.3em] text-muted-foreground/40 group-hover:text-secondary/60 transition-colors">
          {hint}
        </p>
      </div>
    </motion.article>
  );
}
