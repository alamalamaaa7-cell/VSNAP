"use client";

import { useEffect } from "react";
import { getSocket } from "@/lib/socket";

/** Menjembatani event Socket.IO server ke toast browser global. */
export function RealtimeBridge() {
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    const onBroadcast = (payload: { message: string }) => {
      window.dispatchEvent(new CustomEvent("snaplam:broadcast", { detail: payload }));
    };
    const onDownload = (payload: { status: string; title?: string }) => {
      if (payload.status === "SUCCESS") {
        window.dispatchEvent(new CustomEvent("snaplam:success", { detail: { title: payload.title || "Media siap diunduh." } }));
      }
    };
    socket.on("broadcast:new", onBroadcast);
    socket.on("download:updated", onDownload);
    return () => {
      socket.off("broadcast:new", onBroadcast);
      socket.off("download:updated", onDownload);
    };
  }, []);
  return null;
}