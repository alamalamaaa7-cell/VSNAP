import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/** Menggabungkan class Tailwind tanpa konflik. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Mengubah tanggal ISO menjadi format waktu lokal yang ringkas. */
export function formatDate(value: string | Date) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

/** Mengubah status internal menjadi label berbahasa Indonesia. */
export function statusLabel(status: string) {
  const labels: Record<string, string> = {
    QUEUED: "ANTRE",
    PROCESSING: "MENGAMBIL",
    SUCCESS: "BERHASIL",
    FAILED: "GAGAL"
  };
  return labels[status] ?? status;
}

/** Mengubah URL avatar menjadi inisial aman untuk fallback. */
export function initials(name?: string | null) {
  return (name || "SL")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}