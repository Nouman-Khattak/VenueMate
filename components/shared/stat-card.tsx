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
      whileHover={{ y: -4, scale: 1.02 }}
      className="group relative overflow-hidden rounded-3xl border border-border/50 bg-card p-6 shadow-elegant transition-shadow hover:shadow-xl lg:glass-card"
    >
      <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-secondary/5 transition-transform duration-500 group-hover:scale-150" />
      
      <div className="relative z-10 flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60 transition-colors group-hover:text-primary">
          {label}
        </span>
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-secondary/10 text-secondary transition-all duration-300 group-hover:bg-primary group-hover:text-white group-hover:rotate-12 shadow-sm">
          <Icon size={20} strokeWidth={2.5} />
        </div>
      </div>
      
      <div className="relative z-10 mt-6 space-y-1">
        <h4 className="font-playfair text-3xl font-bold tracking-tight text-foreground">
          {value}
        </h4>
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
          {hint}
        </p>
      </div>
    </motion.article>
  );
}
