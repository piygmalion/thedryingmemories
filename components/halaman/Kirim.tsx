import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Kaki } from "@/components/Kaki";
import { KirimArsip } from "@/components/KirimArsip";
import { situsUntuk } from "@/lib/content";
import { supabaseAktif } from "@/lib/supabase";
import { adaCatatan } from "@/lib/catatan";
import { alternatif, type Bahasa } from "@/lib/i18n";
import "./catatan.css";

export function metadataKirim(bahasa: Bahasa): Metadata {
  return bahasa === "en"
    ? {
        title: "Send a video or writing",
        description:
          "Send a short video or a piece of writing about people who have not yet recovered from the 2025 ecological flood in Aceh and Sumatra. Every submission is reviewed before it enters the citizen archive or is published in Notes.",
        alternates: alternatif(bahasa, "/kirim"),
      }
    : {
        title: "Kirim video atau tulisan",
        description:
          "Kirim video pendek atau tulisan tentang mereka yang belum pulih setelah banjir ekologis Aceh–Sumatra 2025. Setiap kiriman ditinjau dulu sebelum masuk ke arsip warga atau terbit di Catatan.",
        alternates: alternatif(bahasa, "/kirim"),
      };
}

const TEKS = {
  en: {
    judul: "Help fill the archive",
    lede: "This film is only a small portrait. Beyond its frame, many people's lives have still not recovered. Film or write about those around you who have not yet recovered: homes that have not come back, fields that still cannot be planted, daily lives that are still a struggle.",
    syarat: (m: number) => `Short videos (up to ${m} minutes), filmed by you, with consent from the people who appear in them to be filmed and shared. Writing must be your own work, in English or Indonesian; selected pieces are published in Notes.`,
    cara: "How we review",
    formulir: "Submission form",
    langkah: [
      ["You send it.", "Your submission and contact details are seen only by the curatorial team."],
      ["We review your submission.", "If we have questions or need to edit, we contact you first."],
      ["Your submission joins the archive.", "Videos appear in the citizen archive, writing is published in Notes. You can ask for it to be taken down at any time via the film's email."],
    ] as [string, string][],
  },
  id: {
    judul: "Ikut mengisi arsip",
    lede: "Film ini hanya potret kecil. Di luar bingkainya, masih banyak warga yang hidupnya belum pulih. Rekam atau tuliskan mereka yang belum pulih di sekitarmu: rumah yang belum kembali, kebun yang belum bisa ditanami, keseharian yang masih berjuang.",
    syarat: (m: number) => `Video pendek (maksimal ${m} menit), direkam sendiri, dan orang yang tampil sudah memberi izin untuk direkam dan dibagikan. Tulisan adalah karyamu sendiri; yang terpilih terbit di Catatan.`,
    cara: "Cara kami meninjau",
    formulir: "Formulir kiriman",
    langkah: [
      ["Kamu mengirim.", "Kiriman dan kontakmu hanya dilihat tim kurator."],
      ["Kami meninjau kirimanmu.", "Bila perlu bertanya atau menyunting, kami menghubungimu dulu."],
      ["Kirimanmu masuk ke arsip.", "Video tampil di arsip warga, tulisan terbit di Catatan. Kamu tetap bisa memintanya ditarik kapan saja lewat email film."],
    ] as [string, string][],
  },
};

export async function Kirim({ bahasa }: { bahasa: Bahasa }) {
  const s = situsUntuk(bahasa);
  const t = TEKS[bahasa];
  const LANGKAH = t.langkah;
  const menit = Math.round(s.ikutBergerak.batasDurasiDetik / 60);
  return (
    <>
      <Header bahasa={bahasa} aktif="/kirim" catatan={await adaCatatan()} />

      <main className="ct" id="isi" tabIndex={-1}>
        <div className="wrap ct-kirim">
          <div className="ct-kirim__kiri">
            <p className="label">{s.labelGerakan}</p>
            <h1 className="judul ct-kepala__judul">{t.judul}</h1>
            <p className="ct-kepala__lede">{t.lede}</p>
            <p className="muted">{t.syarat(menit)}</p>

            <section id="cara" className="ct-cara" aria-labelledby="judul-cara">
              <h2 id="judul-cara" className="label">{t.cara}</h2>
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
            <h2 className="judul ct-kirim__judul">{t.formulir}</h2>
            <KirimArsip bahasa={bahasa} aktif={supabaseAktif()} email={s.email} batasMB={s.ikutBergerak.batasUkuranMB} batasDetik={s.ikutBergerak.batasDurasiDetik} cara="#cara" />
          </div>
        </div>
      </main>

      <Kaki bahasa={bahasa} jalurIni="/kirim" />
    </>
  );
}
