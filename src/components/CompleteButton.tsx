"use client";
import { useState } from "react";

export default function CompleteButton({ lessonId, done }: { lessonId: string; done: boolean }) {
  const [ok, setOk] = useState(done);
  const [err, setErr] = useState("");
  async function mark() {
    const r = await fetch("/api/progress", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lessonId }) });
    if (r.ok) setOk(true); else setErr("Gagal menyimpan progres. Coba lagi.");
  }
  return (<><button className="btn" onClick={mark} disabled={ok}>{ok ? "Selesai ✓" : "Tandai selesai"}</button>{err && <span className="err" role="alert">{err}</span>}</>);
}
