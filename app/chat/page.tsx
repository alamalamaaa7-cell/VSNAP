"use client";

import { MessageCircle } from "lucide-react";
import { motion } from "framer-motion";
import { ChatBox } from "@/components/ChatBox";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";

/** Halaman chat global realtime SnapLam. */
export default function ChatPage() {
  return <main className="app-shell flex min-h-screen"><Sidebar /><section className="min-w-0 flex-1"><Header eyebrow="Community live" title="Chat publik" /><div className="mx-auto max-w-[1100px] p-5 sm:p-8 lg:p-10"><motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}><div className="mb-6 flex items-center gap-3"><div className="flex size-11 items-center justify-center rounded-2xl bg-blue-400/10 text-blue-200"><MessageCircle className="size-5" /></div><div><p className="text-sm font-semibold text-white">Terhubung dengan pengguna SnapLam</p><p className="text-xs text-white/35">Bagikan tips, request platform, atau sekadar menyapa.</p></div></div><ChatBox /></motion.div></div></section></main>;
}