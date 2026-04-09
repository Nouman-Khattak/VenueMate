"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BellDot, LogOut, Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

import { navigation } from "@/lib/constants/navigation";
import type { AdminUser } from "@/types";

import { Logo } from "@/components/shared/logo";
import { LogoutButton } from "@/components/layout/logout-button";
import { ThemeToggle } from "@/components/shared/theme-toggle";

interface AppShellProps {
  user: AdminUser;
  children: React.ReactNode;
}

export function AppShell({ user, children }: AppShellProps) {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Close mobile menu when pathname changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  return (
    <div className="min-h-screen bg-background font-sans selection:bg-primary/10">
      {/* Mobile Header */}
      <header className="sticky top-4 z-50 mx-4 flex items-center justify-between rounded-3xl border border-white/20 bg-card/60 px-6 py-4 backdrop-blur-xl shadow-elegant lg:hidden">
        <Logo />
        <button 
          onClick={() => setIsMobileMenuOpen(true)}
          className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-all active:scale-95"
        >
          <Menu size={20} />
        </button>
      </header>

      <div className="mx-auto flex min-h-screen max-w-[1600px] flex-col lg:flex-row">
        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsMobileMenuOpen(false)}
                className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm lg:hidden"
              />
              <motion.aside
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="fixed inset-y-4 left-4 z-[70] w-[280px] shadow-2xl lg:hidden"
              >
                <div className="h-full flex flex-col rounded-[2.5rem] border border-white/20 bg-card/90 p-6 backdrop-blur-2xl overflow-hidden shadow-2xl">
                  <div className="flex items-center justify-between">
                    <Logo />
                    <button 
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex h-8 w-8 items-center justify-center rounded-xl bg-muted text-muted-foreground"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <SidebarContent user={user} pathname={pathname} />
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Desktop Sidebar */}
        <aside className="hidden sticky top-0 z-40 h-screen w-[300px] flex-shrink-0 lg:block">
          <div className="h-full p-4 lg:p-6">
            <motion.div 
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="flex h-full flex-col rounded-[2.5rem] border border-border/50 bg-card p-6 shadow-elegant lg:glass-panel overflow-hidden"
            >
              <Logo />
              <SidebarContent user={user} pathname={pathname} />
            </motion.div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 lg:p-6">
          <div className="flex min-h-full flex-col gap-6">
            <header className="flex flex-col gap-6 rounded-[2.5rem] border border-border/30 bg-card/40 px-10 py-8 shadow-sm lg:glass-panel md:flex-row md:items-center md:justify-between ring-1 ring-white/10">
              <div className="space-y-1">
                <motion.div 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="inline-flex items-center gap-2 rounded-full bg-secondary/10 px-4 py-1.5 border border-secondary/20 shadow-sm"
                >
                  <div className="h-1.5 w-1.5 rounded-full bg-secondary animate-pulse" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-secondary">
                    Elite System Active
                  </span>
                </motion.div>
                <h1 className="mt-4 font-bodoni text-4xl font-bold tracking-tight text-foreground md:text-4xl">
                  Management <span className="text-muted-foreground/40 italic font-medium">Suite</span>
                </h1>
              </div>

              <div className="flex items-center gap-5">
                <ThemeToggle />
                <div className="hidden h-10 w-[1px] bg-border/40 md:block" />
                <div className="flex items-center gap-4 rounded-2xl bg-muted/20 px-5 py-3 border border-border/40 transition-all hover:bg-muted/30">
                  <div className="relative group">
                    <BellDot className="h-5 w-5 text-secondary transition-transform group-hover:rotate-12" />
                    <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-secondary border-2 border-background shadow-[0_0_8px_rgba(202,138,4,0.4)]" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-foreground">Cloud Sync</p>
                    <p className="text-[9px] font-medium tracking-tighter text-muted-foreground/60 uppercase">Operational</p>
                  </div>
                </div>
              </div>
            </header>

            <motion.div
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="flex-1"
            >
              {children}
            </motion.div>
          </div>
        </main>
      </div>
    </div>
  );
}

function SidebarContent({ user, pathname }: { user: AdminUser, pathname: string }) {
  return (
    <div className="flex flex-1 flex-col min-h-0 overflow-hidden">
      {/* User Profile Summary - Compressed */}
      <div className="mt-4 rounded-3xl bg-muted/20 p-4 border border-border/30 transition-all hover:bg-muted/30">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 shrink-0 rounded-full bg-secondary/10 flex items-center justify-center border border-secondary/20 text-secondary font-bodoni font-bold italic text-sm">
            {user.fullName[0]}
          </div>
          <div className="min-w-0">
            <p className="font-bold text-xs text-foreground truncate">{user.fullName}</p>
            <p className="text-[9px] text-muted-foreground/60 truncate font-medium">{user.email}</p>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between">
           <div className="inline-flex items-center gap-1.5 rounded-full bg-secondary/10 px-3 py-1 text-[8px] font-bold uppercase tracking-[0.2em] text-secondary border border-secondary/20">
            <div className="h-1 w-1 rounded-full bg-secondary shadow-[0_0_8px_rgba(202,138,4,0.4)] animate-pulse" />
            {user.role.replace("_", " ")}
          </div>
          <span className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground/30">Verified</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="mt-4 flex-1 space-y-0.5 overflow-y-auto pr-2 -mr-2 min-h-0 no-scrollbar">
        {navigation
          .filter((item) => item.roles.includes(user.role))
          .map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className="group relative flex items-center gap-4 rounded-xl px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.15em] transition-all duration-500"
              >
                {isActive && (
                  <motion.div
                    layoutId="nav-pill"
                    className="absolute inset-0 z-0 rounded-2xl bg-secondary shadow-lg shadow-secondary/20"
                    transition={{ type: "spring", bounce: 0.1, duration: 0.6 }}
                  />
                )}
                <Icon 
                  size={16}
                  className={`relative z-10 transition-all duration-500 ${
                    isActive ? "text-primary scale-110" : "text-muted-foreground/60 group-hover:text-secondary group-hover:scale-110"
                  }`}
                />
                <span className={`relative z-10 transition-all duration-500 ${
                  isActive ? "text-primary" : "text-muted-foreground/60 group-hover:text-secondary"
                }`}>
                  {item.label}
                </span>
              </Link>
            );
          })}
      </nav>

      <div className="mt-auto pt-4">
        <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-border/60 to-transparent mb-4" />
        <LogoutButton />
      </div>
    </div>
  );
}
