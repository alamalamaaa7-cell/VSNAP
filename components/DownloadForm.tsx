"use client";

import { useState } from "react";
import { ArrowUpRight, Link2, Loader2, ScanSearch, ShieldCheck } from "lucide-react";
import { signIn, useSession } from "next-auth/react";
import { detectPlatform } from "@/lib/api";
import { Button, Input } from "@/components/ui/semua-shadcn";
import { useToast } from "@/components/Toast";

/** Form URL utama untuk membuat antrean download baru. */
export function DownloadForm() {
  const { data: session } = useSession();
  const { toast } = useToast();
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const detected = detectPlatform(url);

  /** Mengirim URL ke API dan menampilkan status antrean. */
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!session) {
      await signIn("google");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/download", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Download gagal dibuat.");
      toast({ title: "Masuk antrean", description: `${body.platform} sedang diproses. Status akan muncul realtime.`, type: "success" });
      setUrl("");
    } catch (error) {
      toast({ title: "Tidak dapat memulai download", description: error instanceof Error ? error.message : "Coba lagi.", type: "error" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-amber-200/10 bg-gradient-to-br from-amber-300/[0.12] via-white/[0.045] to-orange-400/[0.08] p-5 shadow-glow sm:p-8">
      <div className="pointer-events-none absolute -right-10 -top-20 size-56 rounded-full bg-amber-300/10 blur-3xl" />
      <div className="relative">
        <div className="mb-7 flex items-start justify-between gap-4">
          <div><div className="mb-3 flex size-11 items-center justify-center rounded-2xl bg-amber-300 text-black shadow-glow"><ScanSearch className="size-5" /></div><p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-200/70">Universal downloader</p><h2 className="mt-2 max-w-md font-display text-2xl font-bold leading-tight text-white sm:text-3xl">Simpan momen favoritmu, <span className="text-amber-300">tanpa ribet.</span></h2></div>
          <div className="hidden rounded-2xl border border-emerald-300/15 bg-emerald-300/[0.07] px-3 py-2 text-[10px] font-semibold text-emerald-200 sm:block"><ShieldCheck className="mr-1 inline size-3" /> Fast & secure</div>
        </div>
        <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1"><Link2 className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-white/30" /><Input value={url} onChange={(event) => setUrl(event.target.value)} placeholder="Tempel link TikTok, YouTube, Instagram, atau lainnya..." className="h-14 pl-11 pr-28" required /><div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-xl bg-white/10 px-2 py-1 text-[10px] font-bold text-white/50">{detected || "AUTO"}</div></div>
          <Button type="submit" disabled={loading || !url} className="h-14 min-w-40">{loading ? <Loader2 className="size-4 animate-spin" /> : <ArrowUpRight className="size-4" />} {loading ? "Memproses" : "Download"}</Button>
        </form>
        <p className="mt-4 text-[11px] text-white/35">Dengan menggunakan SnapLam, pastikan kamu memiliki hak untuk menyimpan konten tersebut.</p>
      </div>
    </section>
  );
}