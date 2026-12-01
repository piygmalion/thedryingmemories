"use client";
import { useRef } from "react";
import { Ikon } from "./Ikon";

type Foto = { src: string; kecil: string; lebar: number; tinggi: number; keterangan: string };

/** Pita foto yang digeser ke samping (seperti galeri still di situs referensi). */
export function Galeri({ foto }: { foto: Foto[] }) {
  const pita = useRef<HTMLUListElement>(null);
  const geser = (arah: number) => {
    const el = pita.current;
    if (!el) return;
    el.scrollBy({ left: arah * el.clientWidth * 0.8, behavior: "smooth" });
  };
  return (
    <div className="galeri">
      <ul className="galeri__pita" ref={pita} tabIndex={0} aria-label="Foto dari lapangan, geser ke samping">
        {foto.map((f, i) => (
          <li key={f.src} className="galeri__item" style={{ aspectRatio: `${f.lebar} / ${f.tinggi}` }}>
            <figure>
              <img src={f.kecil} srcSet={`${f.kecil} 800w, ${f.src} 1600w`} sizes="(max-width: 700px) 90vw, 60vw"
                alt={f.keterangan} width={f.lebar} height={f.tinggi} loading="lazy" decoding="async" />
              <figcaption>
                <span className="mono galeri__no">{String(i + 1).padStart(2, "0")} / {String(foto.length).padStart(2, "0")}</span>
                <span>{f.keterangan}</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <div className="galeri__nav">
        <button type="button" className="btn" aria-label="Foto sebelumnya" onClick={() => geser(-1)}><Ikon nama="arrow-left" ukuran={18} /></button>
        <button type="button" className="btn" aria-label="Foto berikutnya" onClick={() => geser(1)}><Ikon nama="arrow-right" ukuran={18} /></button>
      </div>
    </div>
  );
}
