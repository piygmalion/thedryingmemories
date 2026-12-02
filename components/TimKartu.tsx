"use client";
import { useRef } from "react";

type Orang = { nama: string; peran: string; foto: string; video?: string };

/**
 * Kartu tim. Bila orangnya punya klip, video diputar di dalam bingkai foto
 * saat kartu disentuh mouse atau mendapat fokus, lalu berhenti dan kembali
 * ke foto saat ditinggalkan. Di layar sentuh, ketukan menyalakan/mematikan.
 * Video baru diunduh saat pertama kali dibutuhkan (preload none).
 */
export function TimKartu({ o }: { o: Orang }) {
  const v = useRef<HTMLVideoElement>(null);
  const [depan, ...belakang] = o.nama.split(" ");

  const putar = () => {
    const el = v.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.closest("li")?.classList.add("is-putar");
    el.play().catch(() => {});
  };
  const henti = () => {
    const el = v.current;
    if (!el) return;
    el.closest("li")?.classList.remove("is-putar");
    el.pause();
    el.currentTime = 0;
  };
  const ketuk = (e: React.PointerEvent) => {
    if (e.pointerType !== "touch") return;
    const el = v.current;
    if (!el) return;
    if (el.paused) putar(); else henti();
  };

  return (
    <li
      className="tim__kartu"
      tabIndex={0}
      onMouseEnter={o.video ? putar : undefined}
      onMouseLeave={o.video ? henti : undefined}
      onFocus={o.video ? putar : undefined}
      onBlur={o.video ? henti : undefined}
      onPointerUp={o.video ? ketuk : undefined}
    >
      <div className="tim__foto">
        <img src={o.foto} alt={o.nama} loading="lazy" width={400} height={500} />
        {o.video && (
          <video ref={v} className="tim__video" src={o.video} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
        )}
      </div>
      <p className="tim__nama-datar sr-only">{o.nama}</p>
      <p className="tim__peran">{o.peran}</p>
      <p className="tim__nama display" aria-hidden="true">
        <span>{belakang.length ? depan : ""}</span>
        <span>{belakang.length ? belakang.join(" ") : depan}</span>
      </p>
    </li>
  );
}
