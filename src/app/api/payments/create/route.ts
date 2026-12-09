import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { z } from "zod";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { MIN_PAYMENT } from "@/lib/config";
import { snap } from "@/lib/midtrans";

const schema = z.object({ courseId: z.string(), amount: z.number().int().min(MIN_PAYMENT).max(100_000_000) });

export async function POST(req: Request) {
  const uid = await currentUserId();
  if (!uid) return NextResponse.json({ error: "Masuk dulu." }, { status: 401 });
  const p = schema.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: `Nominal minimal Rp${MIN_PAYMENT.toLocaleString("id-ID")}.` }, { status: 400 });
  const [user, course] = await Promise.all([
    db.user.findUnique({ where: { id: uid } }),
    db.course.findUnique({ where: { id: p.data.courseId } }),
  ]);
  if (!user || !course) return NextResponse.json({ error: "Data tidak ditemukan." }, { status: 404 });

  const orderId = `BK-${Date.now()}-${randomBytes(3).toString("hex")}`;
  await db.payment.create({ data: { orderId, userId: uid, courseId: course.id, amount: p.data.amount } });
  try {
    const tx = await snap.createTransaction({
      transaction_details: { order_id: orderId, gross_amount: p.data.amount },
      customer_details: { first_name: user.name, email: user.email },
      item_details: [{ id: course.id, price: p.data.amount, quantity: 1, name: course.title.slice(0, 50) }],
    });
    return NextResponse.json({ url: tx.redirect_url as string });
  } catch {
    await db.payment.update({ where: { orderId }, data: { status: "FAILED" } });
    return NextResponse.json({ error: "Gagal membuat pembayaran. Coba lagi." }, { status: 502 });
  }
}
