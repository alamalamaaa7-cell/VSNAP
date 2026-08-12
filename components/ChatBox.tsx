"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUp, Loader2, MessageCircle } from "lucide-react";
import { signIn, useSession } from "next-auth/react";
import { getSocket } from "@/lib/socket";
import { formatDate, initials } from "@/lib/utils";
import { Button, Input } from "@/components/ui/semua-shadcn";
import { useToast } from "@/components/Toast";

type Message = { id: string; name: string; image?: string | null; message: string; createdAt: string };

/** Chat global realtime dengan auto-scroll dan shortcut Enter untuk mengirim. */
export function ChatBox() {
  const { data: session } = useSession();
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [value, setValue] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/chat").then((response) => response.json()).then(setMessages).catch(() => setMessages([]));
    const socket = getSocket();
    if (!socket) return;
    const onMessage = (item: Message) => setMessages((current) => [...current.filter((message) => message.id !== item.id), item].slice(-500));
    socket.on("chat:new", onMessage);
    return () => {
      socket.off("chat:new", onMessage);
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  /** Mengirim pesan melalui API agar tersimpan sebelum dibroadcast. */
  async function send() {
    if (!value.trim()) return;
    if (!session) {
      await signIn("google");
      return;
    }
    setSending(true);
    try {
      const response = await fetch("/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message: value }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Pesan gagal dikirim.");
      setMessages((current) => [...current.filter((message) => message.id !== body.id), body].slice(-500));
      setValue("");
    } catch (error) {
      toast({ title: "Chat gagal dikirim", description: error instanceof Error ? error.message : "Coba lagi.", type: "error" });
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="glass-panel flex min-h-[620px] flex-col overflow-hidden rounded-[2rem]">
      <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4"><div className="flex items-center gap-3"><div className="flex size-10 items-center justify-center rounded-2xl bg-blue-400/15 text-blue-200"><MessageCircle className="size-5" /></div><div><p className="font-display font-semibold text-white">Ruang ngobrol</p><p className="text-[11px] text-white/35">Maksimal 500 pesan tersimpan</p></div></div><span className="flex items-center gap-2 text-[10px] font-bold text-emerald-200"><span className="size-1.5 animate-pulse rounded-full bg-emerald-300" /> ONLINE</span></div>
      <div className="flex-1 space-y-4 overflow-y-auto p-5">
        {messages.length === 0 && <div className="flex h-full flex-col items-center justify-center text-center"><MessageCircle className="size-10 text-white/15" /><p className="mt-3 text-sm text-white/45">Belum ada obrolan.</p><p className="mt-1 text-xs text-white/25">Mulai percakapan pertama di sini.</p></div>}
        {messages.map((message) => <div key={message.id} className="flex gap-3"><div className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-amber-300 to-orange-500 text-[10px] font-black text-black">{message.image ? <Image src={message.image} alt="" fill sizes="36px" className="object-cover" /> : initials(message.name)}</div><div className="max-w-[78%]"><div className="mb-1 flex items-baseline gap-2"><p className="text-xs font-bold text-white">{message.name}</p><p className="text-[10px] text-white/25">{formatDate(message.createdAt)}</p></div><div className="rounded-2xl rounded-tl-md border border-white/[0.07] bg-white/[0.05] px-3.5 py-2.5 text-sm leading-6 text-white/75">{message.message}</div></div></div>)}
        <div ref={bottomRef} />
      </div>
      <div className="border-t border-white/[0.07] p-4"><div className="flex gap-2"><Input value={value} onChange={(event) => setValue(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void send(); } }} placeholder={session ? "Tulis pesan... tekan Enter untuk kirim" : "Login untuk ikut chat"} disabled={sending} /><Button onClick={() => void send()} disabled={sending || !value.trim()} className="size-12 shrink-0 p-0">{sending ? <Loader2 className="size-4 animate-spin" /> : <ArrowUp className="size-4" />}</Button></div></div>
    </div>
  );
}