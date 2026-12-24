import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Kaki } from "@/components/Kaki";
import { ArsipDaftar } from "@/components/ArsipDaftar";
import { ambilArsipWarga } from "@/lib/content";
import { adaCatatan } from "@/lib/catatan";
import { alternatif, jalur, type Bahasa } from "@/lib/i18n";
import "./catatan.css";

const TEKS = {
  en: {
    judul: "Citizen archive",
    deskripsi: "Short videos from people in Aceh and Sumatra about the floods and the lives that have not yet recovered. Every video is reviewed before it is shown.",
    lede: "Short videos from people living with the floods in Aceh and Sumatra. Every video is reviewed before it is shown.",
    bahasaCerita: "Captions are in Indonesian.",
    jumlah: (n: number) => (n === 1 ? "1 video" : `${n} videos`),
    kirim: "Send a video",
    kosong: "No videos have been published yet. Yours could be the first.",
  },
  id: {
    judul: "Arsip warga",
    deskripsi: "Video pendek dari warga Aceh dan Sumatra tentang banjir dan kehidupan yang belum pulih. Setiap video ditinjau sebelum tampil.",
    lede: "Video pendek dari warga yang hidup bersama banjir di Aceh dan Sumatra. Setiap video ditinjau sebelum tampil.",
    bahasaCerita: "",
    jumlah: (n: number) => `${n} video`,
    kirim: "Kirim video",
    kosong: "Belum ada video yang tayang. Videomu bisa jadi yang pertama.",
  },
};

export function metadataArsip(bahasa: Bahasa): Metadata {
  const t = TEKS[bahasa];
  return { title: t.judul, description: t.deskripsi, alternates: alternatif(bahasa, "/arsip") };
}

export async function Arsip({ bahasa }: { bahasa: Bahasa }) {
  const t = TEKS[bahasa];
  const arsip = await ambilArsipWarga();
  return (
    <>
      <Header bahasa={bahasa} aktif="/arsip" catatan={await adaCatatan()} />
      <main className="ct" id="isi" tabIndex={-1}>
        <div className="wrap ct-arsipwarga">
          <div className="ct-arsipwarga__kepala">
            <h1 className="judul ct-arsipwarga__judul">{t.judul}</h1>
            <p className="ct-kepala__lede">{t.lede} {t.bahasaCerita}</p>
            <div className="btn-row"><a className="btn btn--solid" href={jalur(bahasa, "/kirim")}>{t.kirim}</a></div>
          </div>
          {arsip.length > 0 ? (
            <>
              <p className="label">{t.jumlah(arsip.length)}</p>
              <ArsipDaftar arsip={arsip} bahasa={bahasa} />
            </>
          ) : (
            <p className="empty">{t.kosong}</p>
          )}
        </div>
      </main>
      <Kaki bahasa={bahasa} jalurIni="/arsip" />
    </>
  );
}
