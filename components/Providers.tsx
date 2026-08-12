"use client";

import { SessionProvider } from "next-auth/react";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ToastProvider } from "@/components/Toast";
import { RealtimeBridge } from "@/components/RealtimeBridge";

/** Menggabungkan provider session, tema, toast, dan Socket.IO aplikasi. */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ThemeProvider>
        <ToastProvider>
          <RealtimeBridge />
          {children}
        </ToastProvider>
      </ThemeProvider>
    </SessionProvider>
  );
}