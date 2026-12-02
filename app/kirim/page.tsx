import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Kaki } from "@/components/Kaki";
import { KirimVideo } from "@/components/KirimVideo";
import { situs as s } from "@/lib/content";
import { supabaseAktif } from "@/lib/supabase";
import { adaCatatan } from "@/lib/catatan";
import "../catatan/catatan.css";

export const metadata: Metadata = {
  title: "Kirim video",
  description:
    "Kirim video pendek tentang mereka yang belum pulih setelah banjir ekologis Aceh–Sumatra 2025. Setiap kiriman ditinjau dulu sebelum masuk ke arsip warga.",
  alternates: { canonical: "/kirim" },
};

const LANGKAH: [string, string][] = [
  ["Kamu mengirim.", "Video dan kontakmu hanya dilihat tim kurator."],
  ["Kami meninjau kirimanmu.", "Bila perlu, kami menghubungimu dulu untuk bertanya."],
  ["Videomu masuk ke arsip.", "Kamu tetap bisa meminta video ditarik kapan saja lewat email film."],
];

export default function Kirim() {
  const menit = Math.round(s.ikutBergerak.batasDurasiDetik / 60);
  return (
    <>
      <Header aktif="/kirim" catatan={adaCatatan()} />

      <main className="ct">
        <div className="wrap ct-kirim">
          <div className="ct-kirim__kiri">
            <p className="label">{s.labelGerakan}</p>
            <h1 className="judul ct-kepala__judul">Kirim video</h1>
            <p className="ct-kepala__lede">
              Film ini hanya potret kecil. Di luar bingkainya, masih banyak warga yang hidupnya belum pulih. Rekam mereka yang belum pulih
              di sekitarmu: rumah yang belum kembali, kebun yang belum bisa ditanami, keseharian yang masih berjuang.
            </p>
            <p className="muted">
              Video pendek (maksimal {menit} menit), direkam sendiri, dan orang yang tampil sudah memberi izin untuk direkam dan dibagikan.
            </p>

            <section id="cara" className="ct-cara" aria-labelledby="judul-cara">
              <h2 id="judul-cara" className="label">Cara kami meninjau</h2>
              <ol>
                {LANGKAH.map(([a, b], i) => (
                  <li key={a}>
                    <span className="mono">{String(i + 1).padStart(2, "0")}</span>
                    <span><strong>{a}</strong> {b}</span>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <div className="ct-kirim__kanan">
            <h2 className="judul ct-kirim__judul">Formulir kiriman</h2>
            <KirimVideo aktif={supabaseAktif()} email={s.email} batasMB={s.ikutBergerak.batasUkuranMB} batasDetik={s.ikutBergerak.batasDurasiDetik} />
          </div>
        </div>
      </main>

      <Kaki />
    </>
  );
}
