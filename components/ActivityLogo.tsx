"use client";

import { Activity } from "lucide-react";
import { cn } from "@/lib/utils";

/** Logo SnapLam dengan pulse realtime pada ikon Activity. */
export function ActivityLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className={cn("flex items-center gap-3", compact && "gap-2")}>
      <div className="relative flex size-10 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 to-orange-500 text-black shadow-glow">
        <span className="absolute inset-0 animate-ping rounded-2xl bg-amber-300/25" />
        <Activity className="relative size-5 stroke-[2.5]" />
      </div>
      <div>
        <p className="font-display text-lg font-bold tracking-tight text-white">Snap<span className="text-amber-300">Lam</span></p>
        {!compact && <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/35">Downloader</p>}
      </div>
    </div>
  );
}