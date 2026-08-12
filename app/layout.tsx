import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const poppins = Poppins({ subsets: ["latin"], variable: "--font-poppins", weight: ["500", "600", "700"], display: "swap" });

export const metadata: Metadata = {
  title: "SnapLam — Downloader",
  description: "Universal realtime downloader untuk platform favoritmu."
};

/** Root layout yang memasang font, provider, dan shell global aplikasi. */
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id" data-theme="ash"><body className={`${inter.variable} ${poppins.variable}`}><Providers>{children}</Providers></body></html>;
}