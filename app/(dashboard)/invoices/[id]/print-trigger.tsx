"use client";

import { Printer } from "lucide-react";
import { useEffect } from "react";
import { useSearchParams } from "next/navigation";

export function PrintTrigger() {
  const searchParams = useSearchParams();
  const shouldPrint = searchParams.get("print") === "true";

  useEffect(() => {
    if (shouldPrint) {
      const timer = setTimeout(() => {
        window.print();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [shouldPrint]);

  return (
    <button 
      onClick={() => window.print()}
      className="flex h-10 items-center gap-2 rounded-2xl bg-secondary px-6 text-[10px] font-bold uppercase tracking-widest text-primary transition-all hover:scale-105 active:scale-95 shadow-lg shadow-secondary/10"
    >
      <Printer size={16} />
      Print Document
    </button>
  );
}
