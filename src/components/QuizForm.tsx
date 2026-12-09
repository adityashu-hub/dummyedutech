"use client";
import { useState } from "react";
import Link from "next/link";

type Q = { id: string; text: string; options: string[] };
type Res = { score: number; total: number; passed: boolean; certificate: string | null; results: { id: string; correct: boolean; answerIdx: number; explanation: string }[] };

export default function QuizForm({ courseId, questions }: { courseId: string; questions: Q[] }) {
  const [ans, setAns] = useState<Record<string, number>>({});
  const [res, setRes] = useState<Res | null>(null);
  const [err, setErr] = useState("");

  async function submit() {
    setErr("");
    const r = await fetch("/api/quiz/submit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ courseId, answers: ans }) });
    if (!r.ok) { setErr("Gagal mengirim jawaban. Coba lagi."); return; }
    setRes(await r.json());
  }

  return (
    <>
      {questions.map((q, qi) => {
        const r = res?.results.find((x) => x.id === q.id);
        return (
          <div className="card" key={q.id}>
            <p><b>{qi + 1}. {q.text}</b></p>
            {q.options.map((o, i) => {
              const cls = r ? (i === r.answerIdx ? "opt ok" : ans[q.id] === i ? "opt bad" : "opt") : ans[q.id] === i ? "opt on" : "opt";
              return <button key={i} className={cls} disabled={!!res} onClick={() => setAns({ ...ans, [q.id]: i })}>{o}</button>;
            })}
            {r && <p className="muted">{r.explanation}</p>}
          </div>
        );
      })}
      {err && <p className="err" role="alert">{err}</p>}
      {!res && <button className="btn" disabled={Object.keys(ans).length < questions.length} onClick={submit}>Kirim jawaban</button>}
      {res && (
        <div className="card">
          <h3>Skor {res.score}/{res.total}</h3>
          {res.certificate
            ? <p>Lulus. <Link href={`/sertifikat?code=${res.certificate}`}>Lihat sertifikat ({res.certificate})</Link></p>
            : res.passed ? <p>Nilai cukup, tetapi selesaikan semua video dulu untuk mendapat sertifikat.</p>
            : <p>Belum lulus. Tonton ulang videonya lalu coba lagi.</p>}
          <button className="btn ghost" onClick={() => { setRes(null); setAns({}); }}>Ulangi kuis</button>
        </div>
      )}
    </>
  );
}
