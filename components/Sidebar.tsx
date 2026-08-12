"use client";

import { useState } from "react";
import { ChevronDown, LayoutDashboard, LogOut, MessageCircle, MoreHorizontal, UserRound, History } from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ActivityLogo } from "@/components/ActivityLogo";
import { cn } from "@/lib/utils";

const menu = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/chat", label: "Chat Publik", icon: MessageCircle },
  { href: "/?view=history", label: "Riwayat", icon: History }
];

/** Sidebar navigasi dua kolom dengan menu akun di bagian bawah. */
export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);
  return (
    <aside className="hidden w-[280px] shrink-0 flex-col border-r border-white/[0.07] bg-black/10 px-5 py-6 lg:flex">
      <ActivityLogo />
      <div className="mt-10 flex items-center gap-2 rounded-2xl border border-emerald-300/10 bg-emerald-300/[0.06] px-3 py-2.5 text-xs font-semibold text-emerald-200">
        <span className="size-2 animate-pulse rounded-full bg-emerald-300 shadow-[0_0_14px_#86efac]" />
        Semua sistem aktif
      </div>
      <nav className="mt-8 space-y-2">
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.24em] text-white/25">Workspace</p>
        {menu.map((item) => {
          const Icon = item.icon;
          const active = item.href === "/" ? pathname === "/" : pathname === item.href;
          return (
            <Link key={item.label} href={item.href} className={cn("group flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-semibold transition", active ? "bg-white/10 text-white shadow-inner" : "text-white/45 hover:bg-white/[0.05] hover:text-white")}>
              <Icon className={cn("size-[18px]", active ? "text-amber-300" : "text-white/35 group-hover:text-white/70")} />
              {item.label}
              {item.label === "Chat Publik" && <span className="ml-auto size-2 rounded-full bg-emerald-300" />}
            </Link>
          );
        })}
        {session?.user?.role === "ADMIN" && (
          <Link href="/admin" className={cn("group flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-semibold transition", pathname.startsWith("/admin") ? "bg-amber-300/10 text-amber-200" : "text-white/45 hover:bg-white/[0.05] hover:text-white")}>
            <LayoutDashboard className="size-[18px] text-amber-300/70" /> Admin Center
          </Link>
        )}
      </nav>
      <div className="mt-auto">
        {open && (
          <div className="mb-3 overflow-hidden rounded-3xl border border-white/10 bg-black/40 p-2 shadow-2xl backdrop-blur-2xl">
            <button className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left text-sm text-white/70 hover:bg-white/10"><UserRound className="size-4" /> Profile</button>
            <button onClick={() => signOut({ callbackUrl: "/" })} className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left text-sm text-red-300 hover:bg-red-400/10"><LogOut className="size-4" /> Logout</button>
          </div>
        )}
        <button onClick={() => setOpen((value) => !value)} className="flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-left transition hover:bg-white/[0.08]">
          <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-orange-500 text-xs font-black text-black">{session?.user?.name?.slice(0, 1).toUpperCase() || "?"}</div>
          <div className="min-w-0 flex-1"><p className="truncate text-xs font-bold text-white">{session?.user?.name || "Guest mode"}</p><p className="truncate text-[10px] text-white/35">{session?.user?.email || "Login untuk download"}</p></div>
          {open ? <ChevronDown className="size-4 rotate-180 text-white/35" /> : <MoreHorizontal className="size-4 text-white/35" />}
        </button>
      </div>
    </aside>
  );
}