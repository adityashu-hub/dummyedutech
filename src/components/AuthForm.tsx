"use client";
import { useState } from "react";

export default function AuthForm() {
  const [mode, setMode] = useState<"masuk" | "daftar">("masuk");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(""); setBusy(true);
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")), password = String(f.get("password"));
    if (mode === "daftar") {
      const r = await fetch("/api/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: f.get("name"), email, password }) });
      if (!r.ok) { setErr((await r.json()).error ?? "Gagal mendaftar."); setBusy(false); return; }
    }
    const res = await fetch("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
    if (!res.ok) { setErr((await res.json()).error ?? "Email atau kata sandi salah."); setBusy(false); return; }
    window.location.href = "/";
  }

  return (
    <form onSubmit={submit} className="card">
      {mode === "daftar" && (<><label htmlFor="name">Nama</label><input id="name" name="name" required minLength={2} autoComplete="name" /></>)}
      <label htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" />
      <label htmlFor="password">Kata sandi</label><input id="password" name="password" type="password" required minLength={8} autoComplete={mode === "daftar" ? "new-password" : "current-password"} />
      {err && <p className="err" role="alert">{err}</p>}
      <div className="row">
        <button className="btn" disabled={busy}>{mode === "masuk" ? "Masuk" : "Daftar"}</button>
        <button type="button" className="btn ghost" onClick={() => setMode(mode === "masuk" ? "daftar" : "masuk")}>{mode === "masuk" ? "Buat akun baru" : "Sudah punya akun"}</button>
      </div>
    </form>
  );
}
