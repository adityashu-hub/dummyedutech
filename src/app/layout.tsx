import type { Metadata } from "next";
import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";
import { currentUserId } from "@/lib/auth";
import "./globals.css";

const head = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-head" });
export const metadata: Metadata = {
  title: "BelajarKita: belajar SMA lewat video",
  description: "Video belajar SMA singkat sesuai kurikulum. Coba 3 video gratis, lalu bayar sesuai kemampuan mulai Rp25.000.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const uid = await currentUserId();
  return (
    <html lang="id" className={head.variable}>
      <body>
        <header className="wrap">
          <Link href="/" className="brand">Belajar<span>Kita</span></Link>
          {uid ? <form action="/api/logout" method="post"><button className="btn ghost">Keluar</button></form> : <Link href="/masuk">Masuk</Link>}
        </header>
        <main className="wrap">{children}</main>
      </body>
    </html>
  );
}
