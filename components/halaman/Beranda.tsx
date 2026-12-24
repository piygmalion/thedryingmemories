import { Header } from "@/components/Header";
import { TimKartu } from "@/components/TimKartu";
import { HeroTeaser } from "@/components/HeroTeaser";
import { Preloader } from "@/components/Preloader";
import { TutupPernyataan } from "@/components/TutupPernyataan";
import { ArsipDaftar } from "@/components/ArsipDaftar";
import { KirimArsip } from "@/components/KirimArsip";
import { Ikon } from "@/components/Ikon";
import { Reveal } from "@/components/Reveal";
import { Kaki } from "@/components/Kaki";
import type { Metadata } from "next";
import { ambilArsipWarga, ambilJadwal, situsUntuk, tanggalPanjang } from "@/lib/content";
import { supabaseAktif } from "@/lib/supabase";
import { adaCatatan } from "@/lib/catatan";
import { alternatif, jalur, type Bahasa } from "@/lib/i18n";

export function metadataBeranda(bahasa: Bahasa): Metadata {
  return { alternates: alternatif(bahasa, "/") };
}

const TEKS = {
  en: {
    judul: ["The", "Drying", "Memory"] as [string, string, string],
    inisiatif: "An initiative of",
    tentang: "About the film",
    selengkapnya: "Read more",
    benang: "Three threads",
    pernyataan: "Statements from the filmmakers",
    lengkap: "Read the full statement",
    timLabel: "The film team",
    timJudul: "Co-creation",
    kru: "Production team",
    bergerak: "Take part",
    jadwal: "See screenings",
    arsip: "Citizen archive",
    semuaArsip: (n: number) => `See the full citizen archive (${n} videos)`,
    pemutaran: "Screenings",
    tonton: "Watch it together.",
    kosong1: "Screenings will be announced here. We want this film to be shown in the places where these memories live: villages, campuses, communities. Would you like to host a screening? Write to",
    adakan: "Host a screening",
    mitra: "Partners & coverage",
  },
  id: {
    judul: ["Ketika", "Ingatan", "Mengering"] as [string, string, string],
    inisiatif: "Sebuah inisiatif",
    tentang: "Tentang film",
    selengkapnya: "Baca selengkapnya",
    benang: "Tiga benang cerita",
    pernyataan: "Pernyataan tim film",
    lengkap: "Baca pernyataan lengkap",
    timLabel: "Tim film",
    timJudul: "Ko-kreasi",
    kru: "Tim produksi",
    bergerak: "Ikut bergerak",
    jadwal: "Lihat jadwal pemutaran",
    arsip: "Arsip warga",
    semuaArsip: (n: number) => `Lihat semua arsip warga (${n} video)`,
    pemutaran: "Pemutaran",
    tonton: "Tonton bersama.",
    kosong1: "Jadwal pemutaran akan diumumkan di sini. Kami ingin film ini diputar di ruang-ruang tempat ingatan itu hidup: kampung, kampus, komunitas. Ingin mengadakan pemutaran? Tulis ke",
    adakan: "Adakan pemutaran",
    mitra: "Mitra & liputan",
  },
};

/** Jumlah video terbaru di beranda; sisanya di /arsip. */
const ARSIP_BERANDA = 6;

// Arsip hidup: data jadwal dan arsip warga diperbarui tiap 10 menit (revalidate di berkas rute).
export async function Beranda({ bahasa }: { bahasa: Bahasa }) {
  const [jadwal, arsip] = await Promise.all([ambilJadwal(), ambilArsipWarga()]);
  const s = situsUntuk(bahasa);
  const t = TEKS[bahasa];
  const pita = [s.pitaBerjalan, s.labelGerakan];
  const [p1, p2, p3, ...sisa] = s.tentang.paragraf;

  return (
    <>
      <Preloader judul={s.judul} label={s.labelGerakan} />
      <Header bahasa={bahasa} catatan={await adaCatatan()} />
      <Reveal />

      <main id="isi" tabIndex={-1}>
        <HeroTeaser
          bahasa={bahasa}
          judul={t.judul}
          tigaBaris={bahasa !== "en"}
          pengantar={<>{t.inisiatif} <a href={s.inisiator.instagram} target="_blank" rel="noopener">{s.inisiator.nama}</a>. {s.info}.</>}
          tagline={s.tagline}
          kredit={s.tim.map((g) => ({ peran: g.peran, nama: g.orang.map((o) => o.nama) }))}
          teaser={s.teaser}
        />

        <div className="marquee" aria-hidden="true">
          <div className="marquee__track">
            {[...pita, ...pita, ...pita, ...pita].map((t, i) => (
              <span key={i}>{t}<img src="/assets/brand/mark-clay.svg" alt="" width={18} height={18} /></span>
            ))}
          </div>
        </div>

        <section id="tentang" className="section tentang">
          <div className="wrap tentang__grid">
            <div className="tentang__kiri" data-reveal>
              <p className="label">{t.tentang}</p>
              <div className="tentang__judulwrap">
                <div className="tentang__bidang" aria-hidden="true" />
                <h2 className="judul tentang__judul" aria-label={s.tentang.judul}>
                  {s.tentang.judulBaris.map((b) => (
                    <span key={b} className="tentang__pita" aria-hidden="true">{b}</span>
                  ))}
                </h2>
              </div>
            </div>
            <div className="tentang__kanan" data-reveal>
              <div className="tentang__panel prose">
                <p className="lede">{p1}</p>
                <p>{p2}</p>
                {p3 && <p>{p3}</p>}
                {sisa.length > 0 && (
                  <details className="more">
                    <summary className="btn">{t.selengkapnya} <Ikon nama="arrow-down" ukuran={16} /></summary>
                    <div className="prose">{sisa.map((p, i) => <p key={i}>{p}</p>)}</div>
                  </details>
                )}
              </div>
              <div className="tentang__panel tentang__panel--bawah">
                <div className="benang">
                  <p className="label">{t.benang}</p>
                  <ul>{s.tentang.benang.map((b) => <li key={b}>{b}</li>)}</ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="pernyataan" className="pernyataan on-dark" aria-label={t.pernyataan}>
          {s.pernyataanTim.map((q, i) => (
            <article className={`pernyataan__blok${i % 2 ? " pernyataan__blok--balik" : ""}`} key={q.judul}>
              <div className="pernyataan__teks">
                <h2 className="judul pernyataan__judul">{q.judul}</h2>
                <blockquote className="pernyataan__kutip"><p>“{q.teks}”</p></blockquote>
                <p className="pernyataan__nama">{q.nama}</p>
                {q.lengkap && (
                  <details className="pernyataan__lengkap">
                    <summary className="btn">{t.lengkap} <Ikon nama="arrow-down" ukuran={16} /></summary>
                    <div className="pernyataan__isi">{q.lengkap.map((t, j) => <p key={j}>{t}</p>)}<TutupPernyataan bahasa={bahasa} /></div>
                  </details>
                )}
              </div>
              <figure className="pernyataan__foto">
                <img src={q.foto.src} srcSet={`${q.foto.kecil} 800w, ${q.foto.src} 1600w`} sizes="(max-width: 900px) 100vw, 50vw" alt={q.foto.keterangan} loading="lazy" width={q.foto.lebar} height={q.foto.tinggi} />
              </figure>
            </article>
          ))}
        </section>

        <section id="tim" className="section tim">
          <div className="wrap">
            <p className="label tim__label">{t.timLabel}</p>
            <div className="tim__kepala">
              <h2 className="judul tim__judul">{t.timJudul}</h2>
              <p className="tim__pengantar">{s.proses}</p>
            </div>

            <ul className="tim__baris">
              {s.timUtama.map((o) => <TimKartu key={o.nama} o={o} />)}
            </ul>

            <div className="kru">
              <h3 className="judul kru__judul">{t.kru}</h3>
              <dl className="kru__daftar">
                {s.kru.map((k) => (
                  <div className="kru__grup" key={k.peran}>
                    <dt><span>{k.peran}</span></dt>
                    <dd><ul>{k.nama.map((n) => <li key={n}>{n}</li>)}</ul></dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section id="pendukung" className="section pendukung" aria-labelledby="pendukung-judul">
          <div className="wrap pendukung__kepala">
            <div className="pendukung__judul-wrap">
              <h2 id="pendukung-judul" className="judul pendukung__judul">
                {s.pendukung.judul.map((b) => <span key={b}>{b}</span>)}
              </h2>
            </div>
            <a className="pendukung__inisiator" href={s.inisiator.instagram} target="_blank" rel="noopener">
              <span className="logo-mask pendukung__hs" style={{ "--logo": "url(/assets/mitra/humansight.png)" } as React.CSSProperties} role="img" aria-label={s.inisiator.nama} />
            </a>
          </div>
          {/* Logo mitra dalam grid diam: satu kali tiap mitra, tanpa animasi. */}
          <ul className="wrap pendukung__grid">
            {s.pendukung.mitra.map((m) => (
              <li className="pendukung__kartu" key={m.nama}>
                {m.logo
                  ? <span className="logo-mask pendukung__logo" style={{ "--logo": `url(${m.logo})` } as React.CSSProperties} role="img" aria-label={m.nama} />
                  : <span className="merek merek--serif">{m.nama}</span>}
              </li>
            ))}
            {/* Sel kosong melengkapi baris terakhir agar garis grid tetap utuh: untuk 4 kolom, dan di ponsel hanya yang dibutuhkan 2 kolom. */}
            {Array.from({ length: (4 - (s.pendukung.mitra.length % 4)) % 4 }, (_, i) => (
              <li className={`pendukung__kartu pendukung__kartu--kosong${i >= s.pendukung.mitra.length % 2 ? " pendukung__kartu--lebar" : ""}`} key={`kosong-${i}`} aria-hidden="true" />
            ))}
          </ul>
        </section>

        <section id="ingatan" className="section ingatan" aria-labelledby="ingatan-kutip">
          <div className="wrap ingatan__grid">
            <figure className="ingatan__kiri">
              <span className="ingatan__bidang" aria-hidden="true" />
              <blockquote id="ingatan-kutip" className="judul ingatan__kutip">{s.kutipanKundera.teks}</blockquote>
              <figcaption className="ingatan__sumber">{s.kutipanKundera.sumber}</figcaption>
            </figure>
            <div className="ingatan__kanan on-dark">
              <div className="dark__tex" aria-hidden="true" />
              <p className="ingatan__pembuka">{s.pernyataan.pembuka}</p>
              <p className="judul ingatan__penutup">{s.pernyataan.penutup}</p>
              <p className="ingatan__catatan">{s.pernyataan.catatan}</p>
              <div className="btn-row">
                <a className="btn btn--solid" href="#bergerak">{t.bergerak}</a>
                {jadwal.length > 0 && <a className="btn" href="#tonton">{t.jadwal}</a>}
              </div>
            </div>
          </div>
        </section>

        <section id="bergerak" className="section bergerak on-dark">
          <div className="bergerak__tanah" aria-hidden="true" />
          <div className="wrap bergerak__in">
            <div className="bergerak__kepala tumpuk">
              <p className="label">{t.bergerak}</p>
              <h2 className="display cta__title" data-reveal>{s.ikutBergerak.judul}</h2>
              <p className="bergerak__ajakan">{s.ikutBergerak.ajakan}</p>
            </div>
            <div className="bergerak__isian">
              <KirimArsip bahasa={bahasa} aktif={supabaseAktif()} email={s.email} batasMB={s.ikutBergerak.batasUkuranMB} batasDetik={s.ikutBergerak.batasDurasiDetik} cara={jalur(bahasa, "/kirim#cara")} />
            </div>
            {arsip.length > 0 && (
              <div className="archive">
                <h3 className="judul h3">{t.arsip}</h3>
                <ArsipDaftar arsip={arsip.slice(0, ARSIP_BERANDA)} bahasa={bahasa} />
                {arsip.length > ARSIP_BERANDA && (
                  <div className="btn-row"><a className="btn" href={jalur(bahasa, "/arsip")}>{t.semuaArsip(arsip.length)}</a></div>
                )}
              </div>
            )}
          </div>
        </section>

        <section id="tonton" className="section tonton">
          <div className="wrap tumpuk">
            <p className="label">{t.pemutaran}</p>
            <div className="tumpuk tonton__isi" data-reveal>
              <h2 className="judul h2">{t.tonton}</h2>
              {jadwal.length === 0 ? (
                <p className="empty">
                  {t.kosong1} <a href={`mailto:${s.email}?subject=Pemutaran`}>{s.email}</a>.
                </p>
              ) : (
                <ul className="schedule">
                  {jadwal.map((p, i) => (
                    <li key={p.id ?? i}>
                      <span className="mono">{tanggalPanjang(p.tanggal, bahasa)}{p.jam ? `, ${p.jam}` : ""}</span>
                      <strong>{p.kota}</strong>
                      <span>{p.tempat}{p.penyelenggara ? `, ${p.penyelenggara}` : ""}</span>
                      {p.tautan ? (
                        <a className="btn" href={p.tautan} target="_blank" rel="noopener">Info <Ikon nama="arrow-up-right" ukuran={14} /></a>
                      ) : <span />}
                    </li>
                  ))}
                </ul>
              )}
              <a className="btn btn--start" href={`mailto:${s.email}?subject=Ajukan%20pemutaran`}>
                {t.adakan} <Ikon nama="arrow-right" ukuran={16} />
              </a>
            </div>
          </div>
        </section>

        {(s.mitra.length > 0 || s.pers.length > 0) && (
          <section className="section section--sambung">
            <div className="wrap tumpuk">
              <p className="label">{t.mitra}</p>
              <div className="tumpuk" data-reveal>
                <ul className="threads">
                  {[...s.mitra, ...s.pers].map((m: { nama: string; tautan?: string }) => (
                    <li key={m.nama}>{m.tautan ? <a href={m.tautan} target="_blank" rel="noopener">{m.nama}</a> : m.nama}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}
      </main>

      <Kaki bahasa={bahasa} />
    </>
  );
}
