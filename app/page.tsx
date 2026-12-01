import { Header } from "@/components/Header";
import { Teaser } from "@/components/Teaser";
import { KirimVideo } from "@/components/KirimVideo";
import { Ikon } from "@/components/Ikon";
import { ambilArsipWarga, ambilJadwal, situs, tanggalPanjang } from "@/lib/content";
import { supabaseAktif } from "@/lib/supabase";

// Arsip hidup: data jadwal dan arsip warga diperbarui tiap 10 menit.
export const revalidate = 600;

export default async function Beranda() {
  const [jadwal, arsip] = await Promise.all([ambilJadwal(), ambilArsipWarga()]);
  const s = situs;
  const pita = [s.pitaBerjalan, `✕ ${s.labelGerakan}`];
  const [p1, p2, ...sisa] = s.tentang.paragraf;

  return (
    <>
      <div className="preloader" aria-hidden="true">
        <img src="/assets/logo/simbol-paper.svg" alt="" />
        <p className="mono" style={{ margin: 0 }}>{s.labelGerakan}</p>
      </div>
      <Header />

      <main>
        <section id="top" className="hero">
          <div className="hero__cracks" aria-hidden="true" />
          <div className="hero__in wrap">
            <p className="mono" style={{ margin: 0, fontSize: 14 }}>
              Sebuah inisiatif <a href={s.inisiator.instagram} target="_blank" rel="noopener">{s.inisiator.nama}</a> · {s.info}
            </p>
            <h1 className="hero__title">
              <img src="/assets/logo/logo-judul-ink.svg" alt={`${s.judul} — ${s.judulInternasional}`} width={1200} height={567} fetchPriority="high" />
            </h1>
            <p className="hero__line">{s.tagline}</p>
            <dl className="credits mono">
              {s.tim.map((g) => (
                <div key={g.peran}>
                  <dt>{g.peran}</dt>
                  {g.orang.map((o) => <dd key={o.nama}>{o.nama}</dd>)}
                </div>
              ))}
            </dl>
          </div>
        </section>

        <div className="marquee mono" aria-hidden="true">
          <div className="marquee__track">
            {[...pita, ...pita, ...pita, ...pita].map((t, i) => <span key={i}>{t}</span>)}
          </div>
        </div>

        <section id="teaser" className="section" style={{ paddingBottom: 0 }}>
          <Teaser driveId={s.teaser.driveId} keterangan={s.teaser.keterangan} />
        </section>

        <section id="tentang" className="section">
          <div className="wrap row">
            <p className="row__label mono">{"{ Tentang film }"}</p>
            <div className="row__body">
              <h2 className="display h2">{s.tentang.judul}</h2>
              <div className="prose">
                <p>{p1}</p>
                <p>{p2}</p>
              </div>
              <details className="more">
                <summary className="btn">Baca selengkapnya <Ikon nama="arrow-down" ukuran={16} /></summary>
                <div className="prose">{sisa.map((p, i) => <p key={i}>{p}</p>)}</div>
              </details>
              <ul className="threads mono" aria-label="Benang cerita">
                {s.tentang.benang.map((b) => <li key={b}>{b}</li>)}
              </ul>
            </div>
          </div>
        </section>

        <section id="pernyataan" className="section dark on-dark">
          <div className="dark__tex" aria-hidden="true" />
          <div className="dark__in wrap">
            <h2 className="display dark__title">
              <span>Arsip warga<br />untuk merawat<br />ingatan</span>
              <img className="dark__stamp" src="/assets/logo/stempel-arsip-warga-paper.svg" alt="" width={180} height={180} />
            </h2>
            <div className="quotes">
              {s.pernyataan.kutipan.map((q) => (
                <figure className="quote" key={q.sumber}>
                  <blockquote>“{q.teks}”</blockquote>
                  <figcaption className="mono">{q.sumber}</figcaption>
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
            <p className="row__label mono">{"{ Tim }"}</p>
            <div className="row__body">
              <h2 className="display h2">Orang-orang di balik ingatan ini.</h2>
              <p className="prose" style={{ margin: 0, maxWidth: 720, fontSize: 19 }}>{s.proses}</p>
              <div className="team">
                {s.tim.map((g) => (
                  <div className="team__group" key={g.peran}>
                    <h3 className="mono">{g.peran}</h3>
                    {"keterangan" in g && g.keterangan ? <p>{g.keterangan}</p> : null}
                    <ul className="people">
                      {g.orang.map((o) => (
                        <li className="person" key={o.nama}>
                          <img src={o.foto} alt={o.nama} loading="lazy" width={400} height={500} />
                          <p>{o.nama}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="bergerak" className="section" style={{ background: "url(/assets/textures/damp-paper-sm.webp) center / cover" }}>
          <div className="wrap" style={{ display: "flex", flexDirection: "column", gap: 40 }}>
            <p className="mono" style={{ margin: 0 }}>{"{ Ikut bergerak }"}</p>
            <h2 className="display cta__title">{s.ikutBergerak.judul}</h2>
            <p style={{ margin: 0, maxWidth: 720, fontSize: 19 }}>{s.ikutBergerak.ajakan}</p>
            <KirimVideo aktif={supabaseAktif()} email={s.email} batasMB={s.ikutBergerak.batasUkuranMB} batasDetik={s.ikutBergerak.batasDurasiDetik} />
            {arsip.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 24, marginTop: 32 }}>
                <h3 className="display h2" style={{ fontSize: "clamp(28px,3vw,44px)" }}>Arsip warga</h3>
                <ul className="gallery">
                  {arsip.map((a, i) => (
                    <li key={a.id ?? i}>
                      <video src={a.video} controls preload="metadata" playsInline />
                      <p><strong>{a.nama}</strong>{a.lokasi ? ` · ${a.lokasi}` : ""}</p>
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
            <p className="row__label mono">{"{ Pemutaran }"}</p>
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
                      <span className="mono">{tanggalPanjang(p.tanggal)}{p.jam ? ` · ${p.jam}` : ""}</span>
                      <strong>{p.kota}</strong>
                      <span>{p.tempat}{p.penyelenggara ? ` · ${p.penyelenggara}` : ""}</span>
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
              <p className="row__label mono">{"{ Mitra & liputan }"}</p>
              <div className="row__body">
                <ul className="threads mono">
                  {[...s.mitra, ...s.pers].map((m: { nama: string; tautan?: string }) => (
                    <li key={m.nama}>{m.tautan ? <a href={m.tautan} target="_blank" rel="noopener">{m.nama}</a> : m.nama}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer id="kontak" className="footer">
        <div className="wrap">
          <p className="display footer__line">{s.penutup}</p>
          <div className="footer__grid">
            <div>
              <h3 className="mono">Kontak</h3>
              <ul><li><a className="footer__mail" href={`mailto:${s.email}`}>{s.email}</a></li></ul>
            </div>
            <div>
              <h3 className="mono">Ikuti</h3>
              <ul>
                <li><a href={s.instagram} target="_blank" rel="noopener">Instagram @filmketikaingatanmengering</a></li>
                {s.pressKit && <li><a href={s.pressKit} target="_blank" rel="noopener">Press kit</a></li>}
              </ul>
            </div>
            <div className="footer__hs">
              <h3 className="mono">Sebuah inisiatif</h3>
              <a href={s.inisiator.instagram} target="_blank" rel="noopener" aria-label="HUMANSIGHT di Instagram">
                <img src="/assets/humansight/humansight-logo-paper.svg" alt="HUMANSIGHT" />
              </a>
            </div>
          </div>
          <div className="footer__bottom mono">
            <span>© 2026 {s.judul} · {s.namaGerakan}</span>
            <span>{s.labelGerakan}</span>
          </div>
        </div>
      </footer>
    </>
  );
}
