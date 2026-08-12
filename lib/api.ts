export type Platform =
  | "TikTok"
  | "YouTube"
  | "Instagram"
  | "CapCut"
  | "Facebook"
  | "Pinterest"
  | "SnackVideo"
  | "Spotify"
  | "Terabox";

export type DownloadApiResult = {
  platform: Platform;
  title?: string;
  thumbnail?: string;
  downloadUrl?: string;
  raw?: unknown;
};

const ENDPOINTS: Record<Platform, { url: string; query: "url" | "q" }> = {
  TikTok: { url: "https://api.ikyyxd.my.id/download/tiktokv3", query: "url" },
  Instagram: { url: "https://api.ikyyxd.my.id/download/igv2", query: "url" },
  YouTube: { url: "https://api.ikyyxd.my.id/download/ytmp4", query: "q" },
  CapCut: { url: "https://api.ikyyxd.my.id/download/capcut", query: "url" },
  Facebook: { url: "https://api.ikyyxd.my.id/download/facebook", query: "url" },
  Spotify: { url: "https://api.ikyyxd.my.id/download/spotifydl", query: "url" },
  Terabox: { url: "https://api.ikyyxd.my.id/download/terabox", query: "url" },
  Pinterest: { url: "https://api.ikyyxd.my.id/download/pinterest", query: "url" },
  SnackVideo: { url: "https://api.ikyyxd.my.id/download/snackvideo", query: "url" }
};

/** Mendeteksi platform downloader berdasarkan hostname URL. */
export function detectPlatform(value: string): Platform | null {
  try {
    const host = new URL(value).hostname.toLowerCase().replace(/^www\./, "");
    if (host.includes("tiktok")) return "TikTok";
    if (host.includes("youtube") || host === "youtu.be") return "YouTube";
    if (host.includes("instagram")) return "Instagram";
    if (host.includes("capcut")) return "CapCut";
    if (host.includes("facebook") || host === "fb.watch") return "Facebook";
    if (host.includes("pinterest") || host === "pin.it") return "Pinterest";
    if (host.includes("snackvideo")) return "SnackVideo";
    if (host.includes("spotify")) return "Spotify";
    if (host.includes("terabox")) return "Terabox";
    return null;
  } catch {
    return null;
  }
}

/** Mencari URL media dari respons API yang formatnya dapat berbeda-beda. */
function findMediaUrl(value: unknown): string | undefined {
  if (typeof value === "string" && /^https?:\/\//i.test(value)) return value;
  if (!value || typeof value !== "object") return undefined;
  const record = value as Record<string, unknown>;
  const preferredKeys = ["download", "downloadUrl", "url", "video", "videoUrl", "link", "nowm", "mp4"];
  for (const key of preferredKeys) {
    const found = findMediaUrl(record[key]);
    if (found) return found;
  }
  for (const child of Object.values(record)) {
    const found = findMediaUrl(child);
    if (found) return found;
  }
  return undefined;
}

/** Mengambil judul dari respons API downloader. */
function findText(value: unknown, keys: string[]): string | undefined {
  if (!value || typeof value !== "object") return undefined;
  const record = value as Record<string, unknown>;
  for (const key of keys) {
    if (typeof record[key] === "string" && record[key]) return record[key] as string;
  }
  for (const child of Object.values(record)) {
    const found: string | undefined = findText(child, keys);
    if (found) return found;
  }
  return undefined;
}

/** Memanggil API pihak ketiga dengan deteksi platform dan batas waktu 25 detik. */
export async function downloadFromUrl(value: string): Promise<DownloadApiResult> {
  const platform = detectPlatform(value);
  if (!platform) throw new Error("URL belum didukung. Gunakan salah satu dari 9 platform SnapLam.");
  const endpoint = ENDPOINTS[platform];
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25_000);
  try {
    const query = `${endpoint.query}=${encodeURIComponent(value)}`;
    const response = await fetch(`${endpoint.url}?${query}`, {
      signal: controller.signal,
      headers: { accept: "application/json" },
      cache: "no-store"
    });
    if (!response.ok) throw new Error(`Provider mengembalikan status ${response.status}.`);
    const body = (await response.json()) as unknown;
    const record = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
    if (record.success === false || record.status === false || record.error) {
      throw new Error(String(record.message || record.error || "Media tidak bisa diambil."));
    }
    return {
      platform,
      title: findText(body, ["title", "caption", "name"]),
      thumbnail: findText(body, ["thumbnail", "thumb", "cover", "image"]),
      downloadUrl: findMediaUrl(body),
      raw: body
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("Provider terlalu lama merespons. Coba lagi sebentar.");
    }
    throw error instanceof Error ? error : new Error("Download gagal diproses.");
  } finally {
    clearTimeout(timeout);
  }
}