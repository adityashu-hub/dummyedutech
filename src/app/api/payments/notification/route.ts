import { NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "crypto";
import { db } from "@/lib/db";

// Webhook Midtrans. Daftarkan URL-nya di Dashboard > Settings > Payment > Notification URL.
export async function POST(req: Request) {
  const n = await req.json().catch(() => null) as Record<string, string> | null;
  const key = process.env.MIDTRANS_SERVER_KEY ?? "";
  if (!n?.order_id || !n.signature_key || !key) return NextResponse.json({ error: "bad request" }, { status: 400 });

  const expected = createHash("sha512").update(n.order_id + n.status_code + n.gross_amount + key).digest("hex");
  const a = Buffer.from(expected), b = Buffer.from(n.signature_key);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return NextResponse.json({ error: "invalid signature" }, { status: 403 });

  const pay = await db.payment.findUnique({ where: { orderId: n.order_id } });
  if (!pay) return NextResponse.json({ ok: true });
  if (Math.round(parseFloat(n.gross_amount)) !== pay.amount) return NextResponse.json({ error: "amount mismatch" }, { status: 400 });

  const ts = n.transaction_status;
  const paid = ts === "settlement" || (ts === "capture" && n.fraud_status === "accept");
  const failed = ["deny", "cancel", "expire", "failure"].includes(ts);
  if (paid && pay.status !== "PAID") await db.payment.update({ where: { id: pay.id }, data: { status: "PAID", paidAt: new Date() } });
  else if (failed && pay.status === "PENDING") await db.payment.update({ where: { id: pay.id }, data: { status: "FAILED" } });
  return NextResponse.json({ ok: true });
}
