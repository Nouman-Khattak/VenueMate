"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  LockKeyhole, 
  Mail, 
  ShieldCheck, 
  Building2, 
  ChevronRight,
  ArrowRightCircle,
  Loader2
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import { Logo } from "@/components/shared/logo";
import { ADMIN_ROLES } from "@/types";

interface LoginFormProps {
  nextPath: string;
}

const ROLE_MODES = {
  ADMIN: "admin",
  OWNER: "owner"
} as const;

type RoleMode = (typeof ROLE_MODES)[keyof typeof ROLE_MODES];

export function LoginForm({ nextPath }: LoginFormProps) {
  const router = useRouter();
  const supabase = createClient();

  const [mode, setMode] = useState<RoleMode>(ROLE_MODES.ADMIN);
  const [email, setEmail] = useState("admin@venuemate.pk");
  const [password, setPassword] = useState("Password123!");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Update default email when mode changes
  useEffect(() => {
    if (mode === ROLE_MODES.ADMIN) {
      setEmail("admin@venuemate.pk");
    } else {
      setEmail("owner@venuemate.pk");
    }
  }, [mode]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { data: { user }, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) throw authError;
      if (!user) throw new Error("Authentication failed");

      // Post-auth security check: verify the role matches the selected mode
      // First, try to get role from metadata (bypasses RLS recursion issues)
      let userRole = user.user_metadata?.role;

      // If metadata is missing, fallback to profile fetch (but handle errors gracefully)
      if (!userRole) {
        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();

        if (profileError || !profile) {
          console.error("Profile fetch error:", profileError);
          await supabase.auth.signOut();
          throw new Error("Unable to verify account permissions. Your profile may be missing or the database is out of sync.");
        }
        userRole = profile.role;
      }

      // role map for validation
      const roleMap: Record<RoleMode, string> = {
        admin: ADMIN_ROLES.SUPER_ADMIN,
        owner: ADMIN_ROLES.OWNER,
      };

      if (userRole !== roleMap[mode]) {
        await supabase.auth.signOut();
        const roleLabel = mode === ROLE_MODES.ADMIN ? "Super Admin" : "Hall Owner";
        throw new Error(`Access denied. This account does not have ${roleLabel} permissions.`);
      }

      router.replace(nextPath);
      router.refresh();
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "Unable to sign in"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-background px-4 py-8 md:py-12">
      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] h-[40%] w-[40%] rounded-full bg-primary/10 blur-[100px]" />
      <div className="absolute bottom-[-10%] right-[-10%] h-[40%] w-[40%] rounded-full bg-accent/10 blur-[100px]" />

      <div className="relative m-auto grid w-full max-w-6xl gap-12 lg:grid-cols-[1.1fr_0.9fr]">
        
        {/* Left Side: Branding & Value Prop */}
        <motion.section 
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="flex flex-col justify-between rounded-[3rem] border border-border/50 bg-card/60 p-10 shadow-elegant backdrop-blur-2xl lg:p-16 lg:glass-panel"
        >
          <div className="flex flex-col h-full justify-between">
            <div>
              <Logo />
              <div className="mt-16 max-w-xl">
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.4em] text-primary/80">
                    <span className="h-px w-8 bg-primary/40" />
                    Admin Gateway
                  </p>
                  <h1 className="mt-6 font-bold text-5xl md:text-6xl tracking-tight text-foreground leading-[1.1]">
                    The Command Center for <span className="text-primary">Venue Excellence.</span>
                  </h1>
                  <p className="mt-8 text-lg font-medium leading-relaxed text-muted-foreground/80">
                    Manage real-time inventory, slot approvals, and financial reporting with an executive-grade interface designed for speed and clarity.
                  </p>
                </motion.div>
              </div>
            </div>

            <div className="mt-16 grid grid-cols-2 gap-8 border-t border-border/30 pt-10">
              <div>
                <p className="text-2xl font-bold text-foreground tracking-tight">500+</p>
                <p className="mt-1 text-xs font-bold uppercase tracking-widest text-muted-foreground/50">Venues Managed</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground tracking-tight">99.9%</p>
                <p className="mt-1 text-xs font-bold uppercase tracking-widest text-muted-foreground/50">Uptime Reliability</p>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Right Side: Auth Form */}
        <motion.section 
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }}
          className="flex flex-col rounded-[3rem] border border-border/40 bg-card/40 p-8 shadow-2xl backdrop-blur-3xl lg:p-12 lg:glass-card"
        >
          <div className="mb-10">
            <h2 className="text-3xl font-bold tracking-tight text-foreground">Welcome back</h2>
            <p className="mt-2 text-sm font-medium text-muted-foreground">Select your workspace role to continue.</p>
          </div>

          {/* Role Selector / Segmented Control */}
          <div className="relative mb-10 flex rounded-2xl bg-muted/40 p-1.5 border border-border/30">
            <motion.div
              layoutId="role-bg"
              className="absolute inset-y-1.5 rounded-xl bg-card shadow-lg ring-1 ring-border/50"
              initial={false}
              animate={{
                left: mode === ROLE_MODES.ADMIN ? "6px" : "50%",
                width: "calc(50% - 6px)"
              }}
              transition={{ type: "spring", bounce: 0.18, duration: 0.4 }}
            />
            
            <button
              onClick={() => setMode(ROLE_MODES.ADMIN)}
              className={`relative z-10 flex flex-1 items-center justify-center gap-2 py-2.5 text-xs font-bold uppercase tracking-widest transition-colors ${mode === ROLE_MODES.ADMIN ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}
            >
              <ShieldCheck size={16} strokeWidth={2.5} />
              Super Admin
            </button>
            <button
              onClick={() => setMode(ROLE_MODES.OWNER)}
              className={`relative z-10 flex flex-1 items-center justify-center gap-2 py-2.5 text-xs font-bold uppercase tracking-widest transition-colors ${mode === ROLE_MODES.OWNER ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}
            >
              <Building2 size={16} strokeWidth={2.5} />
              Hall Owner
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div className="group space-y-2">
                <span className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/70 ml-1 transition-colors group-focus-within:text-primary">
                  <Mail className="h-3.5 w-3.5" />
                  Registered Email
                </span>
                <input
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  required
                  className="w-full rounded-2xl border border-border/50 bg-background/50 px-5 py-4 text-sm font-medium outline-none ring-primary/0 transition-all focus:border-primary/50 focus:bg-background focus:ring-[6px] focus:ring-primary/5 shadow-inner"
                />
              </div>

              <div className="group space-y-2">
                <div className="flex items-center justify-between px-1">
                  <span className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/70 transition-colors group-focus-within:text-primary">
                    <LockKeyhole className="h-3.5 w-3.5" />
                    Secure Password
                  </span>
                  <button type="button" className="text-[10px] font-bold uppercase tracking-widest text-primary/60 hover:text-primary transition-colors">Forgot?</button>
                </div>
                <input
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  type="password"
                  required
                  className="w-full rounded-2xl border border-border/50 bg-background/50 px-5 py-4 text-sm font-medium outline-none ring-primary/0 transition-all focus:border-primary/50 focus:bg-background focus:ring-[6px] focus:ring-primary/5 shadow-inner"
                />
              </div>
            </div>

            <AnimatePresence mode="wait">
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="rounded-2xl border border-destructive/30 bg-destructive/5 px-6 py-4 text-xs font-bold text-destructive/90 flex items-center gap-3 backdrop-blur-md shadow-[0_4px_20px_-4px_rgba(var(--destructive),0.1)] mb-4"
                >
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="h-2 w-2 rounded-full bg-destructive flex-shrink-0"
                  />
                  <div className="flex flex-col gap-1">
                    <span>{error.includes("Database error") ? "System out of sync. Please try again." : error}</span>
                    {error.includes("Database error") && (
                      <span className="text-[10px] opacity-60 font-mono tracking-normal leading-tight">
                        {error}
                      </span>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              id="login-submit"
              type="submit"
              disabled={loading}
              className="group relative w-full overflow-hidden rounded-[1.25rem] bg-primary px-8 py-5 text-[11px] font-bold tracking-[0.3em] text-primary-foreground shadow-[0_8px_30px_-10px_rgba(var(--primary),0.4)] transition-all duration-300 hover:scale-[1.01] hover:shadow-[0_20px_40px_-12px_rgba(var(--primary),0.5)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:scale-100"
            >
              {/* Premium Shimmer Effect */}
              <div className="absolute inset-0 translate-x-[-150%] bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-1000 group-hover:translate-x-[150%]" />
              
              {/* Button Content */}
              <div className="flex items-center justify-center gap-4 relative z-10">
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-primary-foreground/90" strokeWidth={3.5} />
                    <span className="uppercase opacity-90">Authenticating...</span>
                  </>
                ) : (
                  <>
                    <span className="uppercase">Enter Workspace</span>
                    <motion.div
                      animate={{ x: [0, 4, 0] }}
                      transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                    >
                      <ChevronRight size={18} strokeWidth={3} />
                    </motion.div>
                  </>
                )}
              </div>
            </button>
          </form>

          <div className="mt-auto pt-10 text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground/40 leading-relaxed">
              Secured by Plan Karo Edge • v2.0.4-Luxe
            </p>
          </div>
        </motion.section>
      </div>
    </div>
  );
}
