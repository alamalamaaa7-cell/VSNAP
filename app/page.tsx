"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ActivityLogo } from "@/components/ActivityLogo";
import { ActivityFeed } from "@/components/ActivityFeed";
import { DownloadForm } from "@/components/DownloadForm";
import { Header } from "@/components/Header";
import { PlatformGrid } from "@/components/PlatformGrid";
import { Sidebar } from "@/components/Sidebar";

/** Dashboard user utama dengan form universal, platform grid, dan live activity. */
function HomePageContent() {
  const params = useSearchParams();
  const history = params.get("view") === "history";
  return <main className="app-shell flex min-h-screen">
    <Sidebar />
    <section className="min-w-0 flex-1">
      <Header eyebrow={history ? "Download history" : "Good to see you"} title={history ? "Riwayat aktivitas" : "Download anything. Keep everything."} />
      <div className="mx-auto max-w-[1500px] space-y-7 p-5 sm:p-8 lg:p-10">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .55 }} className="lg:max-w-4xl"><DownloadForm /></motion.div>
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .55, delay: .1 }}><PlatformGrid onSelect={(platform) => { document.querySelector<HTMLInputElement>("input[placeholder^='Tempel link']")?.focus(); }} /></motion.div>
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .55, delay: .16 }}><ActivityFeed /></motion.div>
      </div>
      <div className="px-5 pb-8 lg:hidden"><ActivityLogo compact /></div>
    </section>
  </main>;
}

/** Membungkus dashboard dalam Suspense agar build Next.js aman dengan query URL. */
export default function HomePage() {
  return <Suspense fallback={<main className="min-h-screen bg-[#0A0A0A]" />}>
    <HomePageContent />
  </Suspense>;
}