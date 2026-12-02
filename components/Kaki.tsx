import { Ikon } from "./Ikon";
import { SalinSurel } from "./SalinSurel";
import { situs as s } from "@/lib/content";
import { adaCatatan } from "@/lib/catatan";

/** Kaki halaman gelap, dipakai di beranda dan halaman press kit. */
export async function Kaki() {
  const ada = await adaCatatan();
  return (
  <footer id="kontak" className="kaki on-dark">
    <span className="kaki__hantu display" aria-hidden="true">Ingatan</span>
    <div className="wrap kaki__in">
      <div className="kaki__atas">
        <a className="kaki__unduh" href="/press-kit">
          <Ikon nama="download" ukuran={18} /> Press kit: unduh foto, poster, dan logo
        </a>
        <ul className="kaki__daftar">
          <li><a href={s.instagram} target="_blank" rel="noopener">Instagram film</a></li>
          <li><a href={s.inisiator.instagram} target="_blank" rel="noopener">Instagram {s.inisiator.nama}</a></li>
        </ul>
        <ul className="kaki__daftar kaki__daftar--kanan">
          <li><a href="/#teaser">Teaser</a></li>
          <li><a href="/#tentang">Tentang</a></li>
          <li><a href="/#tim">Tim</a></li>
          <li><a href="/#pendukung">Pendukung</a></li>
          <li><a href="/#bergerak">Ikut bergerak</a></li>
          <li><a href="/#tonton">Tonton</a></li>
          {ada && <li><a href="/catatan">Catatan</a></li>}
          <li><a href="/press-kit">Press kit</a></li>
        </ul>
      </div>
      <div className="kaki__tengah">
        <p className="kaki__ajak">Tulis kepada kami</p>
        <a className="judul kaki__surel" href={`mailto:${s.email}`}>
          <span>{s.email.split("@")[0]}</span><span>@{s.email.split("@")[1]}</span>
        </a>
        <SalinSurel surel={s.email} />
      </div>
      <div className="kaki__bawah">
        <span>© 2026 {s.judul}. {s.labelGerakan}.</span>
        <a className="kaki__hs" href={s.inisiator.instagram} target="_blank" rel="noopener">
          Sebuah inisiatif <span className="logo-mask kaki__hs-logo" style={{ "--logo": "url(/assets/mitra/humansight.png)", aspectRatio: "1000 / 107" } as React.CSSProperties} role="img" aria-label={s.inisiator.nama} />
        </a>
      </div>
    </div>
  </footer>
  );
}
