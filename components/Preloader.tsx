"use client";
import { useEffect, useState } from "react";
import { OTAK, TUNAS } from "./ikonPath";

/**
 * Pembuka: otak muncul, lalu batang dan daunnya tumbuh perlahan dari bawah ke atas,
 * baru kemudian beranda tampil. Total sekitar 6 detik; klik atau tombol apa pun melewatinya.
 * Animasi murni SVG + CSS, jadi tetap tajam di layar apa pun dan tidak menunggu video dimuat.
 */
export function Preloader({ judul, label }: { judul: string; label: string }) {
  const [selesai, setSelesai] = useState(false);
  useEffect(() => {
    const lewati = () => setSelesai(true);
    const t = window.setTimeout(lewati, 6300);
    window.addEventListener("keydown", lewati, { once: true });
    return () => { window.clearTimeout(t); window.removeEventListener("keydown", lewati); };
  }, []);
  if (selesai) return null;
  return (
    <div className="preloader" aria-hidden="true" onClick={() => setSelesai(true)}>
      <svg className="preloader__ikon" viewBox="0 0 900 900" role="presentation">
        <defs>
          <linearGradient id="tumbuh-g" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#fff" />
            <stop offset=".86" stopColor="#fff" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <mask id="tumbuh" maskUnits="userSpaceOnUse" x="0" y="0" width="900" height="900">
            <rect className="preloader__tumbuh" x="380" y="0" width="520" height="1200" fill="url(#tumbuh-g)" />
          </mask>
        </defs>
        <path className="preloader__otak" d={OTAK} fillRule="evenodd" />
        <path className="preloader__tunas" d={TUNAS} fillRule="evenodd" mask="url(#tumbuh)" />
      </svg>
      <div className="preloader__teks">
        <p className="preloader__judul">{judul}</p>
        <p className="preloader__label">{label}</p>
      </div>
    </div>
  );
}
