import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { Kaki } from "@/components/Kaki";
import { Ajakan } from "@/components/catatan/Ajakan";
import { SampulTeks } from "@/components/catatan/SampulTeks";
import { Bagikan, BilahBaca } from "@/components/catatan/Interaksi";
import { cariCatatan, daftarCatatan, idBagian, slugKategori, tanggalTitik, waktuBaca } from "@/lib/catatan";
import "../catatan.css";

export const revalidate = 600;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await daftarCatatan()).map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await cariCatatan((await params).slug);
  if (!t) return {};
  return {
    title: t.judul,
    description: t.ringkas,
    alternates: { canonical: `/catatan/${t.slug}` },
    openGraph: { type: "article", title: t.judul, description: t.ringkas, publishedTime: t.tanggal, images: t.sampul ? [{ url: t.sampul.src }] : undefined },
  };
}

export default async function Artikel({ params }: Props) {
  const t = await cariCatatan((await params).slug);
  if (!t) notFound();

  const semua = await daftarCatatan();
  const i = semua.indexOf(t);
  const lebihBaru = semua[i - 1];
  const lebihLama = semua[i + 1];
  const lain = semua.filter((x) => x !== t).slice(0, 3);
  const bagian = t.isi.filter((b) => b.t === "h").map((b) => b.teks);
  const daftarIsi = [...bagian.map((h) => ({ id: idBagian(h), teks: h })), ...(t.sumber.length ? [{ id: "sumber", teks: "Sumber" }] : [])];

  return (
    <>
      <Header aktif="/catatan" catatan />
      <BilahBaca />

      <main className="ct">
        <article>
          <header className="wrap ct-art__kepala">
            <nav className="ct-remah" aria-label="Remah roti">
              <a href="/catatan">← Semua catatan</a>
              <span aria-hidden="true">/</span>
              <a href={`/catatan?kategori=${slugKategori(t.kategori)}`} className="label">{t.kategori}</a>
            </nav>
            <h1 className="judul ct-art__judul">{t.judul}</h1>
            <div className="ct-art__bawah">
              <p className="ct-art__lede">{t.ringkas}</p>
              <dl className="ct-art__meta">
                <div><dt className="label">Ditulis oleh</dt><dd>{t.penulis}</dd></div>
                <div><dt className="label">Terbit</dt><dd className="mono"><time dateTime={t.tanggal}>{tanggalTitik(t.tanggal)}</time></dd></div>
                <div><dt className="label">Waktu baca</dt><dd>{waktuBaca(t)} menit</dd></div>
              </dl>
            </div>
          </header>

          {t.sampul && <figure className="wrap ct-art__sampul">
            <span className="ct-foto">
              <img src={t.sampul.src} srcSet={t.sampul.kecil ? `${t.sampul.kecil} 800w, ${t.sampul.src} 1600w` : undefined} sizes="100vw" alt={t.sampul.alt} />
              {t.sampul.garisAir && (
                <>
                  <span className="ct-garis" aria-hidden="true" />
                  <span className="ct-garis__tanggal mono">{t.sampul.garisAir}</span>
                </>
              )}
            </span>
            {t.sampul.keterangan && <figcaption className="label">{t.sampul.keterangan}</figcaption>}
          </figure>}

          <div className={`wrap ct-art__badan${t.sampul ? "" : " ct-art__badan--tanpa-sampul"}`}>
            <aside className="ct-art__samping">
              {daftarIsi.length > 1 && (
                <nav aria-labelledby="daftar-isi" className="ct-isi">
                  <p id="daftar-isi" className="label">Di catatan ini</p>
                  <ol>{daftarIsi.map((d) => <li key={d.id}><a href={`#${d.id}`}>{d.teks}</a></li>)}</ol>
                </nav>
              )}
              <Bagikan judul={t.judul} />
            </aside>

            <div className="ct-tulisan">
              {t.isi.map((b, n) => {
                switch (b.t) {
                  case "p":
                    return <p key={n} className={n === 0 ? "ct-awal" : undefined}>{b.teks}</p>;
                  case "h":
                    return <h2 key={n} id={idBagian(b.teks)} className="judul">{b.teks}</h2>;
                  case "kutip":
                    return (
                      <figure key={n} className="ct-kutip">
                        <blockquote>{b.teks}</blockquote>
                        {b.sumber && <figcaption className="label">{b.sumber}</figcaption>}
                      </figure>
                    );
                  case "foto":
                    return (
                      <figure key={n} className="ct-sisip">
                        <img src={b.src} alt={b.alt} width={b.lebar} height={b.tinggi} loading="lazy" />
                        {b.keterangan && <figcaption className="label">{b.keterangan}</figcaption>}
                      </figure>
                    );
                  case "video":
                    return (
                      <figure key={n} className="ct-sisip">
                        <video src={b.src} poster={b.poster} controls preload="metadata" playsInline />
                        {b.keterangan && <figcaption className="label">{b.keterangan}</figcaption>}
                      </figure>
                    );
                }
              })}

              {t.sumber.length > 0 && (
                <section className="ct-sumber" aria-labelledby="sumber">
                  <h2 id="sumber" className="label">Sumber</h2>
                  <ol>{t.sumber.map((s) => <li key={s}>{s}</li>)}</ol>
                </section>
              )}
            </div>
          </div>

          {(lebihLama || lebihBaru) && (
            <nav className="wrap ct-urut" aria-label="Catatan sebelum dan sesudahnya">
              {lebihLama ? (
                <a href={`/catatan/${lebihLama.slug}`} className="ct-baris">
                  <span className="label">Sebelumnya</span>
                  <span className="judul ct-urut__judul ct-judul-tautan">{lebihLama.judul}</span>
                </a>
              ) : (
                <p className="label">Ini catatan pertama.</p>
              )}
              {lebihBaru ? (
                <a href={`/catatan/${lebihBaru.slug}`} className="ct-baris ct-urut__kanan">
                  <span className="label">Berikutnya</span>
                  <span className="judul ct-urut__judul ct-judul-tautan">{lebihBaru.judul}</span>
                </a>
              ) : (
                <p className="label ct-urut__kanan">Ini catatan terbaru.</p>
              )}
            </nav>
          )}
        </article>

        {lain.length > 0 && (
          <section className="wrap ct-lain" aria-labelledby="baca-juga">
            <div className="ct-lain__kepala">
              <h2 id="baca-juga" className="judul h3">Baca juga</h2>
              <a href="/catatan">Semua catatan</a>
            </div>
            <ul className="ct-lain__grid">
              {lain.map((x) => (
                <li key={x.slug}>
                  <a className="ct-baris ct-kartu" href={`/catatan/${x.slug}`}>
                    <span className={`ct-foto ct-kartu__foto${x.sampul ? "" : " ct-foto--teks"}`}>{x.sampul ? <img src={x.sampul.kecil ?? x.sampul.src} alt="" loading="lazy" /> : <SampulTeks t={x} kecil />}</span>
                    <span className="label">{x.kategori}</span>
                    <span className="ct-item__judul ct-judul-tautan">{x.judul}</span>
                    <time className="mono muted" dateTime={x.tanggal}>{tanggalTitik(x.tanggal)}</time>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <Ajakan ringkas />
      </main>

      <Kaki />
    </>
  );
}
