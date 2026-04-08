import { Warehouse } from "lucide-react";

export function Logo() {
  return (
    <div className="flex items-center gap-3 group cursor-pointer transition-all duration-300">
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-primary shadow-soft group-hover:scale-105 transition-transform duration-300">
        <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent rounded-xl" />
        <Warehouse size={20} className="text-white relative z-10" strokeWidth={2.5} />
      </div>
      <div className="flex flex-col">
        <span className="text-lg font-bold tracking-tight text-foreground leading-none">
          VenueMate<span className="text-primary italic">.</span>
        </span>
        <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground mt-1">
          Admin Console
        </span>
      </div>
    </div>
  );
}
