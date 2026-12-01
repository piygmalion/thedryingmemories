import { Header } from "@/components/Header";
import { HeroTeaser } from "@/components/HeroTeaser";
import { Preloader } from "@/components/Preloader";
import { TutupPernyataan } from "@/components/TutupPernyataan";
import { KirimVideo } from "@/components/KirimVideo";
import { Ikon } from "@/components/Ikon";
import { GarisAir } from "@/components/GarisAir";
import { Reveal } from "@/components/Reveal";
import { SalinSurel } from "@/components/SalinSurel";
import { ambilArsipWarga, ambilJadwal, situs, tanggalPanjang } from "@/lib/content";
import { supabaseAktif } from "@/lib/supabase";

// Arsip hidup: data jadwal dan arsip warga diperbarui tiap 10 menit.
export const revalidate = 600;

export default async function Beranda() {
  const [jadwal, arsip] = await Promise.all([ambilJadwal(), ambilArsipWarga()]);
  const s = situs;
  const pita = [s.pitaBerjalan, s.labelGerakan];
  const [p1, p2, p3, ...sisa] = s.tentang.paragraf;

  return (
    <>
      <Preloader label={s.labelGerakan} />
      <Header />
      <Reveal />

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

        <section id="tentang" className="section tentang">
          <div className="wrap tentang__grid">
            <div className="tentang__kiri" data-reveal>
              <p className="label">Tentang film</p>
              <div className="tentang__judulwrap">
                <div className="tentang__bidang" aria-hidden="true" />
                <h2 className="display tentang__judul" aria-label={s.tentang.judul}>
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
                    <summary className="btn">Baca selengkapnya <Ikon nama="arrow-down" ukuran={16} /></summary>
                    <div className="prose">{sisa.map((p, i) => <p key={i}>{p}</p>)}</div>
                  </details>
                )}
              </div>
              <div className="tentang__panel tentang__panel--bawah">
                <div className="benang">
                  <p className="label">Tiga benang cerita</p>
                  <ul>{s.tentang.benang.map((b) => <li key={b}>{b}</li>)}</ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="pernyataan" className="pernyataan on-dark" aria-label="Pernyataan tim film">
          {s.pernyataanTim.map((q, i) => (
            <article className={`pernyataan__blok${i % 2 ? " pernyataan__blok--balik" : ""}`} key={q.judul}>
              <div className="pernyataan__teks">
                <h2 className="display pernyataan__judul">{q.judul}</h2>
                <blockquote className="pernyataan__kutip"><p>“{q.teks}”</p></blockquote>
                <p className="pernyataan__nama">{q.nama}</p>
                {q.lengkap && (
                  <details className="pernyataan__lengkap">
                    <summary className="btn">Baca pernyataan lengkap <Ikon nama="arrow-down" ukuran={16} /></summary>
                    <div className="pernyataan__isi">{q.lengkap.map((t, j) => <p key={j}>{t}</p>)}<TutupPernyataan /></div>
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
            <p className="label tim__label">Tim film</p>
            <div className="tim__kepala">
              <span className="tim__bidang" aria-hidden="true" />
              <h2 className="display tim__judul">Ko-kreasi</h2>
            </div>
            <p className="tim__pengantar">{s.proses}</p>

            <ul className="tim__baris">
              {s.timUtama.map((o) => {
                const [depan, ...belakang] = o.nama.split(" ");
                return (
                  <li className="tim__kartu" key={o.nama} tabIndex={0}>
                    <div className="tim__foto"><img src={o.foto} alt={o.nama} loading="lazy" width={400} height={500} /></div>
                    <p className="tim__nama-datar">{o.nama}</p>
                    <p className="tim__peran">{o.peran}</p>
                    <p className="tim__nama display" aria-hidden="true">
                      <span>{belakang.length ? depan : ""}</span>
                      <span>{belakang.length ? belakang.join(" ") : depan}</span>
                    </p>
                  </li>
                );
              })}
            </ul>

            <div className="kru">
              <h3 className="display kru__judul">Tim produksi</h3>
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
              <span className="pendukung__bidang" aria-hidden="true" />
              <h2 id="pendukung-judul" className="display pendukung__judul">
                {s.pendukung.judul.map((b) => <span key={b}>{b}</span>)}
              </h2>
            </div>
            <a className="pendukung__inisiator" href={s.inisiator.instagram} target="_blank" rel="noopener">
              <span className="pendukung__peran">Inisiator</span>
              <span className="logo-mask pendukung__hs" style={{ "--logo": "url(/assets/mitra/humansight.png)" } as React.CSSProperties} role="img" aria-label={s.inisiator.nama} />
            </a>
          </div>
          <ul className="sr-only">{s.pendukung.mitra.map((m) => <li key={m.nama}>{m.nama}</li>)}</ul>
          <div className="pendukung__rel" aria-hidden="true">
            {[0, 1].map((r) => {
              const baris = r === 0 ? s.pendukung.mitra : [...s.pendukung.mitra.slice(4), ...s.pendukung.mitra.slice(0, 4)];
              return (
                <div className={`pendukung__jalur${r ? " pendukung__jalur--balik" : ""}`} key={r}>
                  {[0, 1].map((k) => (
                    <ul key={k}>
                      {baris.map((m) => (
                        <li className="pendukung__kartu" key={m.nama}>
                          {m.logo ? <span className="logo-mask pendukung__logo" style={{ "--logo": `url(${m.logo})` } as React.CSSProperties} /> : <span className={`merek merek--${m.gaya}`}>{m.nama}</span>}
                        </li>
                      ))}
                    </ul>
                  ))}
                </div>
              );
            })}
          </div>
        </section>

        <section id="ingatan" className="section ingatan" aria-labelledby="ingatan-kutip">
          <div className="wrap ingatan__grid">
            <figure className="ingatan__kiri">
              <span className="ingatan__bidang" aria-hidden="true" />
              <blockquote id="ingatan-kutip" className="display ingatan__kutip">{s.kutipanKundera.teks}</blockquote>
              <figcaption className="ingatan__sumber">{s.kutipanKundera.sumber}</figcaption>
            </figure>
            <div className="ingatan__kanan on-dark">
              <div className="dark__tex" aria-hidden="true" />
              <p className="ingatan__pembuka">{s.pernyataan.pembuka}</p>
              <p className="display ingatan__penutup">{s.pernyataan.penutup}</p>
              <p className="ingatan__catatan">{s.pernyataan.catatan}</p>
              <div className="btn-row">
                <a className="btn btn--solid" href="#bergerak">Ikut bergerak</a>
                {jadwal.length > 0 && <a className="btn" href="#tonton">Lihat jadwal pemutaran</a>}
              </div>
            </div>
          </div>
        </section>

        <section id="bergerak" className="section bergerak">
          <div className="wrap" style={{ display: "flex", flexDirection: "column", gap: 40 }}>
            <p className="label" style={{ margin: 0 }}>Ikut bergerak</p>
            <h2 className="display cta__title" data-reveal>{s.ikutBergerak.judul}</h2>
            <div className="prose"><p className="lede">{s.ikutBergerak.ajakan}</p></div>
            <KirimVideo aktif={supabaseAktif()} email={s.email} batasMB={s.ikutBergerak.batasUkuranMB} batasDetik={s.ikutBergerak.batasDurasiDetik} />
            {arsip.length > 0 && (
              <div className="archive">
                <h3 className="display h3">Arsip warga</h3>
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
            <div className="row__body" data-reveal>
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
              <a className="btn btn--start" href={`mailto:${s.email}?subject=Ajukan%20pemutaran`}>
                Adakan pemutaran <Ikon nama="arrow-right" ukuran={16} />
              </a>
            </div>
          </div>
        </section>

        {(s.mitra.length > 0 || s.pers.length > 0) && (
          <section className="section" style={{ paddingTop: 0 }}>
            <div className="wrap row">
              <p className="row__label label">Mitra & liputan</p>
              <div className="row__body" data-reveal>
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

      <footer id="kontak" className="kaki on-dark">
        <span className="kaki__hantu display" aria-hidden="true">Ingatan</span>
        <div className="wrap kaki__in">
          <div className="kaki__atas">
            {s.pressKit ? (
              <a className="kaki__unduh" href={s.pressKit} target="_blank" rel="noopener">
                <Ikon nama="download" ukuran={18} /> Unduh press kit, foto, dan poster
              </a>
            ) : <span />}
            <ul className="kaki__daftar">
              <li><a href={s.instagram} target="_blank" rel="noopener">Instagram film</a></li>
              <li><a href={s.inisiator.instagram} target="_blank" rel="noopener">Instagram {s.inisiator.nama}</a></li>
            </ul>
            <ul className="kaki__daftar kaki__daftar--kanan">
              <li><a href="#teaser">Teaser</a></li>
              <li><a href="#tentang">Tentang</a></li>
              <li><a href="#tim">Tim</a></li>
              <li><a href="#pendukung">Pendukung</a></li>
              <li><a href="#bergerak">Ikut bergerak</a></li>
              <li><a href="#tonton">Tonton</a></li>
            </ul>
          </div>
          <div className="kaki__tengah">
            <p className="kaki__ajak">Tulis kepada kami</p>
            <a className="display kaki__surel" href={`mailto:${s.email}`}>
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
    </>
  );
}
