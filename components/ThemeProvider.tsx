"use client";

import { useEffect } from "react";
import { useThemeStore } from "@/store/theme";

/** Menyinkronkan tema Zustand dengan atribut data-theme pada dokumen. */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useThemeStore((state) => state.theme);

  /** Menerapkan tema setelah state persist selesai dihidrasi. */
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return <>{children}</>;
}