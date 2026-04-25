import { Warehouse } from "lucide-react";

interface LogoProps {
  className?: string;
  iconOnly?: boolean;
}

export function Logo({ className, iconOnly = false }: LogoProps) {
  return (
    <div className={`flex items-center gap-3 group cursor-pointer transition-all duration-300 ${className}`}>
      <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-secondary shadow-lg shadow-secondary/20 group-hover:scale-105 transition-transform duration-500 shrink-0">
        <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent rounded-2xl" />
        <Warehouse size={22} className="text-emerald-950 relative z-10" strokeWidth={2} />
      </div>
      {!iconOnly && (
        <div className="flex flex-col">
          <span className="text-xl font-bold tracking-tight text-foreground leading-none font-bodoni italic">
            Plan Karo<span className="text-secondary not-italic">.</span>
          </span>
          <span className="text-[9px] font-bold uppercase tracking-[0.4em] text-muted-foreground/80 mt-1 transition-colors group-hover:text-secondary">
            Elite Concierge
          </span>
        </div>
      )}
    </div>
  );
}
