import { Warehouse } from "lucide-react";

export function Logo() {
  return (
    <div className="flex items-center gap-3 group cursor-pointer transition-all duration-300">
      <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-secondary shadow-lg shadow-secondary/20 group-hover:scale-105 transition-transform duration-500">
        <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent rounded-2xl" />
        <Warehouse size={22} className="text-primary relative z-10" strokeWidth={2} />
      </div>
      <div className="flex flex-col">
        <span className="text-xl font-bold tracking-tight text-foreground leading-none font-bodoni italic">
          VenueMate<span className="text-secondary not-italic">.</span>
        </span>
        <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-muted-foreground/40 mt-1 transition-colors group-hover:text-secondary/50">
          Elite Concierge
        </span>
      </div>
    </div>
  );
}
