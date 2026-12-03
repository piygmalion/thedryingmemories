"use client";
import { useEffect, useRef, useState } from "react";
import { hariSejakBanjir } from "@/lib/hari";
import type { Bahasa } from "@/lib/i18n";

/** Jeda antargoresan dan jeda awal, dalam milidetik. Harus sama dengan catatan.css. */
const JEDA = 16;
const MULAI = 300;

/** Angka acak tetap per goresan, supaya bentuk tangan sama di server dan di peramban. */
function acak(n: number) {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/** Satu goresan tegak, sedikit miring dan melengkung seperti ditulis tangan. */
function tegak(i: number, x: number) {
  const r1 = acak(i), r2 = acak(i + 0.5), r3 = acak(i + 0.25);
  const x0 = x + (r1 - 0.5) * 2.2, x1 = x + (r2 - 0.5) * 3.2;
  const y0 = 1 + r3 * 3, y1 = 47 - r2 * 3;
  const cx = (x0 + x1) / 2 + (r3 - 0.5) * 2.4;
  return `M${x0.toFixed(1)} ${y0.toFixed(1)} Q${cx.toFixed(1)} 24 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
}

/** Goresan kelima: coretan miring melintasi empat goresan sebelumnya. */
function lintang(i: number) {
  const r1 = acak(i), r2 = acak(i + 0.7);
  return `M${(-1 + r1 * 2).toFixed(1)} ${(30 + r2 * 6).toFixed(1)} Q24 ${(21 + r1 * 4).toFixed(1)} ${(47 + r2 * 2).toFixed(1)} ${(10 + r1 * 5).toFixed(1)}`;
}

/** Hitungan hari sejak banjir: satu goresan per hari, berkelompok lima.
 *  Goresan turun satu per satu saat laman dibuka (CSS, tetap jalan tanpa JavaScript),
 *  dan angka hari ikut menghitung. Goresan hari ini berwarna clay. */
export function Goresan({ hari: awal, bahasa = "id" }: { hari: number; bahasa?: Bahasa }) {
  const en = bahasa === "en";
  const [hari, setHari] = useState(awal);
  const [hitung, setHitung] = useState(awal);
  const bidang = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = hariSejakBanjir();
    setHari(h);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setHitung(h); return; }
    // Animasi CSS sudah berjalan sejak laman dilukis. Ambil waktu mulainya dari goresan pertama
    // supaya angka selalu sama dengan jumlah goresan yang sudah turun.
    const a = bidang.current?.querySelector(".gores")?.getAnimations?.()[0];
    const mulai = typeof a?.startTime === "number" ? a.startTime : (document.timeline.currentTime as number ?? performance.now());
    let id = 0;
    const langkah = () => {
      const lewat = (document.timeline.currentTime as number) - mulai - MULAI;
      const n = Math.max(0, Math.min(h, Math.floor(lewat / JEDA)));
      setHitung(n);
      if (n < h) id = requestAnimationFrame(langkah);
    };
    id = requestAnimationFrame(langkah);
    return () => cancelAnimationFrame(id);
  }, []);

  const total = hari; // satu goresan per hari yang sudah lewat; goresan terakhir = hari ini
  const kelompok = Math.ceil(total / 5);

  return (
    <figure className="goresan">
      <div ref={bidang} className="goresan__bidang" role="img" aria-label={en ? `${total} strokes, one for each day since 26 November 2025.` : `${total} goresan, satu untuk tiap hari sejak 26 November 2025.`}>
        {Array.from({ length: kelompok }, (_, k) => {
          const isi = Math.min(5, total - k * 5);
          return (
            <svg key={k} className="goresan__lima" viewBox="-2 -2 52 52" aria-hidden="true">
              {Array.from({ length: isi }, (_, j) => {
                const i = k * 5 + j;
                const d = j < 4 ? tegak(i, 7 + j * 11) : lintang(i);
                return (
                  <path
                    key={j}
                    d={d}
                    pathLength={1}
                    className={`gores${j === 4 ? " gores--lintang" : ""}${i === total - 1 ? " gores--kini" : ""}`}
                    style={{ "--i": i } as React.CSSProperties}
                  />
                );
              })}
            </svg>
          );
        })}
      </div>
      <figcaption className="label goresan__ket">
        {en ? "One stroke for each day since the water came, 26 November 2025. Today is day " : "Satu goresan untuk tiap hari sejak air datang, 26 November 2025. Hari ini hari ke-"}<span className="goresan__angka" aria-hidden="true">{hitung}</span><span className="sr-only">{hari}</span>.
      </figcaption>
    </figure>
  );
}
