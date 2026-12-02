import type { Metadata } from "next";
import Image from "next/image";
import { Header } from "@/components/Header";
import { Kaki } from "@/components/Kaki";
import { Ikon } from "@/components/Ikon";
import { SalinSurel } from "@/components/SalinSurel";
import { adaCatatan } from "@/lib/catatan";
import { situs as s } from "@/lib/content";
import { PDF, ZIP, daftarCarousel, mb, pkUrl, ukuranUtama } from "@/lib/press-kit";
import "./press-kit.css";

export const metadata: Metadata = {
  title: "Press kit",
  description:
    "Press kit film dokumenter Ketika Ingatan Mengering (The Drying Memory): sinopsis, fakta film, kredit, poster, key art, logo, dan foto untuk media dan penyelenggara pemutaran.",
  alternates: { canonical: "/press-kit" },
};

/*
 * Semua file press kit (PDF, ZIP, gambar resolusi penuh, logo) disimpan di bucket publik
 * Supabase Storage "press-kit" dengan path tetap. Ganti file lewat /admin/press-kit;
 * folder baru instagram/carousel-<slug>/ otomatis tampil sebagai grup carousel.
 */

const LOGLINE =
  "Hampir satu tahun setelah banjir ekologis 26 November 2025, tiga orang yang terlibat langsung dalam kerja-kerja solidaritas merajut ingatan mereka menjadi arsip alternatif tentang bencana yang belum selesai.";

const FAKTA: [string, string][] = [
  ["Jenis", "Film dokumenter"],
  ["Durasi", "45 menit"],
  ["Lokasi", "Aceh, Indonesia"],
  ["Tahun", "2026"],
  ["Sutradara", "Muhammad Hendri"],
  ["Inisiator", "HUMANSIGHT"],
  ["Peristiwa", "Banjir ekologis Aceh–Sumatra, 26 November 2025"],
  ["Pemutaran", "Segera diumumkan"],
];

const SINGKAT =
  "Hampir satu tahun sejak banjir ekologis melanda Sumatra pada 26 November 2025, banyak warga masih berhadapan dengan kehidupan yang belum pulih. Ketika banjir kembali datang ke Aceh pada November 2026, ingatan tentang bencana sebelumnya seakan kembali basah. Film ini berangkat dari ingatan tiga orang, Muhammad Habibi, Shafira Maulizar, dan Arifa Safura, yang tidak sekadar menyaksikan, tetapi terlibat, bergerak, merawat, menyelidiki, membantu, dan mengalami.";

const INGGRIS = [
  "Almost a year after the ecological flood of 26 November 2025, three people who were directly involved in solidarity work weave their memories into an alternative archive of a disaster that is not yet over.",
  "Almost a year after an ecological flood struck Sumatra on 26 November 2025, many residents still face lives that have not recovered. Homes, land, work, memory and a sense of safety do not always return when the water recedes. When floods returned to Aceh in November 2026, the memory of the earlier disaster became wet again.",
  "The film follows the memories of Muhammad Habibi, Shafira Maulizar and Arifa Safura, who did not simply witness the disaster: they took part, organised, cared, investigated, helped and lived through it. Built from personal archives, interviews, participation and co-creation, The Drying Memory makes room for stories that never made it into official reports or statistics.",
];

type Berkas = { judul: string; file: string; ukuran: string; rasio: string };

const POSTER: Berkas[] = [
  { judul: "Poster resmi", file: "poster/poster-ketika-ingatan-mengering-2400x3600.jpg", ukuran: "2400 × 3600 px, JPG", rasio: "2 / 3" },
  { judul: "Dinding garis banjir", file: "keyart/dinding-garis-banjir.jpg", ukuran: "2352 × 3520 px, tanpa teks", rasio: "2 / 3" },
  { judul: "Foto basah", file: "keyart/foto-basah-vertikal.jpg", ukuran: "1536 × 2736 px, tanpa teks", rasio: "2 / 3" },
  { judul: "Lumpur retak", file: "keyart/lumpur-retak-lebar.jpg", ukuran: "2736 × 1536 px, tanpa teks", rasio: "16 / 9" },
];

const FEED: Berkas[] = [
  ["01", "Pengumuman", "feed-01-pengumuman"],
  ["02", "Kutipan", "feed-02-kutipan"],
  ["03", "Muhammad Habibi", "feed-03-karakter-muhammad-habibi"],
  ["04", "Shafira Maulizar", "feed-04-karakter-shafira-maulizar"],
  ["05", "Arifa Safura", "feed-05-karakter-arifa-safura"],
  ["06", "Kredit", "feed-06-kredit"],
  ["07", "Peringatan 26.11", "feed-07-peringatan-26-november"],
].map(([n, j, f]) => ({ judul: `${n} ${j}`, file: `instagram/${f}.jpg`, ukuran: "1080 × 1350 px", rasio: "4 / 5" }));

const STORY: Berkas[] = [
  { judul: "Story: Segera", file: "instagram/story-01-segera.jpg", ukuran: "1080 × 1920 px", rasio: "9 / 16" },
  { judul: "Story: Arsip alternatif", file: "instagram/story-02-arsip-alternatif.jpg", ukuran: "1080 × 1920 px", rasio: "9 / 16" },
];

const nomor = (i: number) => String(i + 1).padStart(2, "0");
const slide = (folder: string, n: number): Berkas[] =>
  Array.from({ length: n }, (_, i) => ({ judul: `Slide ${nomor(i)}`, file: `instagram/${folder}/${nomor(i)}.jpg`, ukuran: "1080 × 1350 px", rasio: "4 / 5" }));
const story = (awalan: string, n: number): Berkas[] =>
  Array.from({ length: n }, (_, i) => ({ judul: `Story ${nomor(i)}`, file: `instagram/${awalan}-${nomor(i)}.jpg`, ukuran: "1080 × 1920 px", rasio: "9 / 16" }));

const BANNER: Berkas[] = [
  { judul: "Thumbnail atau slide", file: "banner/thumbnail-16x9-1920x1080.jpg", ukuran: "1920 × 1080 px", rasio: "16 / 9" },
  { judul: "Banner YouTube", file: "banner/youtube-channel-2560x1440.jpg", ukuran: "2560 × 1440 px", rasio: "16 / 9" },
  { judul: "Header X atau web", file: "banner/x-header-1500x500.jpg", ukuran: "1500 × 500 px", rasio: "3 / 1" },
];

const LOGO: { judul: string; file: string; gelap?: boolean }[] = [
  { judul: "Logo judul, gelap", file: "logo-judul-ink" },
  { judul: "Logo judul, terang", file: "logo-judul-paper", gelap: true },
  { judul: "Horizontal, gelap", file: "logo-horizontal-ink" },
  { judul: "Horizontal, terang", file: "logo-horizontal-paper", gelap: true },
  { judul: "Simbol tetes retak", file: "simbol-ink" },
  { judul: "Simbol, terang", file: "simbol-paper", gelap: true },
  { judul: "Stempel Arsip Warga", file: "stempel-arsip-warga-ink" },
  { judul: "Stempel, terang", file: "stempel-arsip-warga-paper", gelap: true },
  { judul: "HUMANSIGHT, gelap", file: "humansight-logo-ink" },
  { judul: "HUMANSIGHT, terang", file: "humansight-logo-paper", gelap: true },
];

const FOTO: { nama: string; peran: string; file: string }[] = [
  { nama: "Muhammad Habibi", peran: "Ko-kreator", file: "muhammad-habibi" },
  { nama: "Shafira Maulizar", peran: "Ko-kreator", file: "shafira-maulizar" },
  { nama: "Arifa Safura", peran: "Ko-kreator", file: "arifa-safura" },
  { nama: "Muhammad Hendri", peran: "Sutradara", file: "muhammad-hendri" },
  { nama: "Hafid Akbar", peran: "Produser", file: "hafid-akbar" },
  { nama: "Muhammad Chandra Rizqi", peran: "Produser", file: "muhammad-chandra-rizqi" },
  { nama: "Muhammad Maulana", peran: "Produser", file: "muhammad-maulana" },
];

const rasioKe = (r: string) => {
  const [w, h] = r.split("/").map((x) => Number(x.trim()));
  return { width: 480, height: Math.round((480 * h) / w) };
};

function Kartu({ b }: { b: Berkas }) {
  return (
    <a className="pk-item" href={pkUrl(b.file)} target="_blank" rel="noopener">
      <Image src={pkUrl(b.file)} alt={b.judul} {...rasioKe(b.rasio)} sizes="(max-width: 600px) 50vw, 240px" style={{ aspectRatio: b.rasio, height: "auto" }} />
      <span className="pk-item__judul">{b.judul}</span>
      <span className="pk-item__meta mono">{b.ukuran}</span>
    </a>
  );
}

export const revalidate = 600;

export default async function PressKit() {
  const [, produser, ko] = s.tim;
  const sutradara = s.tim[0];
  const lengkap = [...s.tentang.paragraf, s.pernyataan.catatan];
  const [carousel, ukuran] = await Promise.all([daftarCarousel(), ukuranUtama()]);
  const pdf = pkUrl(PDF);
  const zip = pkUrl(ZIP, ZIP);

  return (
    <>
      <Header aktif="/press-kit" catatan={await adaCatatan()} />

      <main className="pk">
        <header className="section pk-hero">
          <div className="wrap pk-hero__grid">
            <figure className="pk-hero__poster">
              <Image src={pkUrl("poster/poster-ketika-ingatan-mengering-2400x3600.jpg")} width={800} height={1200} priority sizes="(max-width: 900px) 380px, 40vw" alt="Poster film Ketika Ingatan Mengering: dinding rumah dengan garis bekas banjir dan foto keluarga yang luntur." />
              <figcaption className="label">Poster resmi. Latar poster adalah ilustrasi AI, bukan cuplikan film.</figcaption>
            </figure>
            <div className="pk-hero__isi">
              <p className="label">Press kit untuk media dan penyelenggara pemutaran</p>
              <h1 className="display pk-hero__judul">Ketika Ingatan <span>Mengering</span></h1>
              <p className="judul pk-hero__intl">{s.judulInternasional}</p>
              <p className="pk-hero__logline">{LOGLINE}</p>
              <dl className="pk-fakta">
                {FAKTA.map(([k, v]) => (
                  <div key={k}><dt className="label">{k}</dt><dd>{v}</dd></div>
                ))}
              </dl>
              <div className="btn-row">
                <a className="btn btn--solid" href="#baca">
                  Baca press kit <Ikon nama="arrow-down" ukuran={16} />
                </a>
                <a className="btn" href={pkUrl(PDF, PDF)}>
                  <Ikon nama="download" ukuran={16} /> PDF{mb(ukuran.pdf) ? `, ${mb(ukuran.pdf)}` : ""}
                </a>
                <a className="btn" href={zip}>
                  <Ikon nama="download" ukuran={16} /> Semua materi (ZIP{mb(ukuran.zip) ? `, ${mb(ukuran.zip)}` : ""})
                </a>
              </div>
            </div>
          </div>
        </header>

        <section id="baca" className="section pk-sec pk-baca">
          <div className="wrap">
            <div className="pk-baca__kepala">
              <div>
                <p className="label">Lembar pers</p>
                <h2 className="judul h2">Baca langsung di sini.</h2>
              </div>
              <div className="btn-row">
                <a className="btn" href={pdf} target="_blank" rel="noopener">Buka layar penuh <Ikon nama="arrow-up-right" ukuran={14} /></a>
                <a className="btn btn--solid" href={pkUrl(PDF, PDF)}><Ikon nama="download" ukuran={16} /> Unduh PDF</a>
              </div>
            </div>
            <div className="pk-baca__bingkai">
              <iframe src={`${pdf}#view=FitH&pagemode=none`} title="Press kit Ketika Ingatan Mengering (PDF)" loading="lazy" />
            </div>
            <a className="pk-baca__ponsel" href={pdf} target="_blank" rel="noopener">
              <Image src={pkUrl("poster/poster-ketika-ingatan-mengering-2400x3600.jpg")} width={240} height={360} sizes="96px" alt="" />
              <span>
                <span className="judul">Buka press kit (PDF)</span>
                <span className="pk-item__meta mono">Sinopsis, pernyataan, kredit, kontak{mb(ukuran.pdf) ? ` · ${mb(ukuran.pdf)}` : ""}</span>
              </span>
              <Ikon nama="arrow-up-right" ukuran={18} />
            </a>
          </div>
        </section>

        <section id="sinopsis" className="section pk-sec">
          <div className="wrap">
            <div className="row">
              <p className="row__label label">Sinopsis</p>
              <div className="row__body">
                <h2 className="judul h2">{s.tentang.judul}</h2>
                <div className="pk-dua">
                  <div className="prose">
                    <p className="label">Sinopsis singkat</p>
                    <p className="lede">{SINGKAT}</p>
                  </div>
                  <blockquote className="judul pk-kutip">“Rumah, tanah, pekerjaan, ingatan, dan rasa aman tidak selalu kembali bersama surutnya air.”</blockquote>
                </div>
                <details className="pk-lipat" open>
                  <summary className="btn">Sinopsis lengkap <Ikon nama="arrow-down" ukuran={16} /></summary>
                  <div className="prose pk-lipat__isi">
                    {lengkap.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
                  </div>
                </details>
                <details className="pk-lipat" lang="en">
                  <summary className="btn">In English <Ikon nama="arrow-down" ukuran={16} /></summary>
                  <div className="prose pk-lipat__isi">
                    <p><strong>Logline.</strong> {INGGRIS[0]}</p>
                    <p><strong>Synopsis.</strong> {INGGRIS[1]}</p>
                    <p>{INGGRIS[2]}</p>
                  </div>
                </details>
              </div>
            </div>
          </div>
        </section>

        <section className="section dark on-dark pk-pernyataan">
          <div className="dark__tex" aria-hidden="true" />
          <div className="wrap dark__in">
            <p className="label">Pernyataan pembuat film</p>
            <p className="judul pk-pernyataan__teks">
              {s.pernyataan.pembuka} <span>{s.pernyataan.penutup}</span>
            </p>
            <p className="pk-pernyataan__kecil">Film ini kami kerjakan melalui jaringan pertemanan dan solidaritas, dengan komitmen untuk terus bekerja bersama di tengah kondisi sosial-ekonomi yang tidak mudah.</p>
          </div>
        </section>

        <section id="kredit" className="section pk-sec">
          <div className="wrap">
            <div className="row">
              <p className="row__label label">Ko-kreasi dan kredit</p>
              <div className="row__body">
                <h2 className="judul h2">Mereka bukan saksi dari kejauhan.</h2>
                <ul className="pk-ko">
                  {ko.orang.map((o) => (
                    <li key={o.nama}>
                      <img src={o.foto} alt="" loading="lazy" />
                      <div><p className="judul pk-nama">{o.nama}</p><p className="muted">{"baris" in o ? o.baris : ""}</p></div>
                    </li>
                  ))}
                </ul>
                <dl className="pk-kredit">
                  <div><dt className="label">Sebuah inisiatif</dt><dd className="judul">{s.inisiator.nama}</dd></div>
                  <div><dt className="label">{sutradara.peran}</dt><dd className="judul">{sutradara.orang.map((o) => o.nama).join("\n")}</dd></div>
                  <div><dt className="label">{ko.peran}</dt><dd className="judul">{ko.orang.map((o) => o.nama).join("\n")}</dd></div>
                  <div><dt className="label">{produser.peran}</dt><dd className="judul">{produser.orang.map((o) => o.nama).join("\n")}</dd>{produser.keterangan && <p className="muted pk-kecil">{produser.keterangan}.</p>}</div>
                </dl>
                <p className="pk-catatan">Cara menulis kredit: <em>Ketika Ingatan Mengering</em> (The Drying Memory, 2026). Sutradara Muhammad Hendri. Sebuah inisiatif HUMANSIGHT.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="unduh" className="section pk-sec">
          <div className="wrap">
            <div className="row">
              <p className="row__label label">Materi unduhan</p>
              <div className="row__body">
                <h2 className="judul h2">Poster, gambar, dan logo.</h2>
                <p className="pk-catatan">Klik gambar untuk membuka file resolusi penuh, atau unduh semuanya sekaligus dalam <a href={zip}>satu file ZIP</a>.</p>

                <div className="pk-grup">
                  <h3 className="judul pk-grup__judul">Poster dan key art</h3>
                  <div className="pk-grid pk-grid--lebar">{POSTER.map((b) => <Kartu key={b.file} b={b} />)}</div>
                  <p className="pk-catatan">Latar poster dan key art adalah ilustrasi yang dibuat dengan AI, bukan cuplikan film. Sertakan keterangan “Ilustrasi” bila dipakai di luar desain aslinya.</p>
                </div>

                <div className="pk-grup">
                  <h3 className="judul pk-grup__judul">Instagram</h3>
                  <div className="pk-grid">{FEED.map((b) => <Kartu key={b.file} b={b} />)}</div>
                  <div className="pk-grid pk-grid--story">{STORY.map((b) => <Kartu key={b.file} b={b} />)}</div>
                </div>

                {carousel.map((c) => (
                  <div className="pk-grup" key={c.folder}>
                    <h3 className="judul pk-grup__judul">Carousel: {c.judul}</h3>
                    <p className="pk-catatan">{c.asal}, {c.slide} slide.{c.jumlahStory ? ` Disertai ${c.jumlahStory} frame Story.` : ""}{c.catatan ? ` ${c.catatan}` : ""}</p>
                    <div className="pk-grid">{slide(c.folder, c.slide).map((b) => <Kartu key={b.file} b={b} />)}</div>
                    {c.story && <div className="pk-grid pk-grid--story">{story(c.story, c.jumlahStory).map((b) => <Kartu key={b.file} b={b} />)}</div>}
                  </div>
                ))}

                <div className="pk-grup">
                  <h3 className="judul pk-grup__judul">Banner dan thumbnail</h3>
                  <div className="pk-grid pk-grid--lebar">{BANNER.map((b) => <Kartu key={b.file} b={b} />)}</div>
                </div>

                <div className="pk-grup">
                  <h3 className="judul pk-grup__judul">Logo, SVG vektor</h3>
                  <div className="pk-logo">
                    {LOGO.map((l) => (
                      <a key={l.file} className={`pk-logo__item${l.gelap ? " pk-logo__item--gelap" : ""}`} href={pkUrl(`logo/${l.file}.svg`)} target="_blank" rel="noopener">
                        <span className="pk-logo__bidang"><img src={pkUrl(`logo/${l.file}.svg`)} alt={l.judul} loading="lazy" /></span>
                        <span className="pk-item__meta mono">{l.judul}</span>
                      </a>
                    ))}
                  </div>
                </div>

                <div className="pk-grup">
                  <h3 className="judul pk-grup__judul">Foto ko-kreator dan tim</h3>
                  <div className="pk-grid pk-grid--foto">
                    {FOTO.map((f) => (
                      <a key={f.file} className="pk-item" href={pkUrl(`foto-tim/${f.file}.jpg`)} target="_blank" rel="noopener">
                        <Image src={pkUrl(`foto-tim/${f.file}.jpg`)} alt={f.nama} width={320} height={320} sizes="(max-width: 600px) 50vw, 200px" style={{ aspectRatio: "1", height: "auto" }} />
                        <span className="pk-item__judul">{f.nama}</span>
                        <span className="pk-item__meta mono">{f.peran}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="ketentuan" className="section pk-sec">
          <div className="wrap">
            <div className="row">
              <p className="row__label label">Ketentuan dan kontak</p>
              <div className="row__body pk-dua">
                <div>
                  <h2 className="judul h3">Untuk media dan penyelenggara.</h2>
                  <ul className="pk-aturan">
                    <li>Materi di halaman ini boleh dipakai untuk pemberitaan, ulasan, dan promosi pemutaran film <em>Ketika Ingatan Mengering</em>.</li>
                    <li>Tulis judul sebagai <strong>Ketika Ingatan Mengering</strong> (judul internasional: <strong>The Drying Memory</strong>) dan sebut HUMANSIGHT sebagai inisiator.</li>
                    <li>Jangan memotong, mengubah warna, atau menambah teks pada poster dan logo.</li>
                    <li>Untuk wawancara, cuplikan film, atau permintaan pemutaran, tulis ke email di samping.</li>
                  </ul>
                </div>
                <div>
                  <h2 className="judul h3">Hubungi kami.</h2>
                  <dl className="pk-kontak">
                    <div><dt className="label">Email</dt><dd><a href={`mailto:${s.email}`}>{s.email}</a></dd></div>
                    <div><dt className="label">Instagram film</dt><dd><a href={s.instagram} target="_blank" rel="noopener">@filmketikaingatanmengering</a></dd></div>
                    <div><dt className="label">Inisiator</dt><dd><a href={s.inisiator.instagram} target="_blank" rel="noopener">@humansight.id</a></dd></div>
                    <div><dt className="label">Tagar</dt><dd>#KetikaIngatanMengering #ArsipWarga #MerawatIngatan #WargaBantuWarga #BanjirAceh</dd></div>
                  </dl>
                  <div style={{ marginTop: 20 }}><SalinSurel surel={s.email} /></div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Kaki />
    </>
  );
}
