import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { hasPaid, isFree } from "@/lib/access";
import { FREE_LESSONS, MIN_PAYMENT, rupiah } from "@/lib/config";
import PayBox from "@/components/PayBox";
export const dynamic = "force-dynamic";

export default async function CoursePage({ searchParams }: { searchParams: { slug?: string } }) {
  const course = await db.course.findUnique({ where: { slug: searchParams.slug ?? "" }, include: { lessons: { orderBy: { order: "asc" } } } });
  if (!course) notFound();
  const uid = await currentUserId();
  const paid = uid ? await hasPaid(uid, course.id) : false;
  const done = uid ? new Set((await db.lessonProgress.findMany({ where: { userId: uid, lesson: { courseId: course.id } }, select: { lessonId: true } })).map((p) => p.lessonId)) : new Set<string>();
  const cert = uid ? await db.certificate.findUnique({ where: { userId_courseId: { userId: uid, courseId: course.id } } }) : null;
  const locked = !paid && course.lessons.some((l) => !isFree(l.order));

  return (
    <>
      <h1>{course.title}</h1>
      <p className="muted">{course.description}</p>
      {!uid && <p><Link href="/masuk">Masuk</Link> untuk mulai belajar dan menyimpan progres.</p>}
      {uid && locked && <PayBox courseId={course.id} min={MIN_PAYMENT} free={FREE_LESSONS} />}
      {uid && paid && <p className="card">Akses penuh terbuka. Selamat belajar.</p>}
      <h2>Video</h2>
      {course.lessons.map((l) => {
        const open = uid && (isFree(l.order) || paid);
        return (
          <div className="card row" key={l.id}>
            <div><h3>{l.order}. {l.title}</h3><p className="muted">{Math.ceil(l.durationSec / 60)} menit{!isFree(l.order) && !paid ? " · terkunci" : ""}</p></div>
            {open ? <Link className="btn ghost" href={`/belajar?id=${l.id}`}>{done.has(l.id) ? "Tonton lagi" : "Tonton"}</Link> : <span className="muted">{isFree(l.order) ? "Masuk dulu" : "Terkunci"}</span>}
          </div>
        );
      })}
      <h2>Kuis dan sertifikat</h2>
      <p><Link className="btn" href={`/kuis?slug=${course.slug}`}>Kerjakan kuis</Link></p>
      {cert && <p>Sertifikatmu: <Link href={`/sertifikat?code=${cert.code}`}>{cert.code}</Link></p>}
    </>
  );
}
