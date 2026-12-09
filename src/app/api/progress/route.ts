import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { hasPaid, isFree } from "@/lib/access";

export async function POST(req: Request) {
  const uid = await currentUserId();
  if (!uid) return NextResponse.json({ error: "Masuk dulu." }, { status: 401 });
  const { lessonId } = (await req.json().catch(() => ({}))) as { lessonId?: string };
  const lesson = lessonId ? await db.lesson.findUnique({ where: { id: lessonId } }) : null;
  if (!lesson) return NextResponse.json({ error: "Video tidak ditemukan." }, { status: 404 });
  if (!isFree(lesson.order) && !(await hasPaid(uid, lesson.courseId)))
    return NextResponse.json({ error: "Buka akses dulu." }, { status: 402 });
  await db.lessonProgress.upsert({
    where: { userId_lessonId: { userId: uid, lessonId: lesson.id } },
    update: {}, create: { userId: uid, lessonId: lesson.id },
  });
  return NextResponse.json({ ok: true });
}
