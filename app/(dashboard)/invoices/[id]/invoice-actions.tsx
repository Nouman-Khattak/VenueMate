"use client";

import { Printer } from "lucide-react";

export function InvoiceActions() {
  return (
    <div className="fixed bottom-10 left-1/2 -translate-x-1/2 no-print z-50">
       <div className="flex items-center gap-4 rounded-full bg-emerald-950/90 px-8 py-4 text-white shadow-2xl backdrop-blur-xl border border-white/10 ring-1 ring-emerald-500/20">
          <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">Ready for share?</p>
          <div className="h-4 w-[1px] bg-white/20" />
          <button 
            onClick={() => window.print()} 
            className="flex items-center gap-2 text-sm font-bold transition-all hover:text-emerald-400"
          >
            <Printer size={18} />
            Generate PDF
          </button>
       </div>
    </div>
  );
}
