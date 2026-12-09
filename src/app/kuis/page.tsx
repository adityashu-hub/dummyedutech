import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { PASS_PERCENT } from "@/lib/config";
import QuizForm from "@/components/QuizForm";
export const dynamic = "force-dynamic";

export default async function QuizPage({ searchParams }: { searchParams: { slug?: string } }) {
  const uid = await currentUserId();
  if (!uid) redirect("/masuk");
  const course = await db.course.findUnique({ where: { slug: searchParams.slug ?? "" } });
  if (!course) notFound();
  // Kunci jawaban sengaja tidak dikirim ke browser.
  const questions = await db.question.findMany({ where: { courseId: course.id }, orderBy: { id: "asc" }, select: { id: true, text: true, options: true } });
  return (
    <>
      <h1>Kuis {course.title}</h1>
      <p className="muted">Lulus minimal {PASS_PERCENT}% dan semua video selesai untuk mendapat sertifikat.</p>
      <QuizForm courseId={course.id} questions={questions} />
    </>
  );
}
