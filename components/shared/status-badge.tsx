import { cn } from "@/lib/utils/cn";

interface StatusBadgeProps {
  value: string;
}

const toneMap: Record<string, { bg: string; text: string; dot: string }> = {
  pending: {
    bg: "bg-amber-500/10",
    text: "text-amber-600 dark:text-amber-400",
    dot: "bg-amber-500",
  },
  approved: {
    bg: "bg-emerald-500/10",
    text: "text-emerald-600 dark:text-emerald-400",
    dot: "bg-emerald-500",
  },
  rejected: {
    bg: "bg-rose-500/10",
    text: "text-rose-600 dark:text-rose-400",
    dot: "bg-rose-500",
  },
  cancelled: {
    bg: "bg-slate-500/10",
    text: "text-slate-600 dark:text-slate-400",
    dot: "bg-slate-500",
  },
  paid: {
    bg: "bg-emerald-500/10",
    text: "text-emerald-600 dark:text-emerald-400",
    dot: "bg-emerald-500",
  },
  active: {
    bg: "bg-emerald-500/10",
    text: "text-emerald-600 dark:text-emerald-400",
    dot: "bg-emerald-500",
  },
  inactive: {
    bg: "bg-slate-500/10",
    text: "text-slate-600 dark:text-slate-400",
    dot: "bg-slate-500",
  },
  expired: {
    bg: "bg-rose-500/10",
    text: "text-rose-600 dark:text-rose-400",
    dot: "bg-rose-500",
  },
};

export function StatusBadge({ value }: StatusBadgeProps) {
  const lowercaseValue = value.toLowerCase();
  const styles = toneMap[lowercaseValue] ?? {
    bg: "bg-slate-500/10",
    text: "text-slate-600 dark:text-slate-400",
    dot: "bg-slate-500",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3 py-1 text-[9px] font-bold uppercase tracking-[0.15em] border transition-all duration-300",
        styles.bg,
        styles.text,
        "border-transparent hover:border-current/20"
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full shadow-sm", styles.dot)} />
      {value}
    </span>
  );
}
