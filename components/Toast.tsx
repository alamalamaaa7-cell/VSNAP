"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { CheckCircle2, Info, X, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type ToastItem = { id: number; title: string; description?: string; type?: "success" | "error" | "info" };
type ToastContextValue = { toast: (item: Omit<ToastItem, "id">) => void };
const ToastContext = createContext<ToastContextValue | null>(null);

/** Menyediakan sistem notifikasi ringan bergaya shadcn untuk seluruh aplikasi. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  /** Menambahkan toast dan menghapusnya otomatis setelah beberapa detik. */
  function toast(item: Omit<ToastItem, "id">) {
    const id = Date.now() + Math.random();
    setItems((current) => [...current, { ...item, id }]);
    window.setTimeout(() => setItems((current) => current.filter((entry) => entry.id !== id)), 4500);
  }

  /** Mendengarkan broadcast server agar toast muncul pada semua browser online. */
  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<{ message: string }>).detail;
      toast({ title: "Pesan admin", description: detail.message, type: "info" });
    };
    window.addEventListener("snaplam:broadcast", handler);
    const successHandler = (event: Event) => {
      const detail = (event as CustomEvent<{ title: string }>).detail;
      toast({ title: "Download berhasil", description: detail.title, type: "success" });
      try {
        const audio = new Audio("data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAIlYAAESsAAACABAAZGF0YQAAAAA=");
        void audio.play();
      } catch {
        // Browser dapat menolak audio sebelum ada interaksi user.
      }
    };
    window.addEventListener("snaplam:success", successHandler);
    return () => {
      window.removeEventListener("snaplam:broadcast", handler);
      window.removeEventListener("snaplam:success", successHandler);
    };
  }, []);

  const value = useMemo(() => ({ toast }), []);
  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed right-5 top-5 z-[100] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-3">
        {items.map((item) => {
          const Icon = item.type === "error" ? XCircle : item.type === "info" ? Info : CheckCircle2;
          return (
            <div key={item.id} className="glass-panel flex items-start gap-3 rounded-3xl border border-white/10 p-4 shadow-2xl animate-in slide-in-from-right-4">
              <Icon className={cn("mt-0.5 size-5", item.type === "error" ? "text-red-300" : item.type === "info" ? "text-blue-300" : "text-emerald-300")} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white">{item.title}</p>
                {item.description && <p className="mt-1 text-xs leading-5 text-white/55">{item.description}</p>}
              </div>
              <button onClick={() => setItems((current) => current.filter((entry) => entry.id !== item.id))} aria-label="Tutup">
                <X className="size-4 text-white/35 hover:text-white" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

/** Mengakses fungsi toast dari komponen client mana pun. */
export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast harus dipakai di dalam ToastProvider.");
  return context;
}