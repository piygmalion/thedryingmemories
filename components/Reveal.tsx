"use client";
import { useEffect } from "react";

/**
 * Memunculkan elemen bertanda [data-reveal] saat masuk layar (naik + memudar).
 * Tanpa JavaScript atau dengan "kurangi gerak", semua elemen langsung tampil:
 * kelas html.reveal-siap baru dipasang setelah skrip ini berjalan.
 */
export function Reveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const html = document.documentElement;
    const el = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    // Elemen yang sudah terlihat saat halaman dibuka tidak disembunyikan lagi.
    for (const e of el) if (e.getBoundingClientRect().top < window.innerHeight) e.classList.add("is-in");
    html.classList.add("reveal-siap");
    const io = new IntersectionObserver(
      (entri) => {
        for (const x of entri) if (x.isIntersecting) { x.target.classList.add("is-in"); io.unobserve(x.target); }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    for (const e of el) if (!e.classList.contains("is-in")) io.observe(e);
    return () => io.disconnect();
  }, []);
  return null;
}
