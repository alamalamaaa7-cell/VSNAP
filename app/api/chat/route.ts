import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { broadcast } from "@/lib/socket";

const messageSchema = z.object({ message: z.string().trim().min(1).max(500) });

/** Mengambil 500 pesan chat global terbaru dalam urutan percakapan. */
export async function GET() {
  const messages = await prisma.chatMessage.findMany({
    take: 500,
    orderBy: { createdAt: "desc" }
  });
  return NextResponse.json(messages.reverse());
}

/** Menyimpan pesan baru, menjaga batas 500 pesan, lalu menyiarkannya. */
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Login diperlukan untuk mengirim chat." }, { status: 401 });
  }
  const parsed = messageSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Pesan harus berisi 1-500 karakter." }, { status: 400 });
  }
  const message = await prisma.chatMessage.create({
    data: {
      userId: session.user.id,
      name: session.user.name || session.user.email || "User SnapLam",
      image: session.user.image,
      message: parsed.data.message
    }
  });
  const total = await prisma.chatMessage.count();
  if (total > 500) {
    const oldMessages = await prisma.chatMessage.findMany({
      take: total - 500,
      orderBy: { createdAt: "asc" },
      select: { id: true }
    });
    await prisma.chatMessage.deleteMany({ where: { id: { in: oldMessages.map((item: { id: string }) => item.id) } } });
  }
  const payload = { ...message, createdAt: message.createdAt.toISOString() };
  broadcast("chat:new", payload);
  return NextResponse.json(payload, { status: 201 });
}