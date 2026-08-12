"use client";

import { Check, Palette } from "lucide-react";
import { useThemeStore, type ThemeName } from "@/store/theme";
import { cn } from "@/lib/utils";

const themes: { id: ThemeName; label: string; color: string }[] = [
  { id: "ash", label: "Abu", color: "#0A0A0A" },
  { id: "blue", label: "Biru", color: "#2563EB" },
  { id: "white", label: "Putih", color: "#F5F5F4" },
  { id: "orange", label: "Orange", color: "#EA580C" },
  { id: "gold", label: "Emas", color: "#FBBF24" }
];

/** Theme switcher lima pilihan yang tersimpan permanen di browser. */
export function ThemeSwitcher() {
  const { theme, setTheme } = useThemeStore();
  return (
    <div className="flex items-center gap-1.5 rounded-2xl border border-white/10 bg-white/[0.04] p-1.5">
      <Palette className="mx-1 size-4 text-white/40" />
      {themes.map((item) => (
        <button
          key={item.id}
          onClick={() => setTheme(item.id)}
          className={cn("group flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-semibold transition hover:bg-white/10", theme === item.id ? "bg-white/10 text-white" : "text-white/45")}
          title={`Tema ${item.label}`}
          aria-label={`Pilih tema ${item.label}`}
        >
          <span className="size-3 rounded-full border border-white/20" style={{ background: item.color }} />
          <span className="hidden xl:inline">{item.label}</span>
          {theme === item.id && <Check className="size-3 text-amber-300" />}
        </button>
      ))}
    </div>
  );
}