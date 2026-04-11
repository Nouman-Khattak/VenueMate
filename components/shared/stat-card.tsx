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
      className="group relative overflow-hidden rounded-[2.5rem] border border-border/30 bg-card p-8 shadow-sm transition-all duration-500 hover:shadow-2xl hover:border-emerald-500/30 lg:glass-panel ring-1 ring-white/10"
    >
      <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-emerald-500/5 blur-[80px] transition-all duration-1000 group-hover:scale-150 group-hover:bg-emerald-500/10" />
      
      <div className="relative z-10 flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground/60 transition-colors group-hover:text-emerald-500 duration-500">
          {label}
        </span>
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500 transition-all duration-700 group-hover:bg-emerald-500 group-hover:text-black group-hover:rotate-[15deg] shadow-[0_0_20px_rgba(16,185,129,0.1)] group-hover:shadow-emerald-500/20">
          <Icon size={22} strokeWidth={2.5} />
        </div>
      </div>
      
      <div className="relative z-10 mt-8 space-y-2">
        <h4 className="font-bodoni text-5xl font-bold tracking-tight text-foreground transition-all duration-500 group-hover:translate-x-1 group-hover:text-emerald-500">
          {value}
        </h4>
        <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-muted-foreground/40 group-hover:text-muted-foreground transition-colors duration-500">
          {hint}
        </p>
      </div>
    </motion.article>
  );
}
