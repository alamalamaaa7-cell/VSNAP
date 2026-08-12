import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authOptions, isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { broadcast } from "@/lib/socket";

const broadcastSchema = z.object({ message: z.string().trim().min(1).max(500) });

/** Mengirim broadcast admin ke seluruh user online dan menyimpannya. */
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user || !isAdmin(session.user)) {
    return NextResponse.json({ error: "Akses admin diperlukan." }, { status: 403 });
  }
  const parsed = broadcastSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Isi broadcast wajib diisi." }, { status: 400 });
  }
  const item = await prisma.broadcast.create({
    data: { adminId: session.user.id, message: parsed.data.message }
  });
  const payload = { ...item, createdAt: item.createdAt.toISOString() };
  broadcast("broadcast:new", payload);
  return NextResponse.json(payload, { status: 201 });
}