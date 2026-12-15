import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { Kaki } from "@/components/Kaki";
import { Ajakan } from "@/components/catatan/Ajakan";
import { SampulTeks } from "@/components/catatan/SampulTeks";
import { Bagikan, BilahBaca } from "@/components/catatan/Interaksi";
import { cariCatatan, daftarCatatan, idBagian, slugKategori, tanggalTitik, waktuBaca } from "@/lib/catatan";
import { alternatif, jalur, type Bahasa } from "@/lib/i18n";
import "./catatan.css";

export type PropsArtikel = { params: Promise<{ slug: string }> };

export async function paramsArtikel() {
  return (await daftarCatatan()).map((t) => ({ slug: t.slug }));
}

export async function metadataArtikel(bahasa: Bahasa, { params }: PropsArtikel): Promise<Metadata> {
  const t = await cariCatatan((await params).slug, bahasa);
  if (!t) return {};
  return {
    title: t.judul,
    description: t.ringkas,
    alternates: alternatif(bahasa, `/catatan/${t.slug}`),
    openGraph: { type: "article", locale: bahasa === "en" ? "en_GB" : "id_ID", title: t.judul, description: t.ringkas, publishedTime: t.tanggal, images: t.sampul ? [{ url: t.sampul.src }] : undefined },
  };
}

const TEKS = {
  en: {
    sumber: "Sources", semua: "All notes", remah: "Breadcrumb", oleh: "Written by", terbit: "Published", waktu: "Reading time", menit: (n: number) => `${n} min`,
    isi: "In this note", urut: "Previous and next notes", sebelum: "Previous", sesudah: "Next", pertama: "This is the first note.", terbaru: "This is the latest note.", juga: "Read also",
    asli: "This note is written in Indonesian and has not been translated yet.", baca: "Read it in Bahasa Indonesia",
  },
  id: {
    sumber: "Sumber", semua: "Semua catatan", remah: "Remah roti", oleh: "Ditulis oleh", terbit: "Terbit", waktu: "Waktu baca", menit: (n: number) => `${n} menit`,
    isi: "Di catatan ini", urut: "Catatan sebelum dan sesudahnya", sebelum: "Sebelumnya", sesudah: "Berikutnya", pertama: "Ini catatan pertama.", terbaru: "Ini catatan terbaru.", juga: "Baca juga",
    asli: "", baca: "",
  },
};

export async function CatatanArtikel({ bahasa, params }: PropsArtikel & { bahasa: Bahasa }) {
  const t = await cariCatatan((await params).slug, bahasa);
  if (!t) notFound();
  const k = TEKS[bahasa];
  const j = (p: string) => jalur(bahasa, p);

  const semua = await daftarCatatan(bahasa);
  const i = semua.indexOf(t);
  const lebihBaru = semua[i - 1];
  const lebihLama = semua[i + 1];
  const lain = semua.filter((x) => x !== t).slice(0, 3);
  const bagian = t.isi.filter((b) => b.t === "h").map((b) => b.teks);
  const daftarIsi = [...bagian.map((h) => ({ id: idBagian(h), teks: h })), ...(t.sumber.length ? [{ id: "sumber", teks: k.sumber }] : [])];

  return (
    <>
      <Header bahasa={bahasa} aktif="/catatan" catatan />
      <BilahBaca />

      <main className="ct" id="isi" tabIndex={-1}>
        <article>
          <header className="wrap ct-art__kepala">
            <nav className="ct-remah" aria-label={k.remah}>
              <a href={j("/catatan")}>← {k.semua}</a>
              <span aria-hidden="true">/</span>
              <a href={j(`/catatan?kategori=${slugKategori(t.kategori)}`)} className="label">{t.kategoriTampil}</a>
            </nav>
            {t.bahasaAsli && (
              <p className="ct-art__asli">
                {k.asli} <a href={jalur("id", `/catatan/${t.slug}`)} hrefLang="id">{k.baca}</a>
              </p>
            )}
            <h1 className="judul ct-art__judul" lang={t.bahasaAsli}>{t.judul}</h1>
            <div className="ct-art__bawah">
              <p className="ct-art__lede" lang={t.bahasaAsli}>{t.ringkas}</p>
              <dl className="ct-art__meta">
                <div><dt className="label">{k.oleh}</dt><dd>{t.penulis}</dd></div>
                <div><dt className="label">{k.terbit}</dt><dd className="mono"><time dateTime={t.tanggal}>{tanggalTitik(t.tanggal)}</time></dd></div>
                <div><dt className="label">{k.waktu}</dt><dd>{k.menit(waktuBaca(t))}</dd></div>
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
                  <p id="daftar-isi" className="label">{k.isi}</p>
                  <ol>{daftarIsi.map((d) => <li key={d.id}><a href={`#${d.id}`}>{d.teks}</a></li>)}</ol>
                </nav>
              )}
              <Bagikan judul={t.judul} bahasa={bahasa} />
            </aside>

            <div className="ct-tulisan" lang={t.bahasaAsli}>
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
                  <h2 id="sumber" className="label">{k.sumber}</h2>
                  <ol>{t.sumber.map((s) => <li key={s}>{s}</li>)}</ol>
                </section>
              )}
            </div>
          </div>

          {(lebihLama || lebihBaru) && (
            <nav className="wrap ct-urut" aria-label={k.urut}>
              {lebihLama ? (
                <a href={j(`/catatan/${lebihLama.slug}`)} className="ct-baris">
                  <span className="label">{k.sebelum}</span>
                  <span className="judul ct-urut__judul ct-judul-tautan">{lebihLama.judul}</span>
                </a>
              ) : (
                <p className="label">{k.pertama}</p>
              )}
              {lebihBaru ? (
                <a href={j(`/catatan/${lebihBaru.slug}`)} className="ct-baris ct-urut__kanan">
                  <span className="label">{k.sesudah}</span>
                  <span className="judul ct-urut__judul ct-judul-tautan">{lebihBaru.judul}</span>
                </a>
              ) : (
                <p className="label ct-urut__kanan">{k.terbaru}</p>
              )}
            </nav>
          )}
        </article>

        {lain.length > 0 && (
          <section className="wrap ct-lain" aria-labelledby="baca-juga">
            <div className="ct-lain__kepala">
              <h2 id="baca-juga" className="judul h3">{k.juga}</h2>
              <a href={j("/catatan")}>{k.semua}</a>
            </div>
            <ul className="ct-lain__grid">
              {lain.map((x) => (
                <li key={x.slug}>
                  <a className="ct-baris ct-kartu" href={j(`/catatan/${x.slug}`)}>
                    <span className={`ct-foto ct-kartu__foto${x.sampul ? "" : " ct-foto--teks"}`}>{x.sampul ? <img src={x.sampul.kecil ?? x.sampul.src} alt="" loading="lazy" /> : <SampulTeks t={x} kecil bahasa={bahasa} />}</span>
                    <span className="label">{x.kategoriTampil}</span>
                    <span className="ct-item__judul ct-judul-tautan">{x.judul}</span>
                    <time className="mono muted" dateTime={x.tanggal}>{tanggalTitik(x.tanggal)}</time>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <Ajakan bahasa={bahasa} ringkas />
      </main>

      <Kaki bahasa={bahasa} jalurIni={`/catatan/${t.slug}`} />
    </>
  );
}
