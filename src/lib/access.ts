import { db } from "./db";
import { FREE_LESSONS } from "./config";

export const isFree = (order: number) => order <= FREE_LESSONS;

export async function hasPaid(userId: string, courseId: string) {
  const p = await db.payment.findFirst({ where: { userId, courseId, status: "PAID" }, select: { id: true } });
  return !!p;
}
