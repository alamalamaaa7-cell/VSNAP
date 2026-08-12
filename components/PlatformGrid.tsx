"use client";

import { Aperture, Clapperboard, Facebook, FileMusic, Image as ImageIcon, Music2, PlaySquare, Sparkles, Video } from "lucide-react";
import { cn } from "@/lib/utils";

export const platforms = [
  { name: "TikTok", icon: Music2, detail: "Video pendek", color: "from-cyan-300 to-pink-400" },
  { name: "YouTube", icon: PlaySquare, detail: "Video & Shorts", color: "from-red-400 to-orange-400" },
  { name: "Instagram", icon: Aperture, detail: "Reels & media", color: "from-fuchsia-400 to-amber-300" },
  { name: "CapCut", icon: Clapperboard, detail: "Template video", color: "from-slate-200 to-slate-400" },
  { name: "Facebook", icon: Facebook, detail: "Video publik", color: "from-blue-400 to-indigo-500" },
  { name: "Pinterest", icon: ImageIcon, detail: "Pin & gambar", color: "from-rose-400 to-red-500" },
  { name: "SnackVideo", icon: Video, detail: "Video pendek", color: "from-yellow-300 to-orange-500" },
  { name: "Spotify", icon: FileMusic, detail: "Audio track", color: "from-emerald-300 to-green-500" },
  { name: "Terabox", icon: Sparkles, detail: "Cloud media", color: "from-violet-300 to-blue-500" }
];

/** Menampilkan sembilan platform yang otomatis didukung SnapLam. */
export function PlatformGrid({ onSelect }: { onSelect: (platform: string) => void }) {
  return (
    <section>
      <div className="mb-4 flex items-end justify-between">
        <div><p className="text-xs font-bold uppercase tracking-[0.2em] text-white/35">Supported ecosystem</p><h2 className="mt-1 font-display text-lg font-semibold text-white">Satu URL, banyak kemungkinan</h2></div>
        <span className="hidden text-xs text-white/35 sm:block">Auto-detect aktif</span>
      </div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 xl:grid-cols-9">
        {platforms.map((platform) => {
          const Icon = platform.icon;
          return (
            <button key={platform.name} onClick={() => onSelect(platform.name)} className="group rounded-3xl border border-white/[0.07] bg-white/[0.035] p-3 text-left transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.08]">
              <div className={cn("mb-3 flex size-9 items-center justify-center rounded-2xl bg-gradient-to-br text-black shadow-lg", platform.color)}><Icon className="size-4" /></div>
              <p className="truncate text-xs font-bold text-white">{platform.name}</p>
              <p className="mt-1 truncate text-[10px] text-white/35">{platform.detail}</p>
            </button>
          );
        })}
      </div>
    </section>
  );
}