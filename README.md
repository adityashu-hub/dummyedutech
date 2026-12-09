# BelajarKita

Platform belajar SMA berbasis video. Tiga video pertama gratis, lalu pengguna membayar sekali dengan nominal bebas, minimal Rp25.000 (`MIN_PAYMENT`). Dilengkapi kuis, rangkuman, dan sertifikat yang bisa diverifikasi publik.

**Stack:** Next.js 14 (App Router, TypeScript) · PostgreSQL + Prisma · Auth.js (email dan kata sandi) · Midtrans Snap (QRIS, e-wallet, transfer).

## Fitur yang sudah ada

- Daftar, masuk, keluar
- Kelas, daftar video, penguncian akses di server (video ke-4 dan seterusnya butuh pembayaran lunas)
- Pembayaran Rp25.000 atau nominal sendiri di atasnya (server menolak di bawah minimum), webhook Midtrans dengan verifikasi signature dan pencocokan nominal
- Progres belajar, kuis dengan penilaian di server (kunci jawaban tidak dikirim ke browser)
- Sertifikat setelah semua video selesai dan skor minimal 75%, dengan halaman verifikasi publik `/sertifikat/KODE`

## Menjalankan di lokal

```bash
npm install
cp .env.example .env        # isi DATABASE_URL, NEXTAUTH_SECRET, kunci Midtrans Sandbox
npm run db:push             # buat tabel
npm run db:seed             # isi contoh kelas Aljabar
npm run dev                 # http://localhost:3000
```

## Mengunggah ke GitHub

```bash
git init && git add . && git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/USERNAME/belajarkita.git
git push -u origin main
```

## Deploy (contoh: Vercel + Neon)

1. Buat database PostgreSQL (Neon, Supabase, dll.) dan salin `DATABASE_URL`.
2. Import repo di Vercel, isi semua variabel dari `.env.example`. Set `NEXTAUTH_URL` ke domain produksi.
3. Jalankan sekali dari lokal: `DATABASE_URL="..." npm run db:push && npm run db:seed`.
4. Di dashboard Midtrans, isi **Notification URL**: `https://DOMAIN-KAMU/api/payments/notification`.
5. Uji dengan Sandbox sebelum mengubah `MIDTRANS_IS_PRODUCTION` ke `true`.

## Video

Isi kolom `videoUrl` di tabel `Lesson`. Untuk produksi, pakai layanan video terkelola (Cloudflare Stream, Bunny Stream, Mux) atau object storage + CDN dengan tautan bertanda tangan. Pemutar saat ini memakai `<video>` HTML5; untuk HLS tambahkan hls.js.

## Belum ada (langkah berikutnya)

- Panel admin untuk unggah video, soal, dan rangkuman (sementara lewat seed atau database)
- Marketplace guru les (verifikasi, jadwal, komisi) dan persetujuan orang tua untuk siswa di bawah umur
- Reset kata sandi dan verifikasi email, pembatasan percobaan masuk (rate limit)
- Jalur keringanan atau beasiswa bagi siswa yang tidak mampu
- Pengujian otomatis

## Sebelum rilis publik

- Kebijakan privasi dan syarat layanan, kepatuhan UU Pelindungan Data Pribadi (data anak), pendaftaran PSE
- Konsultasi legal dan pajak untuk pembayaran dan komisi
- Uji alur bayar penuh di Sandbox Midtrans, termasuk notifikasi gagal dan kedaluwarsa
