"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { CheckCircle2, Clock3, Download, ExternalLink, Loader2, XCircle } from "lucide-react";
import { getSocket } from "@/lib/socket";
import { formatDate, initials, statusLabel } from "@/lib/utils";

type Log = { id: string; platform: string; status: string; title?: string | null; thumbnail?: string | null; downloadUrl?: string; createdAt: string; user?: { name?: string | null; image?: string | null } };

const statusStyle: Record<string, { icon: typeof CheckCircle2; className: string }> = {
  QUEUED: { icon: Clock3, className: "text-amber-200 bg-amber-200/10" },
  PROCESSING: { icon: Loader2, className: "text-blue-200 bg-blue-200/10" },
  SUCCESS: { icon: CheckCircle2, className: "text-emerald-200 bg-emerald-200/10" },
  FAILED: { icon: XCircle, className: "text-red-200 bg-red-200/10" }
};

/** Menampilkan 20 log download terbaru dan memperbaruinya via Socket.IO. */
export function ActivityFeed() {
  const [logs, setLogs] = useState<Log[]>([]);

  useEffect(() => {
    fetch("/api/download").then((response) => response.json()).then(setLogs).catch(() => setLogs([]));
    const socket = getSocket();
    if (!socket) return;
    const onUpdate = (item: Log) => setLogs((current) => [item, ...current.filter((log) => log.id !== item.id)].slice(0, 20));
    socket.on("download:updated", onUpdate);
    return () => {
      socket.off("download:updated", onUpdate);
    };
  }, []);

  return (
    <section className="glass-panel rounded-[2rem] p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-white/35">Live stream</p><h2 className="mt-1 font-display text-lg font-semibold text-white">Aktivitas real-time</h2></div><div className="flex items-center gap-2 rounded-full bg-emerald-300/10 px-2.5 py-1 text-[10px] font-bold text-emerald-200"><span className="size-1.5 animate-pulse rounded-full bg-emerald-300" /> LIVE</div></div>
      <div className="space-y-2">
        {logs.length === 0 && <div className="rounded-3xl border border-dashed border-white/10 py-10 text-center"><Download className="mx-auto size-7 text-white/20" /><p className="mt-3 text-sm text-white/40">Belum ada aktivitas. Jadilah yang pertama.</p></div>}
        {logs.map((log) => {
          const config = statusStyle[log.status] || statusStyle.QUEUED;
          const Icon = config.icon;
          return <div key={log.id} className="flex items-center gap-3 rounded-2xl border border-white/[0.05] bg-white/[0.025] p-3 transition hover:bg-white/[0.06]">
            <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white/10 text-xs font-bold text-amber-200">{log.thumbnail ? <Image src={log.thumbnail} alt="" fill sizes="40px" className="object-cover" /> : initials(log.user?.name)}</div>
            <div className="min-w-0 flex-1"><div className="flex items-center gap-2"><p className="text-xs font-bold text-white">{log.platform}</p><span className="text-[10px] text-white/25">•</span><p className="truncate text-[11px] text-white/40">{log.title || "Memproses media..."}</p></div><p className="mt-1 text-[10px] text-white/25">{formatDate(log.createdAt)}</p></div>
            <div className="flex shrink-0 items-center gap-2">
              {log.downloadUrl && log.status === "SUCCESS" && <a href={log.downloadUrl} target="_blank" rel="noreferrer" className="rounded-xl bg-emerald-300/10 p-2 text-emerald-200 transition hover:bg-emerald-300/20" title="Buka media"><ExternalLink className="size-3.5" /></a>}
              <div className={`flex items-center gap-1.5 rounded-xl px-2 py-1.5 text-[9px] font-bold ${config.className}`}><Icon className={`size-3 ${log.status === "PROCESSING" ? "animate-spin" : ""}`} /> <span className="hidden sm:inline">{statusLabel(log.status)}</span></div>
            </div>
          </div>;
        })}
      </div>
    </section>
  );
}