import type { Metadata } from "next";
import Image from "next/image";
import { Header } from "@/components/Header";
import { Kaki } from "@/components/Kaki";
import { Ikon } from "@/components/Ikon";
import { SalinSurel } from "@/components/SalinSurel";
import { adaCatatan } from "@/lib/catatan";
import { situsUntuk } from "@/lib/content";
import { PDF, ZIP, carouselInggris, daftarCarousel, mb, pkUrl, ukuranUtama } from "@/lib/press-kit";
import { alternatif, type Bahasa } from "@/lib/i18n";
import "./press-kit.css";

export function metadataPressKit(bahasa: Bahasa): Metadata {
  return bahasa === "en"
    ? {
        title: "Press kit",
        description:
          "Press kit for the documentary The Drying Memory (Ketika Ingatan Mengering): synopsis, film facts, credits, posters, key art, logos and photos for media and screening hosts.",
        alternates: alternatif(bahasa, "/press-kit"),
      }
    : {
        title: "Press kit",
        description:
          "Press kit film dokumenter Ketika Ingatan Mengering (The Drying Memory): sinopsis, fakta film, kredit, poster, key art, logo, dan foto untuk media dan penyelenggara pemutaran.",
        alternates: alternatif(bahasa, "/press-kit"),
      };
}

/*
 * Semua file press kit (PDF, ZIP, gambar resolusi penuh, logo) disimpan di bucket publik
 * Supabase Storage "press-kit" dengan path tetap. Ganti file lewat /admin/press-kit;
 * folder baru instagram/carousel-<slug>/ otomatis tampil sebagai grup carousel.
 */


type Dua = { en: string; id: string };

const LOGLINE: Dua = {
  en: "A year after the ecological flood of 26 November 2025, three people who were directly involved in solidarity work weave their memories into an alternative archive of a disaster that is not yet over.",
  id: "Setelah setahun berlalu sejak banjir ekologis 26 November 2025, tiga orang yang terlibat langsung dalam kerja-kerja solidaritas merajut ingatan mereka menjadi arsip alternatif tentang bencana yang belum selesai.",
};

const FAKTA: Record<Bahasa, [string, string][]> = {
  en: [
    ["Type", "Documentary"],
    ["Running time", "45 minutes"],
    ["Location", "Aceh, Indonesia"],
    ["Year", "2026"],
    ["Director", "Muhammad Hendri"],
    ["Initiator", "HUMANSIGHT"],
    ["Event", "Ecological flood in Aceh and Sumatra, 26 November 2025"],
    ["Screenings", "To be announced"],
  ],
  id: [
    ["Jenis", "Film dokumenter"],
    ["Durasi", "45 menit"],
    ["Lokasi", "Aceh, Indonesia"],
    ["Tahun", "2026"],
    ["Sutradara", "Muhammad Hendri"],
    ["Inisiator", "HUMANSIGHT"],
    ["Peristiwa", "Banjir ekologis Aceh–Sumatra, 26 November 2025"],
    ["Pemutaran", "Segera diumumkan"],
  ],
};

const SINGKAT: Dua = {
  en: "A year after an ecological flood struck Sumatra on 26 November 2025, many residents still face lives that have not recovered. When floods returned to Aceh in November 2026, the memory of the earlier disaster became wet again. The film begins from the memories of three people, Muhammad Habibi, Shafira Maulizar and Arifa Safura, who did not simply witness the disaster: they took part, organised, cared, investigated, helped and lived through it.",
  id: "Setelah setahun berlalu sejak banjir ekologis melanda Sumatra pada 26 November 2025, banyak warga masih berhadapan dengan kehidupan yang belum pulih. Ketika banjir kembali datang ke Aceh pada November 2026, ingatan tentang bencana sebelumnya seakan kembali basah. Film ini berangkat dari ingatan tiga orang, Muhammad Habibi, Shafira Maulizar, dan Arifa Safura, yang tidak sekadar menyaksikan, tetapi terlibat, bergerak, merawat, menyelidiki, membantu, dan mengalami.",
};

const KUTIP: Dua = {
  en: "“Homes, land, work, memory and a sense of safety do not always return when the water recedes.”",
  id: "“Rumah, tanah, pekerjaan, ingatan, dan rasa aman tidak selalu kembali bersama surutnya air.”",
};

const TEKS = {
  en: {
    posterAlt: "Poster for The Drying Memory: a house wall with flood marks and a faded family photo.",
    posterKet: "Official poster. The poster background is an AI illustration, not a still from the film.",
    label: "Press kit for media and screening hosts",
    judul: ["The Drying", "Memory"],
    judulLain: "Ketika Ingatan Mengering (Indonesian title)",
    baca: "Read the press kit",
    semua: "All materials",
    lembar: "Press notes",
    bacaDiSini: "Read it right here.",
    layarPenuh: "Open full screen",
    unduhPdf: "Download PDF",
    iframe: "The Drying Memory press kit (PDF)",
    pdfBuka: "Open the press kit (PDF)",
    pdfIsi: "Synopsis, statements, credits, contact",
    sinopsis: "Synopsis",
    singkat: "Short synopsis",
    lengkap: "Full synopsis",
    lain: "Dalam Bahasa Indonesia",
    pernyataan: "Filmmakers' statement",
    proses: "We made this film through networks of friendship and solidarity, committed to keep working together in social and economic conditions that are far from easy.",
    kredit: "Co-creation and credits",
    bukanSaksi: "They are not witnesses from afar.",
    inisiatif: "An initiative of",
    caraKredit: <>How to credit: <em>The Drying Memory</em> (Ketika Ingatan Mengering, 2026). Directed by Muhammad Hendri. An initiative of HUMANSIGHT.</>,
    materi: "Downloads",
    materiJudul: "Posters, images and logos.",
    klik: "Click an image to open the full-resolution file, or download everything at once in",
    zipSatu: "a single ZIP file",
    posterGrup: "Posters and key art",
    posterCatatan: "The poster and key art backgrounds are illustrations made with AI, not stills from the film. Credit them as “Illustration” if used outside their original design.",
    instagram: "Instagram (in Indonesian)",
    carousel: "Carousel",
    slideKet: (asal: string, n: number, st: number, cat?: string) => `${asal}, ${n} slides in Indonesian.${st ? ` With ${st} Story frames.` : ""}${cat ? ` ${cat}` : ""}`,
    banner: "Banners and thumbnails",
    logo: "Logos, vector SVG",
    foto: "Photos of the co-creators and team",
    ketentuan: "Terms and contact",
    untuk: "For media and screening hosts.",
    aturan: [
      <>The materials on this page may be used for news coverage, reviews and promotion of screenings of <em>The Drying Memory</em>.</>,
      <>Write the title as <strong>The Drying Memory</strong> (Indonesian title: <strong>Ketika Ingatan Mengering</strong>) and credit HUMANSIGHT as the initiator.</>,
      <>Do not crop, recolour or add text to the poster and logos.</>,
      <>For interviews, film clips or screening requests, write to the email alongside.</>,
    ],
    hubungi: "Get in touch.",
    igFilm: "Film on Instagram",
    inisiator: "Initiator",
    tagar: "Hashtags",
  },
  id: {
    posterAlt: "Poster film Ketika Ingatan Mengering: dinding rumah dengan garis bekas banjir dan foto keluarga yang luntur.",
    posterKet: "Poster resmi. Latar poster adalah ilustrasi AI, bukan cuplikan film.",
    label: "Press kit untuk media dan penyelenggara pemutaran",
    judul: ["Ketika Ingatan", "Mengering"],
    judulLain: "The Drying Memory",
    baca: "Baca press kit",
    semua: "Semua materi",
    lembar: "Lembar pers",
    bacaDiSini: "Baca langsung di sini.",
    layarPenuh: "Buka layar penuh",
    unduhPdf: "Unduh PDF",
    iframe: "Press kit Ketika Ingatan Mengering (PDF)",
    pdfBuka: "Buka press kit (PDF)",
    pdfIsi: "Sinopsis, pernyataan, kredit, kontak",
    sinopsis: "Sinopsis",
    singkat: "Sinopsis singkat",
    lengkap: "Sinopsis lengkap",
    lain: "In English",
    pernyataan: "Pernyataan pembuat film",
    proses: "Film ini kami kerjakan melalui jaringan pertemanan dan solidaritas, dengan komitmen untuk terus bekerja bersama di tengah kondisi sosial-ekonomi yang tidak mudah.",
    kredit: "Ko-kreasi dan kredit",
    bukanSaksi: "Mereka bukan saksi dari kejauhan.",
    inisiatif: "Sebuah inisiatif",
    caraKredit: <>Cara menulis kredit: <em>Ketika Ingatan Mengering</em> (The Drying Memory, 2026). Sutradara Muhammad Hendri. Sebuah inisiatif HUMANSIGHT.</>,
    materi: "Materi unduhan",
    materiJudul: "Poster, gambar, dan logo.",
    klik: "Klik gambar untuk membuka file resolusi penuh, atau unduh semuanya sekaligus dalam",
    zipSatu: "satu file ZIP",
    posterGrup: "Poster dan key art",
    posterCatatan: "Latar poster dan key art adalah ilustrasi yang dibuat dengan AI, bukan cuplikan film. Sertakan keterangan “Ilustrasi” bila dipakai di luar desain aslinya.",
    instagram: "Instagram",
    carousel: "Carousel",
    slideKet: (asal: string, n: number, st: number, cat?: string) => `${asal}, ${n} slide.${st ? ` Disertai ${st} frame Story.` : ""}${cat ? ` ${cat}` : ""}`,
    banner: "Banner dan thumbnail",
    logo: "Logo, SVG vektor",
    foto: "Foto ko-kreator dan tim",
    ketentuan: "Ketentuan dan kontak",
    untuk: "Untuk media dan penyelenggara.",
    aturan: [
      <>Materi di halaman ini boleh dipakai untuk pemberitaan, ulasan, dan promosi pemutaran film <em>Ketika Ingatan Mengering</em>.</>,
      <>Tulis judul sebagai <strong>Ketika Ingatan Mengering</strong> (judul internasional: <strong>The Drying Memory</strong>) dan sebut HUMANSIGHT sebagai inisiator.</>,
      <>Jangan memotong, mengubah warna, atau menambah teks pada poster dan logo.</>,
      <>Untuk wawancara, cuplikan film, atau permintaan pemutaran, tulis ke email di samping.</>,
    ],
    hubungi: "Hubungi kami.",
    igFilm: "Instagram film",
    inisiator: "Inisiator",
    tagar: "Tagar",
  },
};

type Berkas = { judul: Dua; file: string; ukuran: Dua; rasio: string };
const sama = (t: string): Dua => ({ en: t, id: t });

const POSTER: Berkas[] = [
  { judul: { en: "Official poster", id: "Poster resmi" }, file: "poster/poster-ketika-ingatan-mengering-2400x3600.jpg", ukuran: sama("2400 × 3600 px, JPG"), rasio: "2 / 3" },
  { judul: { en: "Flood-line wall", id: "Dinding garis banjir" }, file: "keyart/dinding-garis-banjir.jpg", ukuran: { en: "2352 × 3520 px, no text", id: "2352 × 3520 px, tanpa teks" }, rasio: "2 / 3" },
  { judul: { en: "Wet photograph", id: "Foto basah" }, file: "keyart/foto-basah-vertikal.jpg", ukuran: { en: "1536 × 2736 px, no text", id: "1536 × 2736 px, tanpa teks" }, rasio: "2 / 3" },
  { judul: { en: "Cracked mud", id: "Lumpur retak" }, file: "keyart/lumpur-retak-lebar.jpg", ukuran: { en: "2736 × 1536 px, no text", id: "2736 × 1536 px, tanpa teks" }, rasio: "16 / 9" },
];

const FEED: Berkas[] = (
  [
    ["01", "Announcement", "Pengumuman", "feed-01-pengumuman"],
    ["02", "Quote", "Kutipan", "feed-02-kutipan"],
    ["03", "Muhammad Habibi", "Muhammad Habibi", "feed-03-karakter-muhammad-habibi"],
    ["04", "Shafira Maulizar", "Shafira Maulizar", "feed-04-karakter-shafira-maulizar"],
    ["05", "Arifa Safura", "Arifa Safura", "feed-05-karakter-arifa-safura"],
    ["06", "Credits", "Kredit", "feed-06-kredit"],
    ["07", "Remembering 26.11", "Peringatan 26.11", "feed-07-peringatan-26-november"],
  ] as const
).map(([n, en, id, f]) => ({ judul: { en: `${n} ${en}`, id: `${n} ${id}` }, file: `instagram/${f}.jpg`, ukuran: sama("1080 × 1350 px"), rasio: "4 / 5" }));

const STORY: Berkas[] = [
  { judul: { en: "Story: Coming soon", id: "Story: Segera" }, file: "instagram/story-01-segera.jpg", ukuran: sama("1080 × 1920 px"), rasio: "9 / 16" },
  { judul: { en: "Story: Alternative archive", id: "Story: Arsip alternatif" }, file: "instagram/story-02-arsip-alternatif.jpg", ukuran: sama("1080 × 1920 px"), rasio: "9 / 16" },
];

const nomor = (i: number) => String(i + 1).padStart(2, "0");
const slide = (folder: string, n: number): Berkas[] =>
  Array.from({ length: n }, (_, i) => ({ judul: sama(`Slide ${nomor(i)}`), file: `instagram/${folder}/${nomor(i)}.jpg`, ukuran: sama("1080 × 1350 px"), rasio: "4 / 5" }));
const story = (awalan: string, n: number): Berkas[] =>
  Array.from({ length: n }, (_, i) => ({ judul: sama(`Story ${nomor(i)}`), file: `instagram/${awalan}-${nomor(i)}.jpg`, ukuran: sama("1080 × 1920 px"), rasio: "9 / 16" }));

const BANNER: Berkas[] = [
  { judul: { en: "Thumbnail or slide", id: "Thumbnail atau slide" }, file: "banner/thumbnail-16x9-1920x1080.jpg", ukuran: sama("1920 × 1080 px"), rasio: "16 / 9" },
  { judul: { en: "YouTube banner", id: "Banner YouTube" }, file: "banner/youtube-channel-2560x1440.jpg", ukuran: sama("2560 × 1440 px"), rasio: "16 / 9" },
  { judul: { en: "X or web header", id: "Header X atau web" }, file: "banner/x-header-1500x500.jpg", ukuran: sama("1500 × 500 px"), rasio: "3 / 1" },
];

const LOGO: { judul: Dua; file: string; gelap?: boolean }[] = [
  { judul: { en: "Title logo, dark", id: "Logo judul, gelap" }, file: "logo-judul-ink" },
  { judul: { en: "Title logo, light", id: "Logo judul, terang" }, file: "logo-judul-paper", gelap: true },
  { judul: { en: "Horizontal, dark", id: "Horizontal, gelap" }, file: "logo-horizontal-ink" },
  { judul: { en: "Horizontal, light", id: "Horizontal, terang" }, file: "logo-horizontal-paper", gelap: true },
  { judul: { en: "Cracked drop symbol", id: "Simbol tetes retak" }, file: "simbol-ink" },
  { judul: { en: "Symbol, light", id: "Simbol, terang" }, file: "simbol-paper", gelap: true },
  { judul: { en: "Citizen Archive stamp", id: "Stempel Arsip Warga" }, file: "stempel-arsip-warga-ink" },
  { judul: { en: "Stamp, light", id: "Stempel, terang" }, file: "stempel-arsip-warga-paper", gelap: true },
  { judul: { en: "HUMANSIGHT, dark", id: "HUMANSIGHT, gelap" }, file: "humansight-logo-ink" },
  { judul: { en: "HUMANSIGHT, light", id: "HUMANSIGHT, terang" }, file: "humansight-logo-paper", gelap: true },
];

const KO: Dua = { en: "Co-creator", id: "Ko-kreator" };
const FOTO: { nama: string; peran: Dua; file: string }[] = [
  { nama: "Muhammad Habibi", peran: KO, file: "muhammad-habibi" },
  { nama: "Shafira Maulizar", peran: KO, file: "shafira-maulizar" },
  { nama: "Arifa Safura", peran: KO, file: "arifa-safura" },
  { nama: "Muhammad Hendri", peran: { en: "Director", id: "Sutradara" }, file: "muhammad-hendri" },
  { nama: "Hafid Akbar", peran: { en: "Producer", id: "Produser" }, file: "hafid-akbar" },
  { nama: "Muhammad Chandra Rizqi", peran: { en: "Producer", id: "Produser" }, file: "muhammad-chandra-rizqi" },
  { nama: "Muhammad Maulana", peran: { en: "Producer", id: "Produser" }, file: "muhammad-maulana" },
];

const rasioKe = (r: string) => {
  const [w, h] = r.split("/").map((x) => Number(x.trim()));
  return { width: 480, height: Math.round((480 * h) / w) };
};

function Kartu({ b, bahasa }: { b: Berkas; bahasa: Bahasa }) {
  return (
    <a className="pk-item" href={pkUrl(b.file)} target="_blank" rel="noopener">
      <Image src={pkUrl(b.file)} alt={b.judul[bahasa]} {...rasioKe(b.rasio)} sizes="(max-width: 600px) 50vw, 240px" style={{ aspectRatio: b.rasio, height: "auto" }} />
      <span className="pk-item__judul">{b.judul[bahasa]}</span>
      <span className="pk-item__meta mono">{b.ukuran[bahasa]}</span>
    </a>
  );
}

export async function PressKit({ bahasa }: { bahasa: Bahasa }) {
  const s = situsUntuk(bahasa);
  const t = TEKS[bahasa];
  const lain: Bahasa = bahasa === "en" ? "id" : "en";
  const [, produser, ko] = s.tim;
  const sutradara = s.tim[0];
  const lengkap = [...s.tentang.paragraf, s.pernyataan.catatan];
  const [carouselAsli, ukuran] = await Promise.all([daftarCarousel(), ukuranUtama()]);
  const carousel = bahasa === "en" ? carouselAsli.map(carouselInggris) : carouselAsli;
  const pdf = pkUrl(PDF);
  const zip = pkUrl(ZIP, ZIP);
  // Teks bahasa lain di lipatan bawah sinopsis.
  const sinopsisLain = situsUntuk(lain).tentang.paragraf;

  return (
    <>
      <Header bahasa={bahasa} aktif="/press-kit" catatan={await adaCatatan()} />

      <main className="pk">
        <header className="section pk-hero">
          <div className="wrap pk-hero__grid">
            <figure className="pk-hero__poster">
              <Image src={pkUrl("poster/poster-ketika-ingatan-mengering-2400x3600.jpg")} width={800} height={1200} priority sizes="(max-width: 900px) 380px, 40vw" alt={t.posterAlt} />
              <figcaption className="label">{t.posterKet}</figcaption>
            </figure>
            <div className="pk-hero__isi">
              <p className="label">{t.label}</p>
              <h1 className="display pk-hero__judul">{t.judul[0]} <span>{t.judul[1]}</span></h1>
              <p className="judul pk-hero__intl">{t.judulLain}</p>
              <p className="pk-hero__logline">{LOGLINE[bahasa]}</p>
              <dl className="pk-fakta">
                {FAKTA[bahasa].map(([k, v]) => (
                  <div key={k}><dt className="label">{k}</dt><dd>{v}</dd></div>
                ))}
              </dl>
              <div className="btn-row">
                <a className="btn btn--solid" href="#baca">
                  {t.baca} <Ikon nama="arrow-down" ukuran={16} />
                </a>
                <a className="btn" href={pkUrl(PDF, PDF)}>
                  <Ikon nama="download" ukuran={16} /> PDF{mb(ukuran.pdf) ? `, ${mb(ukuran.pdf)}` : ""}
                </a>
                <a className="btn" href={zip}>
                  <Ikon nama="download" ukuran={16} /> {t.semua} (ZIP{mb(ukuran.zip) ? `, ${mb(ukuran.zip)}` : ""})
                </a>
              </div>
            </div>
          </div>
        </header>

        <section id="baca" className="section pk-sec pk-baca">
          <div className="wrap">
            <div className="pk-baca__kepala">
              <div>
                <p className="label">{t.lembar}</p>
                <h2 className="judul h2">{t.bacaDiSini}</h2>
              </div>
              <div className="btn-row">
                <a className="btn" href={pdf} target="_blank" rel="noopener">{t.layarPenuh} <Ikon nama="arrow-up-right" ukuran={14} /></a>
                <a className="btn btn--solid" href={pkUrl(PDF, PDF)}><Ikon nama="download" ukuran={16} /> {t.unduhPdf}</a>
              </div>
            </div>
            <div className="pk-baca__bingkai">
              <iframe src={`${pdf}#view=FitH&pagemode=none`} title={t.iframe} loading="lazy" />
            </div>
            <a className="pk-baca__ponsel" href={pdf} target="_blank" rel="noopener">
              <Image src={pkUrl("poster/poster-ketika-ingatan-mengering-2400x3600.jpg")} width={240} height={360} sizes="96px" alt="" />
              <span>
                <span className="judul">{t.pdfBuka}</span>
                <span className="pk-item__meta mono">{t.pdfIsi}{mb(ukuran.pdf) ? ` · ${mb(ukuran.pdf)}` : ""}</span>
              </span>
              <Ikon nama="arrow-up-right" ukuran={18} />
            </a>
          </div>
        </section>

        <section id="sinopsis" className="section pk-sec">
          <div className="wrap">
            <div className="row">
              <p className="row__label label">{t.sinopsis}</p>
              <div className="row__body">
                <h2 className="judul h2">{s.tentang.judul}</h2>
                <div className="pk-dua">
                  <div className="prose">
                    <p className="label">{t.singkat}</p>
                    <p className="lede">{SINGKAT[bahasa]}</p>
                  </div>
                  <blockquote className="judul pk-kutip">{KUTIP[bahasa]}</blockquote>
                </div>
                <details className="pk-lipat" open>
                  <summary className="btn">{t.lengkap} <Ikon nama="arrow-down" ukuran={16} /></summary>
                  <div className="prose pk-lipat__isi">
                    {lengkap.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
                  </div>
                </details>
                <details className="pk-lipat" lang={lain}>
                  <summary className="btn">{t.lain} <Ikon nama="arrow-down" ukuran={16} /></summary>
                  <div className="prose pk-lipat__isi">
                    <p><strong>Logline.</strong> {LOGLINE[lain]}</p>
                    <p><strong>{lain === "en" ? "Synopsis." : "Sinopsis."}</strong> {SINGKAT[lain]}</p>
                    {sinopsisLain.slice(3).map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
                  </div>
                </details>
              </div>
            </div>
          </div>
        </section>

        <section className="section dark on-dark pk-pernyataan">
          <div className="dark__tex" aria-hidden="true" />
          <div className="wrap dark__in">
            <p className="label">{t.pernyataan}</p>
            <p className="judul pk-pernyataan__teks">
              {s.pernyataan.pembuka} <span>{s.pernyataan.penutup}</span>
            </p>
            <p className="pk-pernyataan__kecil">{t.proses}</p>
          </div>
        </section>

        <section id="kredit" className="section pk-sec">
          <div className="wrap">
            <div className="row">
              <p className="row__label label">{t.kredit}</p>
              <div className="row__body">
                <h2 className="judul h2">{t.bukanSaksi}</h2>
                <ul className="pk-ko">
                  {ko.orang.map((o) => (
                    <li key={o.nama}>
                      <img src={o.foto} alt="" loading="lazy" />
                      <div><p className="judul pk-nama">{o.nama}</p><p className="muted">{"baris" in o ? o.baris : ""}</p></div>
                    </li>
                  ))}
                </ul>
                <dl className="pk-kredit">
                  <div><dt className="label">{t.inisiatif}</dt><dd className="judul">{s.inisiator.nama}</dd></div>
                  <div><dt className="label">{sutradara.peran}</dt><dd className="judul">{sutradara.orang.map((o) => o.nama).join("\n")}</dd></div>
                  <div><dt className="label">{ko.peran}</dt><dd className="judul">{ko.orang.map((o) => o.nama).join("\n")}</dd></div>
                  <div><dt className="label">{produser.peran}</dt><dd className="judul">{produser.orang.map((o) => o.nama).join("\n")}</dd>{produser.keterangan && <p className="muted pk-kecil">{produser.keterangan}.</p>}</div>
                </dl>
                <p className="pk-catatan">{t.caraKredit}</p>
              </div>
            </div>
          </div>
        </section>

        <section id="unduh" className="section pk-sec">
          <div className="wrap">
            <div className="row">
              <p className="row__label label">{t.materi}</p>
              <div className="row__body">
                <h2 className="judul h2">{t.materiJudul}</h2>
                <p className="pk-catatan">{t.klik} <a href={zip}>{t.zipSatu}</a>.</p>

                <div className="pk-grup">
                  <h3 className="judul pk-grup__judul">{t.posterGrup}</h3>
                  <div className="pk-grid pk-grid--lebar">{POSTER.map((b) => <Kartu key={b.file} b={b} bahasa={bahasa} />)}</div>
                  <p className="pk-catatan">{t.posterCatatan}</p>
                </div>

                <div className="pk-grup">
                  <h3 className="judul pk-grup__judul">{t.instagram}</h3>
                  <div className="pk-grid">{FEED.map((b) => <Kartu key={b.file} b={b} bahasa={bahasa} />)}</div>
                  <div className="pk-grid pk-grid--story">{STORY.map((b) => <Kartu key={b.file} b={b} bahasa={bahasa} />)}</div>
                </div>

                {carousel.map((c) => (
                  <div className="pk-grup" key={c.folder}>
                    <h3 className="judul pk-grup__judul">{t.carousel}: {c.judul}</h3>
                    <p className="pk-catatan">{t.slideKet(c.asal, c.slide, c.jumlahStory, c.catatan)}</p>
                    <div className="pk-grid">{slide(c.folder, c.slide).map((b) => <Kartu key={b.file} b={b} bahasa={bahasa} />)}</div>
                    {c.story && <div className="pk-grid pk-grid--story">{story(c.story, c.jumlahStory).map((b) => <Kartu key={b.file} b={b} bahasa={bahasa} />)}</div>}
                  </div>
                ))}

                <div className="pk-grup">
                  <h3 className="judul pk-grup__judul">{t.banner}</h3>
                  <div className="pk-grid pk-grid--lebar">{BANNER.map((b) => <Kartu key={b.file} b={b} bahasa={bahasa} />)}</div>
                </div>

                <div className="pk-grup">
                  <h3 className="judul pk-grup__judul">{t.logo}</h3>
                  <div className="pk-logo">
                    {LOGO.map((l) => (
                      <a key={l.file} className={`pk-logo__item${l.gelap ? " pk-logo__item--gelap" : ""}`} href={pkUrl(`logo/${l.file}.svg`)} target="_blank" rel="noopener">
                        <span className="pk-logo__bidang"><img src={pkUrl(`logo/${l.file}.svg`)} alt={l.judul[bahasa]} loading="lazy" /></span>
                        <span className="pk-item__meta mono">{l.judul[bahasa]}</span>
                      </a>
                    ))}
                  </div>
                </div>

                <div className="pk-grup">
                  <h3 className="judul pk-grup__judul">{t.foto}</h3>
                  <div className="pk-grid pk-grid--foto">
                    {FOTO.map((f) => (
                      <a key={f.file} className="pk-item" href={pkUrl(`foto-tim/${f.file}.jpg`)} target="_blank" rel="noopener">
                        <Image src={pkUrl(`foto-tim/${f.file}.jpg`)} alt={f.nama} width={320} height={320} sizes="(max-width: 600px) 50vw, 200px" style={{ aspectRatio: "1", height: "auto" }} />
                        <span className="pk-item__judul">{f.nama}</span>
                        <span className="pk-item__meta mono">{f.peran[bahasa]}</span>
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
              <p className="row__label label">{t.ketentuan}</p>
              <div className="row__body pk-dua">
                <div>
                  <h2 className="judul h3">{t.untuk}</h2>
                  <ul className="pk-aturan">
                    {t.aturan.map((a, i) => <li key={i}>{a}</li>)}
                  </ul>
                </div>
                <div>
                  <h2 className="judul h3">{t.hubungi}</h2>
                  <dl className="pk-kontak">
                    <div><dt className="label">Email</dt><dd><a href={`mailto:${s.email}`}>{s.email}</a></dd></div>
                    <div><dt className="label">{t.igFilm}</dt><dd><a href={s.instagram} target="_blank" rel="noopener">@filmketikaingatanmengering</a></dd></div>
                    <div><dt className="label">{t.inisiator}</dt><dd><a href={s.inisiator.instagram} target="_blank" rel="noopener">@humansight.id</a></dd></div>
                    <div><dt className="label">{t.tagar}</dt><dd>#KetikaIngatanMengering #ArsipWarga #MerawatIngatan #WargaBantuWarga #BanjirAceh</dd></div>
                  </dl>
                  <div style={{ marginTop: 20 }}><SalinSurel surel={s.email} bahasa={bahasa} /></div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Kaki bahasa={bahasa} jalurIni="/press-kit" />
    </>
  );
}
