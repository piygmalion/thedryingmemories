import { Header } from "@/components/Header";
import { HeroTeaser } from "@/components/HeroTeaser";
import { Galeri } from "@/components/Galeri";
import { KirimVideo } from "@/components/KirimVideo";
import { Ikon } from "@/components/Ikon";
import { GarisAir } from "@/components/GarisAir";
import { ambilArsipWarga, ambilJadwal, situs, tanggalPanjang } from "@/lib/content";
import { supabaseAktif } from "@/lib/supabase";

// Arsip hidup: data jadwal dan arsip warga diperbarui tiap 10 menit.
export const revalidate = 600;

export default async function Beranda() {
  const [jadwal, arsip] = await Promise.all([ambilJadwal(), ambilArsipWarga()]);
  const s = situs;
  const pita = [s.pitaBerjalan, s.labelGerakan];
  const [p1, p2, ...sisa] = s.tentang.paragraf;

  return (
    <>
      <div className="preloader" aria-hidden="true">
        <img src="/assets/logo/simbol-paper.svg" alt="" />
        <p className="label" style={{ margin: 0 }}>{s.labelGerakan}</p>
      </div>
      <Header />

      <main>
        <HeroTeaser
          pengantar={<>Sebuah inisiatif <a href={s.inisiator.instagram} target="_blank" rel="noopener">{s.inisiator.nama}</a>. {s.info}.</>}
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

        <section id="tentang" className="section">
          <div className="wrap row">
            <p className="row__label label">Tentang film</p>
            <div className="row__body">
              <h2 className="display h2">{s.tentang.judul}</h2>
              <div className="prose">
                <p className="lede">{p1}</p>
                <p>{p2}</p>
              </div>
              <details className="more">
                <summary className="btn">Baca selengkapnya <Ikon nama="arrow-down" ukuran={16} /></summary>
                <div className="prose">{sisa.map((p, i) => <p key={i}>{p}</p>)}</div>
              </details>
              <div className="benang">
                <p className="label">Tiga benang cerita</p>
                <ul>{s.tentang.benang.map((b) => <li key={b}>{b}</li>)}</ul>
              </div>
            </div>
          </div>
        </section>

        <section id="galeri" className="section" style={{ paddingTop: 0 }}>
          <div className="wrap row">
            <p className="row__label label">{s.galeri.label}</p>
            <div className="row__body">
              <h2 className="display h2">{s.galeri.judul}</h2>
            </div>
          </div>
          <Galeri foto={s.galeri.foto} />
        </section>

        <section id="pernyataan" className="section dark on-dark punya-garis">
          <div className="dark__tex" aria-hidden="true" />
          <GarisAir atas="var(--paper)" tanggal="26 November 2025" />
          <div className="dark__in wrap">
            <h2 className="display dark__title">
              <span>Arsip warga<br />untuk merawat<br />ingatan</span>
              <img className="dark__stamp" src="/assets/logo/stempel-arsip-warga-paper.svg" alt="" width={180} height={180} />
            </h2>
            <div className="quotes">
              {s.pernyataan.kutipan.map((q) => (
                <figure className="quote" key={q.sumber}>
                  <blockquote>“{q.teks}”</blockquote>
                  <figcaption className="label">{q.sumber}</figcaption>
                </figure>
              ))}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              <p className="note">{s.pernyataan.pembuka}</p>
              <p className="display closing">{s.pernyataan.penutup}</p>
              <p className="note">{s.pernyataan.catatan}</p>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
              <a className="btn btn--solid" href="#bergerak">Ikut bergerak</a>
              <a className="btn" href="#tonton">Lihat jadwal pemutaran</a>
            </div>
          </div>
        </section>

        <section id="tim" className="section">
          <div className="wrap row">
            <p className="row__label label">Tim</p>
            <div className="row__body">
              <h2 className="display h2">Orang-orang di balik ingatan ini.</h2>
              <div className="prose"><p>{s.proses}</p></div>
              <div className="team">
                {s.tim.map((g) => (
                  <div className={`team__group${g.orang.some((o) => "baris" in o) ? " team__group--besar" : ""}`} key={g.peran}>
                    <div className="team__head">
                      <h3>{g.peran}</h3>
                      {"keterangan" in g && g.keterangan ? <p>{g.keterangan}</p> : null}
                    </div>
                    <ul className="people">
                      {g.orang.map((o) => (
                        <li className="person" key={o.nama}>
                          <img src={o.foto} alt={o.nama} loading="lazy" width={400} height={500} />
                          <p className="person__nama">{o.nama}</p>
                          {"baris" in o && o.baris ? <p className="person__baris">{o.baris as string}</p> : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="bergerak" className="section bergerak">
          <div className="wrap" style={{ display: "flex", flexDirection: "column", gap: 40 }}>
            <p className="label" style={{ margin: 0 }}>Ikut bergerak</p>
            <h2 className="display cta__title">{s.ikutBergerak.judul}</h2>
            <div className="prose"><p className="lede">{s.ikutBergerak.ajakan}</p></div>
            <KirimVideo aktif={supabaseAktif()} email={s.email} batasMB={s.ikutBergerak.batasUkuranMB} batasDetik={s.ikutBergerak.batasDurasiDetik} />
            {arsip.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 24, marginTop: 32 }}>
                <h3 className="display h2" style={{ fontSize: "clamp(28px,3vw,44px)" }}>Arsip warga</h3>
                <ul className="gallery">
                  {arsip.map((a, i) => (
                    <li key={a.id ?? i}>
                      <video src={a.video} controls preload="metadata" playsInline />
                      <p><strong>{a.nama}</strong>{a.lokasi ? `, ${a.lokasi}` : ""}</p>
                      {a.cerita && <p className="muted">{a.cerita}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        <section id="tonton" className="section">
          <div className="wrap row">
            <p className="row__label label">Pemutaran</p>
            <div className="row__body">
              <h2 className="display h2">Tonton bersama.</h2>
              {jadwal.length === 0 ? (
                <p className="empty">
                  Jadwal pemutaran akan diumumkan di sini. Kami ingin film ini diputar di ruang-ruang tempat ingatan itu hidup: kampung, kampus,
                  komunitas. Ingin mengadakan pemutaran? Tulis ke <a href={`mailto:${s.email}?subject=Pemutaran`}>{s.email}</a>.
                </p>
              ) : (
                <ul className="schedule">
                  {jadwal.map((p, i) => (
                    <li key={p.id ?? i}>
                      <span className="mono">{tanggalPanjang(p.tanggal)}{p.jam ? `, ${p.jam}` : ""}</span>
                      <strong>{p.kota}</strong>
                      <span>{p.tempat}{p.penyelenggara ? `, ${p.penyelenggara}` : ""}</span>
                      {p.tautan ? (
                        <a className="btn" href={p.tautan} target="_blank" rel="noopener">Info <Ikon nama="arrow-up-right" ukuran={14} /></a>
                      ) : <span />}
                    </li>
                  ))}
                </ul>
              )}
              <a className="btn" style={{ alignSelf: "flex-start" }} href={`mailto:${s.email}?subject=Ajukan%20pemutaran`}>
                Adakan pemutaran <Ikon nama="arrow-right" ukuran={16} />
              </a>
            </div>
          </div>
        </section>

        {(s.mitra.length > 0 || s.pers.length > 0) && (
          <section className="section" style={{ paddingTop: 0 }}>
            <div className="wrap row">
              <p className="row__label label">Mitra & liputan</p>
              <div className="row__body">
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

      <footer id="kontak" className="footer punya-garis">
        <GarisAir atas="var(--paper)" tanggal="November 2026, air datang lagi" fase={2.6} />
        <div className="wrap">
          <p className="display footer__line">{s.penutup}</p>
          <div className="footer__grid">
            <div>
              <h3 className="label">Kontak</h3>
              <ul><li><a className="footer__mail" href={`mailto:${s.email}`}>{s.email}</a></li></ul>
            </div>
            <div>
              <h3 className="label">Ikuti</h3>
              <ul>
                <li><a href={s.instagram} target="_blank" rel="noopener">Instagram @filmketikaingatanmengering</a></li>
                {s.pressKit && <li><a href={s.pressKit} target="_blank" rel="noopener">Press kit</a></li>}
              </ul>
            </div>
            <div className="footer__hs">
              <h3 className="label">Sebuah inisiatif</h3>
              <a href={s.inisiator.instagram} target="_blank" rel="noopener" aria-label="HUMANSIGHT di Instagram">
                <img src="/assets/humansight/humansight-logo-paper.svg" alt="HUMANSIGHT" />
              </a>
            </div>
          </div>
          <div className="footer__bottom">
            <span>© 2026 {s.judul}, {s.namaGerakan}</span>
            <span>{s.labelGerakan}</span>
          </div>
        </div>
      </footer>
    </>
  );
}
