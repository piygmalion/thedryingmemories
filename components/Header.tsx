"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Ikon } from "./Ikon";
import { jalur, jalurDasar, type Bahasa } from "@/lib/i18n";

const TAUTAN: Record<Bahasa, [string, string][]> = {
  en: [
    ["/#teaser", "Teaser"],
    ["/#tentang", "About"],
    ["/#tim", "Team"],
    ["/#bergerak", "Take part"],
    ["/#tonton", "Screenings"],
    ["/catatan", "Notes"],
    ["/press-kit", "Press kit"],
  ],
  id: [
    ["/#teaser", "Teaser"],
    ["/#tentang", "Tentang"],
    ["/#tim", "Tim"],
    ["/#bergerak", "Ikut bergerak"],
    ["/#tonton", "Tonton"],
    ["/catatan", "Catatan"],
    ["/press-kit", "Press kit"],
  ],
};

/** Pilihan bahasa: EN / ID. Menuju halaman yang sama di bahasa lain. */
function PilihBahasa({ bahasa, kelas = "" }: { bahasa: Bahasa; kelas?: string }) {
  const dasar = jalurDasar(usePathname() || "/");
  return (
    <p className={`bahasa mono ${kelas}`} role="group" aria-label={bahasa === "en" ? "Language" : "Bahasa"}>
      <a href={jalur("en", dasar)} hrefLang="en" lang="en" aria-current={bahasa === "en" ? "true" : undefined} aria-label="EN, English">EN</a>
      <span aria-hidden="true">/</span>
      <a href={jalur("id", dasar)} hrefLang="id" lang="id" aria-current={bahasa === "id" ? "true" : undefined} aria-label="ID, Bahasa Indonesia">ID</a>
    </p>
  );
}

/** Navigasi melayang: simbol di kiri atas, daftar tautan bertumpuk di kanan atas.
 *  Di layar sempit daftar itu menjadi tombol "Menu" yang membuka panel layar penuh.
 *  mix-blend-mode membuatnya tetap terbaca di atas kertas terang maupun video gelap. */
export function Header({ bahasa, aktif, catatan = false }: { bahasa: Bahasa; aktif?: string; catatan?: boolean }) {
  // "Catatan" baru muncul di menu setelah ada tulisan yang terbit.
  const en = bahasa === "en";
  const tautan = TAUTAN[bahasa].filter(([href]) => catatan || href !== "/catatan").map(([href, label]) => [jalur(bahasa, href), label, href] as const);
  const [buka, setBuka] = useState(false);
  const tombol = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  // Di luar hero, header bersembunyi saat menggulir ke bawah supaya tidak menimpa isi,
  // lalu kembali dengan latar kertas saat menggulir ke atas.
  const [gaya, setGaya] = useState<"" | "sembunyi" | "latar">("");
  useEffect(() => {
    let lalu = window.scrollY;
    let jalan = false;
    const cek = () => {
      jalan = false;
      const y = window.scrollY;
      const diHero = document.documentElement.hasAttribute("data-gelap");
      if (diHero || y < 80) setGaya("");
      else if (y > lalu + 4) setGaya("sembunyi");
      else if (y < lalu - 4) setGaya("latar");
      lalu = y;
    };
    const gulir = () => { if (!jalan) { jalan = true; requestAnimationFrame(cek); } };
    window.addEventListener("scroll", gulir, { passive: true });
    return () => window.removeEventListener("scroll", gulir);
  }, []);

  useEffect(() => {
    if (!buka) return;
    document.documentElement.toggleAttribute("data-menu", true);
    panel.current?.querySelector<HTMLAnchorElement>("a")?.focus();
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setBuka(false); tombol.current?.focus(); }
      // Jaga fokus tetap di dalam panel selama terbuka.
      if (e.key === "Tab" && panel.current) {
        const el = Array.from(panel.current.querySelectorAll<HTMLElement>("a, button"));
        const [awal, akhir] = [el[0], el[el.length - 1]];
        if (e.shiftKey && document.activeElement === awal) { e.preventDefault(); akhir.focus(); }
        else if (!e.shiftKey && document.activeElement === akhir) { e.preventDefault(); awal.focus(); }
      }
    };
    window.addEventListener("keydown", k);
    return () => { window.removeEventListener("keydown", k); document.documentElement.removeAttribute("data-menu"); };
  }, [buka]);

  return (
    <>
      {/* Tautan lewati: muncul saat difokus dengan Tab, langsung ke isi halaman. */}
      <a
        href="#isi"
        className="lewati"
        onClick={(e) => {
          const isi = document.getElementById("isi");
          if (!isi) return;
          e.preventDefault();
          isi.focus({ preventScroll: true });
          isi.scrollIntoView();
        }}
      >
        {en ? "Skip to content" : "Langsung ke isi"}
      </a>
      <header className={`header${gaya ? ` header--${gaya}` : ""}`} onFocus={() => setGaya((g) => (g === "sembunyi" ? "latar" : g))}>
        <a href={jalur(bahasa, "/#top")} className="header__logo" aria-label={en ? "The Drying Memory, home" : "Ketika Ingatan Mengering, ke beranda"}>
          <img src="/assets/brand/ikon-paper.svg" alt="" width={40} height={40} />
        </a>
        <nav className="nav" aria-label={en ? "Main navigation" : "Navigasi utama"}>
          {tautan.map(([href, label, dasar]) => (
            <a key={href} href={href} aria-current={aktif === dasar ? "page" : undefined}>{label}</a>
          ))}
          <PilihBahasa bahasa={bahasa} />
        </nav>
        <div className="header__kanan">
        <PilihBahasa bahasa={bahasa} kelas="bahasa--ponsel" />
        <button
          ref={tombol}
          type="button"
          className="header__menu mono"
          aria-expanded={buka}
          aria-controls="menu-ponsel"
          onClick={() => setBuka(true)}
        >
          Menu <Ikon nama="menu" ukuran={20} />
        </button>
        </div>
      </header>

      <div
        id="menu-ponsel"
        ref={panel}
        className={`menu${buka ? " menu--buka" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        hidden={!buka}
      >
        <button type="button" className="menu__tutup mono" onClick={() => { setBuka(false); tombol.current?.focus(); }}>
          {en ? "Close" : "Tutup"} <Ikon nama="close" ukuran={20} />
        </button>
        <nav aria-label={en ? "Mobile navigation" : "Navigasi ponsel"}>
          <ol className="menu__list">
            {tautan.map(([href, label], i) => (
              <li key={href} style={{ "--i": i } as React.CSSProperties}>
                <a href={href} onClick={() => setBuka(false)}>
                  <span className="mono">{String(i + 1).padStart(2, "0")}</span>
                  <span className="display">{label}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <PilihBahasa bahasa={bahasa} kelas="bahasa--menu" />
        <p className="menu__kaki mono">{en ? "A citizen archive for keeping memory alive" : "Arsip warga untuk merawat ingatan"}</p>
      </div>
    </>
  );
}
