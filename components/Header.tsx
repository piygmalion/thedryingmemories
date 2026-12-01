"use client";
import { useState } from "react";
import { Ikon } from "./Ikon";

const TAUTAN = [
  ["#teaser", "Teaser"],
  ["#tentang", "Tentang"],
  ["#pernyataan", "Pernyataan"],
  ["#tim", "Tim"],
  ["#bergerak", "Ikut bergerak"],
  ["#tonton", "Tonton"],
  ["#kontak", "Kontak"],
] as const;

export function Header() {
  const [buka, setBuka] = useState(false);
  return (
    <header className="header">
      <div className="header__in">
        <a href="#top" className="header__logo" aria-label="Ketika Ingatan Mengering, ke atas">
          <img src="/assets/logo/logo-nav-ink.svg" alt="" width={251} height={30} />
        </a>
        <button className="nav-toggle" aria-expanded={buka} aria-controls="nav" onClick={() => setBuka(!buka)}>
          <span className="sr-only">Menu</span>
          <Ikon nama={buka ? "close" : "menu"} />
        </button>
        <nav id="nav" className="nav mono" aria-label="Navigasi utama" data-open={buka}>
          {TAUTAN.map(([href, label]) => (
            <a key={href} href={href} onClick={() => setBuka(false)}>
              {label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
