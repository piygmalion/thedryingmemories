import { Ikon } from "./Ikon";
import { SalinSurel } from "./SalinSurel";
import { situsUntuk } from "@/lib/content";
import { adaCatatan } from "@/lib/catatan";
import { jalur, jalurDasar, type Bahasa } from "@/lib/i18n";

const TEKS = {
  en: {
    unduh: "Press kit: download photos, posters and logos",
    igFilm: "Film on Instagram",
    ig: "on Instagram",
    tulis: "Write to us",
    inisiatif: "An initiative of",
    bahasaLain: "Baca dalam Bahasa Indonesia",
    tautan: [["/#teaser", "Teaser"], ["/#tentang", "About"], ["/#tim", "Team"], ["/#pendukung", "Supporters"], ["/#bergerak", "Take part"], ["/arsip", "Citizen archive"], ["/#tonton", "Screenings"], ["/catatan", "Notes"], ["/press-kit", "Press kit"]],
  },
  id: {
    unduh: "Press kit: unduh foto, poster, dan logo",
    igFilm: "Instagram film",
    ig: "",
    tulis: "Tulis kepada kami",
    inisiatif: "Sebuah inisiatif",
    bahasaLain: "Read in English",
    tautan: [["/#teaser", "Teaser"], ["/#tentang", "Tentang"], ["/#tim", "Tim"], ["/#pendukung", "Pendukung"], ["/#bergerak", "Ikut bergerak"], ["/arsip", "Arsip warga"], ["/#tonton", "Tonton"], ["/catatan", "Catatan"], ["/press-kit", "Press kit"]],
  },
} as const;

/** Kaki halaman gelap, dipakai di semua halaman publik. `jalurIni` = jalur halaman ini tanpa awalan bahasa. */
export async function Kaki({ bahasa, jalurIni = "/" }: { bahasa: Bahasa; jalurIni?: string }) {
  const ada = await adaCatatan();
  const s = situsUntuk(bahasa);
  const t = TEKS[bahasa];
  const lain: Bahasa = bahasa === "en" ? "id" : "en";
  return (
  <footer id="kontak" className="kaki on-dark">
    <span className="kaki__hantu display" aria-hidden="true">{bahasa === "en" ? "Memory" : "Ingatan"}</span>
    <div className="wrap kaki__in">
      <div className="kaki__atas">
        <a className="kaki__unduh" href={jalur(bahasa, "/press-kit")}>
          <Ikon nama="download" ukuran={18} /> {t.unduh}
        </a>
        <ul className="kaki__daftar">
          <li><a href={s.instagram} target="_blank" rel="noopener">{t.igFilm}</a></li>
          <li><a href={s.inisiator.instagram} target="_blank" rel="noopener">{bahasa === "en" ? `${s.inisiator.nama} ${t.ig}` : `Instagram ${s.inisiator.nama}`}</a></li>
          <li><a href={jalur(lain, jalurDasar(jalurIni))} hrefLang={lain} lang={lain}>{t.bahasaLain}</a></li>
        </ul>
        <ul className="kaki__daftar kaki__daftar--kanan">
          {t.tautan.filter(([href]) => ada || href !== "/catatan").map(([href, label]) => (
            <li key={href}><a href={jalur(bahasa, href)}>{label}</a></li>
          ))}
        </ul>
      </div>
      <div className="kaki__tengah">
        <p className="kaki__ajak">{t.tulis}</p>
        <a className="judul kaki__surel" href={`mailto:${s.email}`}>
          <span>{s.email.split("@")[0]}</span><span>@{s.email.split("@")[1]}</span>
        </a>
        <SalinSurel surel={s.email} bahasa={bahasa} />
      </div>
      <div className="kaki__bawah">
        <span>© 2026 {s.judul}. {s.labelGerakan}.</span>
        <a className="kaki__hs" href={s.inisiator.instagram} target="_blank" rel="noopener">
          {t.inisiatif} <span className="logo-mask kaki__hs-logo" style={{ "--logo": "url(/assets/mitra/humansight.png)", aspectRatio: "1000 / 107" } as React.CSSProperties} role="img" aria-label={s.inisiator.nama} />
        </a>
      </div>
    </div>
  </footer>
  );
}
