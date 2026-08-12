"use client";

import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import { AdminStats } from "@/components/AdminStats";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";

type AdminLog = { id: string; platform: string; url: string; status: string; title?: string | null; createdAt: string; user?: { name?: string | null; email?: string | null } };

/** Admin Center privat untuk statistik, audit log, export, dan broadcast. */
export default function AdminPage() {
  const [logs, setLogs] = useState<AdminLog[]>([]);
  useEffect(() => { fetch("/api/download?all=1").then((response) => response.ok ? response.json() : []).then(setLogs).catch(() => setLogs([])); }, []);
  return <main className="app-shell flex min-h-screen"><Sidebar /><section className="min-w-0 flex-1"><Header eyebrow="Restricted workspace" title="Admin Center" /><div className="mx-auto max-w-[1500px] space-y-7 p-5 sm:p-8 lg:p-10"><motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}><div className="mb-7 flex items-center gap-3 rounded-3xl border border-amber-300/10 bg-amber-300/[0.05] p-4 text-sm text-amber-100/70"><ShieldCheck className="size-5 text-amber-300" /> Hanya akun <strong className="text-amber-200">lamzy103@gmail.com</strong> yang memiliki akses pusat kontrol.</div><AdminStats logs={logs} /></motion.div></div></section></main>;
}