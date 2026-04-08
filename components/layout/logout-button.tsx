"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function LogoutButton() {
  const router = useRouter();
  const supabase = createClient();

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="group relative flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-muted-foreground transition-all duration-300 hover:bg-destructive/10 hover:text-destructive"
    >
      <LogOut className="relative z-10 h-4 w-4 transition-colors duration-300 group-hover:text-destructive" />
      <span className="relative z-10 transition-colors duration-300 group-hover:text-destructive">
        Logout
      </span>
    </button>
  );
}
