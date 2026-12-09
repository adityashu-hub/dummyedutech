import Link from "next/link";
import { db } from "@/lib/db";
import { FREE_LESSONS, MIN_PAYMENT, rupiah } from "@/lib/config";
export const dynamic = "force-dynamic";

export default async function Home() {
  const courses = await db.course.findMany({ include: { _count: { select: { lessons: true } } }, orderBy: { grade: "asc" } });
  return (
    <>
      <h1>Paham dulu, bayar sesuai kemampuan</h1>
      <p>Tonton {FREE_LESSONS} video pertama gratis. Untuk membuka seluruh materi, bayar mulai {rupiah(MIN_PAYMENT)}, boleh lebih.</p>
      <h2>Kelas tersedia</h2>
      {courses.length === 0 && <p className="muted">Belum ada kelas. Jalankan <code>npm run db:seed</code>.</p>}
      {courses.map((c) => (
        <Link key={c.id} href={`/kelas?slug=${c.slug}`} style={{ textDecoration: "none", color: "inherit" }}>
          <div className="card"><h3>{c.title}</h3><p className="muted">{c.description}</p><p className="muted">{c._count.lessons} video · Kelas {c.grade}</p></div>
        </Link>
      ))}
    </>
  );
}
