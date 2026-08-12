import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ThemeName = "ash" | "blue" | "white" | "orange" | "gold";

type ThemeState = {
  theme: ThemeName;
  setTheme: (theme: ThemeName) => void;
};

/** Menyimpan tema pilihan user di localStorage melalui Zustand persist. */
export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: "ash",
      setTheme: (theme) => set({ theme })
    }),
    { name: "snaplam-theme" }
  )
);