"use client";
import { useEffect, useRef, useState } from "react";
import { Ikon } from "./Ikon";

const TAUTAN = [
  ["/#teaser", "Teaser"],
  ["/#tentang", "Tentang"],
  ["/#tim", "Tim"],
  ["/#bergerak", "Ikut bergerak"],
  ["/#tonton", "Tonton"],
  ["/catatan", "Catatan"],
  ["/press-kit", "Press kit"],
] as const;

/** Navigasi melayang: simbol di kiri atas, daftar tautan bertumpuk di kanan atas.
 *  Di layar sempit daftar itu menjadi tombol "Menu" yang membuka panel layar penuh.
 *  mix-blend-mode membuatnya tetap terbaca di atas kertas terang maupun video gelap. */
export function Header({ aktif, catatan = false }: { aktif?: string; catatan?: boolean } = {}) {
  // "Catatan" baru muncul di menu setelah ada tulisan yang terbit.
  const tautan = TAUTAN.filter(([href]) => catatan || href !== "/catatan");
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
      <header className={`header${gaya ? ` header--${gaya}` : ""}`} onFocus={() => setGaya((g) => (g === "sembunyi" ? "latar" : g))}>
        <a href="/#top" className="header__logo" aria-label="Ketika Ingatan Mengering, ke beranda">
          <img src="/assets/brand/ikon-paper.svg" alt="" width={40} height={40} />
        </a>
        <nav className="nav" aria-label="Navigasi utama">
          {tautan.map(([href, label]) => (
            <a key={href} href={href} aria-current={aktif === href ? "page" : undefined}>{label}</a>
          ))}
        </nav>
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
          Tutup <Ikon nama="close" ukuran={20} />
        </button>
        <nav aria-label="Navigasi ponsel">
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
        <p className="menu__kaki mono">Arsip warga untuk merawat ingatan</p>
      </div>
    </>
  );
}
