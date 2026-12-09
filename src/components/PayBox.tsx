"use client";
import { useState } from "react";

const rp = (n: number) => "Rp" + n.toLocaleString("id-ID");

export default function PayBox({ courseId, min, free }: { courseId: string; min: number; free: number }) {
  const [custom, setCustom] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function pay(n: number) {
    setErr(""); setBusy(true);
    const r = await fetch("/api/payments/create", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ courseId, amount: n }) });
    const d = await r.json();
    if (!r.ok) { setErr(d.error ?? "Gagal membuat pembayaran."); setBusy(false); return; }
    window.location.href = d.url;
  }

  function payCustom() {
    const n = Number(custom);
    if (!Number.isInteger(n) || n <= min) { setErr(`Isi nominal di atas ${rp(min)}, atau pilih tombol Bayar ${rp(min)}.`); return; }
    pay(n);
  }

  return (
    <div className="card">
      <h3>Buka semua video</h3>
      <p className="muted">{free} video pertama gratis. Sisanya terbuka dengan sekali bayar: {rp(min)}, atau isi sendiri nominal di atasnya.</p>
      <button className="btn" disabled={busy} onClick={() => pay(min)}>Bayar {rp(min)}</button>
      <p className="muted" style={{ marginTop: "1rem" }}>Atau isi nominal sendiri (di atas {rp(min)}):</p>
      <label htmlFor="amt" className="muted">Nominal (rupiah)</label>
      <input id="amt" inputMode="numeric" placeholder="Contoh: 40000" value={custom} onChange={(e) => setCustom(e.target.value.replace(/\D/g, ""))} />
      {err && <p className="err" role="alert">{err}</p>}
      <button className="btn ghost" disabled={busy} onClick={payCustom}>Bayar nominal ini</button>
    </div>
  );
}
