import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { createSession } from "@/lib/auth";

const schema = z.object({ email: z.string().email(), password: z.string().min(1) });

export async function POST(req: Request) {
  if (!process.env.AUTH_SECRET) return NextResponse.json({ error: "Server belum dikonfigurasi (AUTH_SECRET kosong)." }, { status: 500 });
  const p = schema.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Email atau kata sandi salah." }, { status: 401 });
  const u = await db.user.findUnique({ where: { email: p.data.email.toLowerCase() } });
  if (!u || !(await bcrypt.compare(p.data.password, u.passwordHash))) return NextResponse.json({ error: "Email atau kata sandi salah." }, { status: 401 });
  await createSession(u.id);
  return NextResponse.json({ ok: true });
}
