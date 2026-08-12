"use client";

import { Bell, LogIn } from "lucide-react";
import { signIn, useSession } from "next-auth/react";
import Image from "next/image";
import { ActivityLogo } from "@/components/ActivityLogo";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { Button } from "@/components/ui/semua-shadcn";
import { initials } from "@/lib/utils";

/** Header halaman dengan logo realtime, tema, avatar, dan login CTA. */
export function Header({ title, eyebrow }: { title: string; eyebrow: string }) {
  const { data: session } = useSession();
  return (
    <header className="flex flex-col gap-5 border-b border-white/[0.07] px-5 py-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10">
      <div className="flex items-center justify-between lg:hidden">
        <ActivityLogo compact />
        <Bell className="size-5 text-white/45" />
      </div>
      <div>
        <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.28em] text-amber-300/75">{eyebrow}</p>
        <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">{title}</h1>
      </div>
      <div className="flex items-center justify-between gap-3">
        <ThemeSwitcher />
        {session?.user ? (
          <div className="flex size-11 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-white/10 text-xs font-bold text-amber-200">
            {session.user.image ? <Image src={session.user.image} alt={session.user.name || "Avatar"} width={44} height={44} className="size-full object-cover" /> : initials(session.user.name)}
          </div>
        ) : (
          <Button className="px-3" onClick={() => signIn("google")}><LogIn className="size-4" /> Masuk</Button>
        )}
      </div>
    </header>
  );
}