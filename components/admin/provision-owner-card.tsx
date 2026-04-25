"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Copy, Plus, X, UserPlus, Eye, EyeOff, Loader2 } from "lucide-react";
import { provisionOwnerAction } from "@/app/actions/admin-actions";

export function ProvisionOwnerCard() {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [generatedPassword, setGeneratedPassword] = useState("");
  const [copied, setCopied] = useState(false);
  
  const [error, setError] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<any>(null);

  const generateStrongPassword = () => {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
    let pswd = "";
    for (let i = 0; i < 14; i++) {
        pswd += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setGeneratedPassword(pswd);
    setShowPassword(true);
  };

  const handleCopyCredentials = async () => {
    if (!successData) return;
    const textToCopy = `Welcome to VenueMate! 🏢\n\nYour management account has been created.\n*Login URL:* https://venuemate.pk/login\n*Email:* ${successData.email}\n*Password:* ${generatedPassword}\n\nPlease change your password upon your first login.`;
    await navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsPending(true);
    setError(null);
    setSuccessData(null);

    const formData = new FormData(e.currentTarget);
    const result = await provisionOwnerAction(formData);

    if (result.error) {
      setError(result.error);
    } else if (result.success) {
      setSuccessData(result.user);
    }
    
    setIsPending(false);
  };

  return (
    <motion.div 
      layout
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="overflow-hidden rounded-[2.25rem] border border-sky-500/15 bg-[linear-gradient(180deg,rgba(248,250,252,0.96),rgba(241,245,249,0.88))] shadow-[0_24px_60px_rgba(15,23,42,0.12)] dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.92),rgba(15,23,42,0.82))]"
    >
      <AnimatePresence mode="wait">
        {!isOpen ? (
          <motion.div 
            key="collapsed"
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="p-3"
          >
            <button
              onClick={() => setIsOpen(true)}
              className="flex w-full items-center justify-center gap-3 rounded-[1.75rem] border border-dashed border-sky-500/20 bg-sky-500/5 py-8 text-foreground/75 transition-all hover:border-sky-500/35 hover:bg-sky-500/10 hover:text-foreground"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-300">
                <Plus className="h-5 w-5" />
              </div>
              <div className="text-left">
                <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-sky-600 dark:text-sky-300">Owner provisioning</p>
                <span className="font-semibold tracking-tight">Provision New Hall Owner</span>
              </div>
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="expanded"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            <div className="p-6">
              <div className="mb-6 flex items-start justify-between">
                <div className="flex items-center gap-3 border-l-2 border-sky-500 pl-3">
                  <UserPlus className="h-5 w-5 text-sky-600 dark:text-sky-300" />
                  <div>
                    <h3 className="text-xl font-bold tracking-tight text-foreground">Provision Gateway</h3>
                    <p className="text-sm font-medium text-muted-foreground">Create a new owner login without opening venue operations.</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    setSuccessData(null);
                    setError(null);
                    setGeneratedPassword("");
                  }}
                  className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-sky-500/10 hover:text-foreground"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {successData ? (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-[24px] border border-emerald-500/20 bg-emerald-500/5 p-6"
                >
                  <h4 className="mb-2 text-lg font-bold text-emerald-600 dark:text-emerald-400">Account Provisioned</h4>
                  <p className="mb-6 text-sm text-muted-foreground">
                    The owner account for <span className="font-semibold text-foreground">{successData.full_name}</span> is ready.
                    Copy the credentials below and send them through a secure channel.
                  </p>

                  <div className="relative mb-6 rounded-2xl bg-background p-4 font-mono text-sm border border-border">
                    <div className="mb-1 text-xs font-sans font-bold uppercase tracking-wider text-muted-foreground">Email</div>
                    <div className="mb-4 text-foreground">{successData.email}</div>
                    
                    <div className="mb-1 text-xs font-sans font-bold uppercase tracking-wider text-muted-foreground">Password</div>
                    <div className="text-foreground">{generatedPassword}</div>
                  </div>

                  <button
                    onClick={handleCopyCredentials}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-sky-600 px-6 py-3 text-sm font-bold text-white shadow-md transition-all hover:bg-sky-500 active:scale-[0.98]"
                  >
                    <Copy className="h-4 w-4" />
                    {copied ? "Copied to Clipboard!" : "Copy WhatsApp Template"}
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <AnimatePresence>
                    {error && (
                      <motion.div 
                        initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                        className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm font-bold text-destructive/90"
                      >
                        {error}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label htmlFor="fullName" className="ml-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Owner Name / Business Contact
                      </label>
                      <input
                        id="fullName"
                        name="fullName"
                        required
                        placeholder="e.g. Faisal Sheikh"
                        className="w-full rounded-2xl border-none bg-slate-950/5 px-5 py-4 text-sm font-medium text-foreground placeholder:text-muted-foreground/50 transition-all focus:bg-slate-950/[0.08] focus:outline-none focus:ring-2 focus:ring-sky-500/25 dark:bg-white/5 dark:focus:bg-white/[0.08]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="email" className="ml-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Email Address
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        placeholder="owner@marquee.pk"
                        className="w-full rounded-2xl border-none bg-slate-950/5 px-5 py-4 text-sm font-medium text-foreground placeholder:text-muted-foreground/50 transition-all focus:bg-slate-950/[0.08] focus:outline-none focus:ring-2 focus:ring-sky-500/25 dark:bg-white/5 dark:focus:bg-white/[0.08]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between ml-1">
                        <label htmlFor="password" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          Initial Password
                        </label>
                        <button 
                          type="button" 
                          onClick={generateStrongPassword}
                          className="text-xs font-bold text-sky-600 transition-colors hover:text-sky-500 dark:text-sky-300"
                        >
                          Generate Random
                        </button>
                      </div>
                      <div className="relative">
                        <input
                          id="password"
                          name="password"
                          type={showPassword ? "text" : "password"}
                          value={generatedPassword}
                          onChange={(e) => setGeneratedPassword(e.target.value)}
                          required
                          placeholder="••••••••••••"
                          className="w-full rounded-2xl border-none bg-slate-950/5 px-5 py-4 pr-12 text-sm font-medium text-foreground placeholder:text-muted-foreground/50 transition-all focus:bg-slate-950/[0.08] focus:outline-none focus:ring-2 focus:ring-sky-500/25 dark:bg-white/5 dark:focus:bg-white/[0.08]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                          {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isPending}
                    className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-sky-600 px-6 py-4 text-sm font-bold text-white shadow-md transition-all hover:bg-sky-500 active:scale-[0.98] disabled:opacity-50"
                  >
                    {isPending ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <>
                        <UserPlus className="h-5 w-5" />
                        Provision Account
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
