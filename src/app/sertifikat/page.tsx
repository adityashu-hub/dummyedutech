import { notFound } from "next/navigation";
import { db } from "@/lib/db";
export const dynamic = "force-dynamic";

// Halaman publik untuk verifikasi keaslian sertifikat.
export default async function CertPage({ searchParams }: { searchParams: { code?: string } }) {
  const c = await db.certificate.findUnique({ where: { code: searchParams.code ?? "" }, include: { user: true, course: true } });
  if (!c) notFound();
  return (
    <div className="cert">
      <h1>Sertifikat Penyelesaian</h1>
      <p className="muted">Diberikan kepada</p>
      <h2>{c.user.name}</h2>
      <p>telah menyelesaikan materi <b>{c.course.title}</b></p>
      <p className="muted">Kode verifikasi: {c.code} · {c.issuedAt.toLocaleDateString("id-ID")}</p>
      <p className="muted">Sertifikat penyelesaian belajar, bukan ijazah.</p>
    </div>
  );
}
