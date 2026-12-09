import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { hasPaid, isFree } from "@/lib/access";
import CompleteButton from "@/components/CompleteButton";
export const dynamic = "force-dynamic";

export default async function LessonPage({ searchParams }: { searchParams: { id?: string } }) {
  const lesson = await db.lesson.findUnique({ where: { id: searchParams.id ?? "" }, include: { course: true } });
  if (!lesson) notFound();
  const uid = await currentUserId();
  if (!uid) redirect("/masuk");
  if (!isFree(lesson.order) && !(await hasPaid(uid, lesson.courseId))) redirect(`/kelas?slug=${lesson.course.slug}`);
  const done = !!(await db.lessonProgress.findUnique({ where: { userId_lessonId: { userId: uid, lessonId: lesson.id } } }));
  const next = await db.lesson.findFirst({ where: { courseId: lesson.courseId, order: lesson.order + 1 } });

  return (
    <>
      <p><Link href={`/kelas?slug=${lesson.course.slug}`}>← {lesson.course.title}</Link></p>
      <h1>{lesson.order}. {lesson.title}</h1>
      {lesson.videoUrl ? <video controls controlsList="nodownload" src={lesson.videoUrl} /> : <div className="ph">Video belum diunggah</div>}
      <h2>Rangkuman</h2>
      <div className="card"><pre className="sum">{lesson.summary || "Belum ada rangkuman."}</pre></div>
      <div className="row">
        <CompleteButton lessonId={lesson.id} done={done} />
        {next ? <Link className="btn ghost" href={`/belajar?id=${next.id}`}>Video berikutnya</Link> : <Link className="btn ghost" href={`/kuis?slug=${lesson.course.slug}`}>Ke kuis</Link>}
      </div>
    </>
  );
}
