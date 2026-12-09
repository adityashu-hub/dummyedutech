# BelajarKita

Platform belajar SMA berbasis video. Tiga video pertama gratis, lalu pengguna membayar Rp25.000 atau nominal sendiri di atasnya (`MIN_PAYMENT`). Dilengkapi kuis, rangkuman, dan sertifikat yang bisa diverifikasi publik.

**Stack:** Next.js 14 (App Router, TypeScript) · PostgreSQL + Prisma · login email dan kata sandi (cookie sesi bertanda tangan, `jose`) · Midtrans Snap.

## Fitur

- Daftar, masuk, keluar
- Penguncian akses di server: video ke-4 dan seterusnya butuh pembayaran lunas
- Pembayaran Rp25.000 atau nominal sendiri di atasnya. Webhook Midtrans memverifikasi signature dan nominal.
- Progres belajar, kuis dinilai di server (kunci jawaban tidak dikirim ke browser)
- Sertifikat setelah semua video selesai dan skor minimal 75%, verifikasi publik di `/sertifikat?code=KODE`

## Halaman

`/` daftar kelas · `/kelas?slug=aljabar-kelas-10` · `/belajar?id=...` · `/kuis?slug=...` · `/sertifikat?code=...` · `/masuk`

## Menjalankan di lokal

```bash
npm install
cp .env.example .env      # isi DATABASE_URL, AUTH_SECRET, kunci Midtrans Sandbox
npm run db:push
npm run db:seed
npm run dev               # http://localhost:3000
```

## Deploy (Vercel + Neon)

1. Buat database PostgreSQL (Neon, Supabase, dll.), salin `DATABASE_URL`.
2. Di Vercel, import repo ini dan isi variabel dari `.env.example`.
3. Dari komputer, sekali saja: `DATABASE_URL="..." npm run db:push` lalu `npm run db:seed`.
4. Di dashboard Midtrans isi Notification URL: `https://DOMAIN-KAMU/api/payments/notification`.
5. Uji di Sandbox sebelum `MIDTRANS_IS_PRODUCTION` diubah ke `true`.

## Video

Isi kolom `videoUrl` tabel `Lesson`. Untuk produksi pakai layanan video terkelola (Cloudflare Stream, Bunny Stream, Mux) atau object storage + CDN.

## Belum ada

Panel admin, marketplace guru, persetujuan orang tua, reset kata sandi, verifikasi email, rate limit login, jalur keringanan biaya, tes otomatis.

## Sebelum rilis publik

Kebijakan privasi dan syarat layanan, kepatuhan UU Pelindungan Data Pribadi (data anak), pendaftaran PSE, konsultasi legal dan pajak, uji alur bayar penuh di Sandbox.
