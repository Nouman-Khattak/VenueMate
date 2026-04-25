"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, PauseCircle, PlayCircle } from "lucide-react";

import { setOwnerAccountStatusAction } from "@/app/actions/admin-actions";
import { cn } from "@/lib/utils/cn";

interface OwnerAccountStatusButtonProps {
  ownerId: string;
  isActive: boolean;
}

export function OwnerAccountStatusButton({
  ownerId,
  isActive
}: OwnerAccountStatusButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const nextActiveState = !isActive;

  return (
    <div className="flex flex-col items-end gap-2">
      <button
        type="button"
        onClick={() => {
          startTransition(async () => {
            setError(null);
            const result = await setOwnerAccountStatusAction({
              ownerId,
              isActive: nextActiveState
            });

            if (result?.error) {
              setError(result.error);
              return;
            }

            router.refresh();
          });
        }}
        disabled={isPending}
        className={cn(
          "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-60",
          isActive
            ? "border-rose-500/20 bg-rose-500/10 text-rose-600 hover:border-rose-500/40 hover:bg-rose-500/15 dark:text-rose-300"
            : "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 hover:border-emerald-500/40 hover:bg-emerald-500/15 dark:text-emerald-300"
        )}
      >
        {isPending ? (
          <Loader2 size={14} className="animate-spin" />
        ) : isActive ? (
          <PauseCircle size={14} />
        ) : (
          <PlayCircle size={14} />
        )}
        {isActive ? "Deactivate" : "Activate"}
      </button>

      {error ? (
        <p className="max-w-[220px] text-right text-[10px] font-medium text-rose-500">
          {error}
        </p>
      ) : null}
    </div>
  );
}
