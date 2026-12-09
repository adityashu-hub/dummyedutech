import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { PASS_PERCENT } from "@/lib/config";

export async function POST(req: Request) {
  const uid = await currentUserId();
  if (!uid) return NextResponse.json({ error: "Masuk dulu." }, { status: 401 });
  const { courseId, answers } = (await req.json().catch(() => ({}))) as { courseId?: string; answers?: Record<string, number> };
  if (!courseId || !answers) return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });

  const questions = await db.question.findMany({ where: { courseId }, orderBy: { id: "asc" } });
  const results = questions.map((q) => ({ id: q.id, correct: answers[q.id] === q.answerIdx, answerIdx: q.answerIdx, explanation: q.explanation }));
  const score = results.filter((r) => r.correct).length;
  const passed = questions.length > 0 && (score / questions.length) * 100 >= PASS_PERCENT;
  await db.quizAttempt.create({ data: { userId: uid, courseId, score, total: questions.length } });

  let certificate: string | null = null;
  if (passed) {
    const [total, done] = await Promise.all([
      db.lesson.count({ where: { courseId } }),
      db.lessonProgress.count({ where: { userId: uid, lesson: { courseId } } }),
    ]);
    if (done >= total) {
      const c = await db.certificate.upsert({
        where: { userId_courseId: { userId: uid, courseId } },
        update: {}, create: { code: "BK-" + randomBytes(4).toString("hex").toUpperCase(), userId: uid, courseId },
      });
      certificate = c.code;
    }
  }
  return NextResponse.json({ score, total: questions.length, passed, certificate, results });
}
