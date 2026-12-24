import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Kaki } from "@/components/Kaki";
import { Ajakan } from "@/components/catatan/Ajakan";
import { SampulTeks } from "@/components/catatan/SampulTeks";
import { Goresan } from "@/components/catatan/Goresan";
import { hariSejakBanjir } from "@/lib/hari";
import { daftarCatatan, kategoriBerisi, kelompokBulan, labelKategori, slugKategori, tanggalTitik, waktuBaca } from "@/lib/catatan";
import { alternatif, jalur, type Bahasa } from "@/lib/i18n";
import "./catatan.css";

export function metadataCatatanDaftar(bahasa: Bahasa): Metadata {
  return bahasa === "en"
    ? {
        title: "Notes",
        description:
          "Writing from the field, from the edit suite, and from people still living with the consequences of the ecological flood of 26 November 2025. An archive that keeps growing.",
        alternates: alternatif(bahasa, "/catatan"),
      }
    : {
        title: "Catatan",
        description:
          "Tulisan dari lapangan, dari ruang sunting, dan dari warga yang masih hidup di dalam akibat banjir ekologis 26 November 2025. Arsip yang terus tumbuh.",
        alternates: alternatif(bahasa, "/catatan"),
      };
}

const TEKS = {
  en: {
    alt: "Two people walking across mud between piles of wood carried in by the flood.",
    label: "An archive that keeps growing",
    judul: "Notes",
    lede: "Many stories are still unfinished a year after the disaster. These notes gather stories of a recovery that never seems to arrive. An archive of neglect and of fading attention.",
    ajak: "Your story belongs in this archive too.",
    kirim: "Send writing",
    diperbarui: "Last updated",
    kosong: ["The first note is being written. In the meantime, you can add to the citizen archive by", "sending a video"],
    saring: "Filter by category",
    semua: "All",
    sorotan: "Featured",
    garisAir: "waterline",
    baca: "min read",
    arsip: "Archive",
    catatan: (n: number) => `${n} ${n === 1 ? "note" : "notes"}`,
    asli: "In Indonesian",
  },
  id: {
    alt: "Dua orang berjalan di atas lumpur di antara tumpukan kayu yang dibawa banjir.",
    label: "Arsip yang terus tumbuh",
    judul: "Catatan",
    lede: "Ada banyak cerita yang belum usai setahun setelah bencana. Catatan ini adalah kumpulan cerita tentang pulih yang tak kunjung tiba. Arsip atas pengabaian dan surutnya perhatian.",
    ajak: "Ceritamu juga bagian dari arsip ini.",
    kirim: "Kirim tulisan",
    diperbarui: "Terakhir diperbarui",
    kosong: ["Catatan pertama sedang ditulis. Sementara itu, kamu bisa ikut mengisi arsip warga dengan", "mengirim video"],
    saring: "Saring menurut kategori",
    semua: "Semua",
    sorotan: "Sorotan",
    garisAir: "garis air",
    baca: "menit baca",
    arsip: "Arsip",
    catatan: (n: number) => `${n} catatan`,
    asli: "",
  },
};

export type PropsDaftar = { searchParams: Promise<{ kategori?: string }> };

export async function CatatanDaftar({ bahasa, searchParams }: PropsDaftar & { bahasa: Bahasa }) {
  const { kategori } = await searchParams;
  const t0 = TEKS[bahasa];
  const j = (p: string) => jalur(bahasa, p);
  const semua = await daftarCatatan(bahasa);
  const daftarKategori = await kategoriBerisi();
  const aktif = daftarKategori.find((k) => slugKategori(k) === kategori);
  const tersaring = aktif ? semua.filter((t) => t.kategori === aktif) : semua;
  const sorotan = aktif ? undefined : semua.find((t) => t.sorotan) ?? semua[0];
  const arsip = tersaring.filter((t) => t !== sorotan);
  const terakhir = semua[0]?.tanggal;

  return (
    <>
      <Header bahasa={bahasa} aktif="/catatan" catatan={semua.length > 0} />

      <main className="ct" id="isi" tabIndex={-1}>
        <header className="ct-kepala ct-kepala--foto wrap">
          <figure className="ct-kepala__foto">
            <img
              src="/assets/foto/catatan-kepala-1600.webp"
              srcSet="/assets/foto/catatan-kepala-800.webp 800w, /assets/foto/catatan-kepala-1600.webp 1600w"
              sizes="100vw"
              alt={t0.alt}
              fetchPriority="high"
            />
          </figure>
          <div className="ct-kepala__isi">
            <div className="ct-kepala__kiri">
              <p className="label">{t0.label}</p>
              <h1 className="display ct-kepala__judul">{t0.judul}</h1>
            </div>
            <div className="ct-kepala__kanan">
              <p className="ct-kepala__lede">{t0.lede}</p>
              <p className="ct-kepala__ajak">
                {t0.ajak} <a href={j("/kirim?jenis=tulisan")}>{t0.kirim}</a>
              </p>
              {terakhir && (
                <p className="label">
                  {t0.diperbarui} <time className="mono" dateTime={terakhir}>{tanggalTitik(terakhir)}</time>
                </p>
              )}
            </div>
          </div>
          <Goresan hari={hariSejakBanjir()} bahasa={bahasa} />
        </header>

        {semua.length === 0 ? (
          <div className="wrap ct-kosong">
            <p className="empty">
              {t0.kosong[0]} <a href={j("/kirim")}>{t0.kosong[1]}</a>.
            </p>
          </div>
        ) : (
          <>
            {daftarKategori.length > 1 && (
              <div className="wrap">
                <nav className="ct-kat" aria-label={t0.saring}>
                  <a href={j("/catatan")} aria-current={!aktif ? "page" : undefined}>{t0.semua}</a>
                  {daftarKategori.map((k) => (
                    <a key={k} href={j(`/catatan?kategori=${slugKategori(k)}`)} aria-current={aktif === k ? "page" : undefined}>{labelKategori(k, bahasa)}</a>
                  ))}
                </nav>
              </div>
            )}

            {sorotan && (
              <section className="wrap ct-sorot" aria-label={t0.sorotan}>
                <a className="ct-sorot__kartu ct-baris" href={j(`/catatan/${sorotan.slug}`)}>
                  <span className={`ct-foto ct-sorot__foto${sorotan.sampul ? "" : " ct-foto--teks"}`}>
                    {sorotan.sampul ? (
                      <img src={sorotan.sampul.kecil ?? sorotan.sampul.src} srcSet={sorotan.sampul.kecil ? `${sorotan.sampul.kecil} 800w, ${sorotan.sampul.src} 1600w` : undefined} sizes="(min-width: 1000px) 58vw, 100vw" alt="" />
                    ) : (
                      <SampulTeks t={sorotan} bahasa={bahasa} />
                    )}
                    {sorotan.sampul?.garisAir && (
                      <>
                        <span className="ct-garis" aria-hidden="true" />
                        <span className="ct-garis__tanggal mono">{t0.garisAir}, {sorotan.sampul.garisAir}</span>
                      </>
                    )}
                  </span>
                  <span className="ct-sorot__teks">
                    <span className="ct-sorot__atas">
                      <span className="label">{t0.sorotan}, {sorotan.kategoriTampil.toLowerCase()}{sorotan.bahasaAsli ? ` · ${t0.asli}` : ""}</span>
                      <span className="judul ct-sorot__judul ct-judul-tautan" lang={sorotan.bahasaAsli}>{sorotan.judul}</span>
                      <span className="ct-sorot__ringkas" lang={sorotan.bahasaAsli}>{sorotan.ringkas}</span>
                    </span>
                    <span className="ct-meta">
                      <span>{sorotan.penulis}</span>
                      <span className="mono"><time dateTime={sorotan.tanggal}>{tanggalTitik(sorotan.tanggal)}</time>, {waktuBaca(sorotan)} {t0.baca}</span>
                    </span>
                  </span>
                </a>
              </section>
            )}

            {arsip.length > 0 && (
              <section className="wrap ct-arsip" aria-labelledby="judul-arsip">
                <h2 id="judul-arsip" className="judul h3">{aktif ? labelKategori(aktif, bahasa) : t0.arsip}</h2>
                {kelompokBulan(arsip, bahasa).map(({ bulan, isi }) => (
                  <div className="ct-bulan" key={bulan}>
                    <div className="ct-bulan__kepala">
                      <p className="ct-bulan__nama">{bulan}</p>
                      <p className="mono muted">{t0.catatan(isi.length)}</p>
                    </div>
                    <ol className="ct-daftar">
                      {isi.map((t) => (
                        <li key={t.slug}>
                          <a className="ct-baris ct-item" href={j(`/catatan/${t.slug}`)}>
                            <span className={`ct-foto ct-item__foto${t.sampul ? "" : " ct-foto--teks"}`}>{t.sampul ? <img src={t.sampul.kecil ?? t.sampul.src} alt="" loading="lazy" /> : <SampulTeks t={t} kecil bahasa={bahasa} />}</span>
                            <span className="ct-item__teks">
                              <span className="label">{t.kategoriTampil}{t.bahasaAsli ? ` · ${t0.asli}` : ""}</span>
                              <span className="ct-item__judul ct-judul-tautan" lang={t.bahasaAsli}>{t.judul}</span>
                              <span className="ct-item__ringkas" lang={t.bahasaAsli}>{t.ringkas}</span>
                            </span>
                            <span className="ct-item__meta">
                              <time className="mono" dateTime={t.tanggal}>{tanggalTitik(t.tanggal)}</time>
                              <span className="muted">{waktuBaca(t)} {t0.baca}</span>
                            </span>
                          </a>
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
              </section>
            )}
          </>
        )}

        <Ajakan bahasa={bahasa} />
      </main>

      <Kaki bahasa={bahasa} jalurIni="/catatan" />
    </>
  );
}
