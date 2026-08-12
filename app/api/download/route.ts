import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { downloadFromUrl, detectPlatform } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { broadcast } from "@/lib/socket";

const inputSchema = z.object({ url: z.string().url().max(2000) });
const rateBuckets = new Map<string, number[]>();

/** Mengambil alamat IP dari request untuk pembatasan unduhan. */
function getIp(request: NextRequest) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

/** Mengubah log Prisma menjadi payload aman untuk browser dan Socket.IO. */
function serializeLog(log: {
  id: string;
  userId: string;
  platform: string;
  url: string;
  status: string;
  title: string | null;
  thumbnail: string | null;
  errorMessage: string | null;
  createdAt: Date;
  user?: { name: string | null; image: string | null } | null;
}) {
  return {
    ...log,
    createdAt: log.createdAt.toISOString(),
    user: log.user ? { name: log.user.name, image: log.user.image } : undefined
  };
}

/** Menjalankan provider downloader di background sambil menyiarkan status. */
async function processDownload(id: string, url: string) {
  const processing = await prisma.downloadLog.update({
    where: { id },
    data: { status: "PROCESSING" },
    include: { user: { select: { name: true, image: true } } }
  });
  broadcast("download:updated", serializeLog(processing));

  try {
    const result = await downloadFromUrl(url);
    const success = await prisma.downloadLog.update({
      where: { id },
      data: {
        status: "SUCCESS",
        title: result.title || `${result.platform} media`,
        thumbnail: result.thumbnail
      },
      include: { user: { select: { name: true, image: true } } }
    });
    broadcast("download:updated", {
      ...serializeLog(success),
      downloadUrl: result.downloadUrl
    });
  } catch (error) {
    const failed = await prisma.downloadLog.update({
      where: { id },
      data: {
        status: "FAILED",
        errorMessage: error instanceof Error ? error.message : "Download gagal."
      },
      include: { user: { select: { name: true, image: true } } }
    });
    broadcast("download:updated", serializeLog(failed));
  }
}

/** Mengambil 20 aktivitas terbaru atau seluruh log untuk admin. */
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  const all = request.nextUrl.searchParams.get("all") === "1";
  if (all && (!session?.user || session.user.role !== "ADMIN")) {
    return NextResponse.json({ error: "Akses admin diperlukan." }, { status: 403 });
  }
  const logs = await prisma.downloadLog.findMany({
    take: all ? 2000 : 20,
    orderBy: { createdAt: "desc" },
    include: { user: { select: { name: true, image: true, email: true } } }
  });
  return NextResponse.json(logs.map(serializeLog));
}

/** Membuat antrean download baru dengan rate limit 20 request per IP/5 menit. */
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Silakan login dengan Google terlebih dahulu." }, { status: 401 });
  }

  const ip = getIp(request);
  const now = Date.now();
  const recent = (rateBuckets.get(ip) || []).filter((timestamp) => now - timestamp < 5 * 60_000);
  if (recent.length >= 20) {
    return NextResponse.json({ error: "Batas 20 download per 5 menit tercapai." }, { status: 429 });
  }
  recent.push(now);
  rateBuckets.set(ip, recent);

  const parsed = inputSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Masukkan URL yang valid." }, { status: 400 });
  }
  const platform = detectPlatform(parsed.data.url);
  if (!platform) {
    return NextResponse.json({ error: "Platform belum didukung oleh SnapLam." }, { status: 400 });
  }

  const log = await prisma.downloadLog.create({
    data: {
      userId: session.user.id,
      platform,
      url: parsed.data.url,
      status: "QUEUED"
    },
    include: { user: { select: { name: true, image: true } } }
  });
  const payload = serializeLog(log);
  broadcast("download:updated", payload);
  void processDownload(log.id, parsed.data.url);
  return NextResponse.json(payload, { status: 202 });
}