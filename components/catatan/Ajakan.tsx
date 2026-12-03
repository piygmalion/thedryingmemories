import { jalur, type Bahasa } from "@/lib/i18n";

const TEKS = {
  en: {
    label: "A citizen archive for keeping memory alive",
    judul: "Is something still unrecovered around you? Write it or film it, then send it to us.",
    isi: "Send a piece of writing or a short video about homes that have not come back, fields that still cannot be planted, or daily lives that are still a struggle. We review every submission first. Selected writing is published in Notes, under your name or anonymously.",
    tulisan: "Send writing",
    video: "Send a video",
    cara: "How we review",
  },
  id: {
    label: "Arsip Warga untuk Merawat Ingatan",
    judul: "Ada yang belum pulih di sekitarmu? Tulis atau rekam, lalu kirimkan.",
    isi: "Kirim tulisan atau video pendek tentang rumah yang belum kembali, kebun yang belum bisa ditanami, atau keseharian yang masih berjuang. Setiap kiriman kami tinjau dulu. Tulisan yang terpilih terbit di Catatan, dengan namamu atau tanpa nama.",
    tulisan: "Kirim tulisan",
    video: "Kirim video",
    cara: "Cara kami meninjau",
  },
};

/** Ajakan mengirim video ke arsip warga, di bawah laman Catatan. */
export function Ajakan({ bahasa, ringkas = false }: { bahasa: Bahasa; ringkas?: boolean }) {
  const t = TEKS[bahasa];
  return (
    <section className="section dark on-dark ct-ajak" aria-labelledby="judul-ajak">
      <div className="wrap ct-ajak__in">
        <div className="ct-ajak__kiri">
          {!ringkas && <p className="label">{t.label}</p>}
          <h2 id="judul-ajak" className="judul h3">{t.judul}</h2>
        </div>
        <div className="ct-ajak__kanan">
          {!ringkas && <p>{t.isi}</p>}
          <div className="btn-row">
            <a className="btn btn--solid" href={jalur(bahasa, "/kirim?jenis=tulisan")}>{t.tulisan}</a>
            <a className="btn" href={jalur(bahasa, "/kirim")}>{t.video}</a>
            {!ringkas && <a className="btn" href={jalur(bahasa, "/kirim#cara")}>{t.cara}</a>}
          </div>
        </div>
      </div>
    </section>
  );
}
