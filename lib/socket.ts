import type { Server as SocketServer } from "socket.io";
import { io, type Socket } from "socket.io-client";

declare global {
  // eslint-disable-next-line no-var
  var __snaplamIO: SocketServer | undefined;
  // eslint-disable-next-line no-var
  var __snaplamClient: Socket | undefined;
}

/** Mengambil Socket.IO server yang dipasang oleh custom Next server. */
export function getSocketServer() {
  return globalThis.__snaplamIO;
}

/** Menyiarkan event realtime ke semua user yang sedang online. */
export function broadcast(event: string, payload: unknown) {
  getSocketServer()?.emit(event, payload);
}

/** Membuat satu koneksi Socket.IO browser yang dipakai ulang di semua halaman. */
export function getSocket() {
  if (typeof window === "undefined") return undefined;
  if (!globalThis.__snaplamClient) {
    globalThis.__snaplamClient = io({
      path: "/socket.io",
      transports: ["websocket", "polling"]
    });
  }
  return globalThis.__snaplamClient;
}