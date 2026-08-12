"use client";

import { useMemo, useState } from "react";
import { BarChart3, CheckCircle2, Clock3, Download, FileDown, Megaphone, Search, Send, XCircle } from "lucide-react";
import { Button, Input, Textarea } from "@/components/ui/semua-shadcn";
import { formatDate, statusLabel } from "@/lib/utils";
import { useToast } from "@/components/Toast";

type AdminLog = { id: string; platform: string; url: string; status: string; title?: string | null; createdAt: string; user?: { name?: string | null; email?: string | null } };

/** Dashboard statistik, grafik 7 hari, tabel filter, export CSV, dan broadcast admin. */
export function AdminStats({ logs }: { logs: AdminLog[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [broadcastText, setBroadcastText] = useState("");
  const [sending, setSending] = useState(false);
  const { toast } = useToast();
  const filtered = useMemo(() => logs.filter((log) => {
    const matchesQuery = `${log.platform} ${log.url} ${log.user?.name || ""} ${log.user?.email || ""}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (filter === "ALL" || log.status === filter);
  }), [logs, query, filter]);
  const stats = [
    { label: "Total download", value: logs.length, icon: Download, color: "text-amber-200 bg-amber-200/10" },
    { label: "Berhasil", value: logs.filter((log) => log.status === "SUCCESS").length, icon: CheckCircle2, color: "text-emerald-200 bg-emerald-200/10" },
    { label: "Processing", value: logs.filter((log) => log.status === "PROCESSING" || log.status === "QUEUED").length, icon: Clock3, color: "text-blue-200 bg-blue-200/10" },
    { label: "Gagal", value: logs.filter((log) => log.status === "FAILED").length, icon: XCircle, color: "text-red-200 bg-red-200/10" }
  ];
  const chart = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    const label = new Intl.DateTimeFormat("id-ID", { weekday: "short" }).format(date);
    const count = logs.filter((log) => new Date(log.createdAt).toDateString() === date.toDateString()).length;
    return { label, count };
  }), [logs]);
  const max = Math.max(...chart.map((item) => item.count), 1);

  /** Mengunduh log admin yang sedang tampil sebagai file CSV. */
  function exportCsv() {
    const rows = [["Waktu", "Platform", "User", "URL", "Status"], ...filtered.map((log) => [formatDate(log.createdAt), log.platform, log.user?.email || "", log.url, log.status])];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    link.download = "snaplam-download-logs.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  /** Mengirim broadcast admin melalui endpoint realtime. */
  async function sendBroadcast() {
    if (!broadcastText.trim()) return;
    setSending(true);
    try {
      const response = await fetch("/api/broadcast", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message: broadcastText }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Broadcast gagal.");
      toast({ title: "Broadcast terkirim", description: "Pesan sudah dikirim ke semua user online.", type: "success" });
      setBroadcastText("");
    } catch (error) {
      toast({ title: "Broadcast gagal", description: error instanceof Error ? error.message : "Coba lagi.", type: "error" });
    } finally {
      setSending(false);
    }
  }

  return <div className="space-y-6">
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{stats.map((stat) => { const Icon = stat.icon; return <div key={stat.label} className="glass-panel rounded-3xl p-5"><div className={`mb-5 flex size-10 items-center justify-center rounded-2xl ${stat.color}`}><Icon className="size-5" /></div><p className="text-xs text-white/40">{stat.label}</p><p className="mt-1 font-display text-3xl font-bold text-white">{stat.value}</p></div>; })}</div>
    <div className="grid gap-6 xl:grid-cols-[1.4fr_.6fr]">
      <div className="glass-panel rounded-[2rem] p-5 sm:p-6"><div className="mb-7 flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-white/35">Performance</p><h2 className="mt-1 font-display text-lg font-semibold text-white">Download per hari</h2></div><BarChart3 className="size-5 text-amber-300" /></div><div className="flex h-44 items-end gap-3">{chart.map((item) => <div key={item.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2"><span className="text-[10px] font-bold text-white/45">{item.count || ""}</span><div className="w-full rounded-t-xl bg-gradient-to-t from-amber-500/30 to-amber-300 transition-all" style={{ height: `${Math.max((item.count / max) * 100, item.count ? 12 : 4)}%` }} /><span className="text-[10px] text-white/35">{item.label}</span></div>)}</div></div>
      <div className="glass-panel rounded-[2rem] p-5 sm:p-6"><div className="mb-5 flex items-center gap-3"><div className="flex size-10 items-center justify-center rounded-2xl bg-fuchsia-300/10 text-fuchsia-200"><Megaphone className="size-5" /></div><div><p className="font-display font-semibold text-white">Broadcast center</p><p className="text-[11px] text-white/35">Kirim ke user online</p></div></div><Textarea value={broadcastText} onChange={(event) => setBroadcastText(event.target.value)} placeholder="Tulis pengumuman untuk komunitas..." /><Button onClick={() => void sendBroadcast()} disabled={sending || !broadcastText.trim()} className="mt-3 w-full"><Send className="size-4" /> {sending ? "Mengirim..." : "Kirim broadcast"}</Button></div>
    </div>
    <div className="glass-panel overflow-hidden rounded-[2rem]"><div className="flex flex-col gap-4 border-b border-white/[0.07] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-white/35">Audit log</p><h2 className="mt-1 font-display text-lg font-semibold text-white">Semua download</h2></div><div className="flex flex-wrap gap-2"><div className="relative"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-white/30" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari user / URL" className="h-10 w-full pl-9 sm:w-48" /></div><select value={filter} onChange={(event) => setFilter(event.target.value)} className="h-10 rounded-2xl border border-white/10 bg-white/[0.05] px-3 text-xs text-white outline-none"><option className="bg-zinc-900" value="ALL">Semua status</option><option className="bg-zinc-900" value="SUCCESS">Berhasil</option><option className="bg-zinc-900" value="PROCESSING">Processing</option><option className="bg-zinc-900" value="FAILED">Gagal</option></select><Button variant="ghost" className="h-10 px-3" onClick={exportCsv}><FileDown className="size-4" /> Export</Button></div></div><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-xs"><thead className="bg-white/[0.025] text-[10px] uppercase tracking-[0.15em] text-white/30"><tr><th className="px-6 py-3">Waktu</th><th className="px-6 py-3">Platform</th><th className="px-6 py-3">User</th><th className="px-6 py-3">URL</th><th className="px-6 py-3">Status</th></tr></thead><tbody>{filtered.map((log) => <tr key={log.id} className="border-t border-white/[0.05] text-white/60"><td className="px-6 py-4">{formatDate(log.createdAt)}</td><td className="px-6 py-4 font-bold text-white">{log.platform}</td><td className="px-6 py-4">{log.user?.email || log.user?.name || "-"}</td><td className="max-w-[260px] truncate px-6 py-4">{log.url}</td><td className="px-6 py-4"><span className="rounded-lg bg-white/10 px-2 py-1 text-[10px] font-bold">{statusLabel(log.status)}</span></td></tr>)}</tbody></table>{filtered.length === 0 && <div className="p-10 text-center text-sm text-white/35">Tidak ada log yang cocok.</div>}</div></div>
  </div>;
}