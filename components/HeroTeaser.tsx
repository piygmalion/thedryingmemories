"use client";
import { useEffect, useRef, useState } from "react";
import { TeaserPlayer, type TeaserInfo } from "./Teaser";
import { Ikon } from "./Ikon";
import type { Bahasa } from "@/lib/i18n";

type Kredit = { peran: string; nama: string[] };

/**
 * Hero beranda: judul raksasa dengan jendela video berbentuk oval di dalamnya.
 * Saat digulir, judul menyingkir dan jendela itu membesar menjadi teaser layar penuh.
 * Tanpa JavaScript atau dengan "kurangi gerak", hero tampil diam dan teaser
 * muncul sebagai pemutar biasa di bawahnya.
 */
export function HeroTeaser({ bahasa, judul, tigaBaris = true, pengantar, tagline, kredit, teaser }: {
  bahasa: Bahasa;
  /** Di ponsel, pecah baris pertama jadi dua baris. Judul Inggris memakai dua baris saja karena "THE" terlalu pendek untuk satu baris penuh. */
  tigaBaris?: boolean;
  /** Judul dalam tiga kata: dua di baris pertama (teaser terbuka di antaranya), satu di baris kedua. */
  judul: [string, string, string];
  pengantar: React.ReactNode;
  tagline: string;
  kredit: Kredit[];
  teaser: TeaserInfo;
}) {
  const root = useRef<HTMLElement>(null);
  const [hidup, setHidup] = useState(false);
  const [layar, setLayar] = useState(false);
  const adaVideo = Boolean(teaser.mp4 || teaser.webm);
  const en = bahasa === "en";
  const [kataA, kataB, kataC] = judul;

  // Paskan tiap baris judul ke lebar kolom.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const judul = el.querySelector<HTMLElement>(".hx__title")!;
    const semua = Array.from(el.querySelectorAll<HTMLElement>(".hx__row, .hx__line"));
    const pas = () => {
      const lebar = judul.clientWidth;
      // Ponsel dan tablet tegak: tiga baris (KETIKA + oval / INGATAN / MENGERING). Layar lebar: dua baris.
      // Tablet tegak juga memakai tiga baris agar judul mengisi tinggi layar.
      const sempit = tigaBaris && window.matchMedia("(max-width: 700px), (max-width: 1024px) and (max-aspect-ratio: 4/5)").matches;
      judul.dataset.baris = sempit ? "3" : "2";
      const target = sempit
        ? semua.filter((b) => b.classList.contains("hx__line"))
        : semua.filter((b) => !b.closest(".hx__row") || b.classList.contains("hx__row"));
      for (const b of semua) b.style.fontSize = "";
      for (const b of target) {
        b.style.fontSize = "100px";
        b.style.fontSize = `${(100 * lebar) / b.scrollWidth}px`;
      }
      // Kata yang pendek membuat judul terlalu tinggi. Kecilkan semua baris bersama
      // bila judul tidak muat di layar bersama kredit dan pengantar.
      const stage = el.querySelector<HTMLElement>(".hx__stage")!;
      const gaya = getComputedStyle(stage);
      const lain = Array.from(stage.children).filter((c): c is HTMLElement => c instanceof HTMLElement && c !== judul && getComputedStyle(c).position !== "absolute");
      const jarak = parseFloat(gaya.rowGap) || 0;
      const muat = window.innerHeight - parseFloat(gaya.paddingTop) - parseFloat(gaya.paddingBottom) - lain.reduce((n, c) => n + c.offsetHeight + jarak, 0);
      if (muat > 120 && judul.offsetHeight > muat) {
        const f = muat / judul.offsetHeight;
        for (const b of target) b.style.fontSize = `${parseFloat(b.style.fontSize) * f}px`;
      }
    };
    pas();
    document.fonts?.ready.then(pas);
    const ro = new ResizeObserver(pas);
    ro.observe(el.querySelector(".hx__title")!);
    return () => ro.disconnect();
  }, []);

  // Animasi gulir (GSAP + ScrollTrigger) dan gulir halus (Lenis).
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let batal = false;
    let bersih = () => {};
    (async () => {
      const [{ gsap }, { ScrollTrigger }, { default: Lenis }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
        import("lenis"),
      ]);
      if (batal || !root.current) return;
      gsap.registerPlugin(ScrollTrigger);
      setHidup(true);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const el = root.current!;
      const stage = el.querySelector<HTMLElement>(".hx__stage")!;
      const kataA = el.querySelector<HTMLElement>(".hx__w--a")!;
      const kataB = el.querySelector<HTMLElement>(".hx__w--b")!;
      const judul = el.querySelector<HTMLElement>(".hx__title")!;

      // Posisi relatif ke panggung, tanpa terpengaruh transformasi animasi.
      const posisi = (e: HTMLElement) => {
        let x = 0, y = 0;
        let n: HTMLElement | null = e;
        while (n && n !== stage) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent as HTMLElement | null; }
        return { x, y, w: e.offsetWidth, h: e.offsetHeight };
      };
      // Teaser terbuka dari celah di antara KETIKA dan INGATAN, lalu membesar ke layar penuh.
      // Di ponsel (judul tiga baris) titik awalnya di tengah judul.
      const klipAwal = () => {
        let cx: number, cy: number;
        if (judul.dataset.baris === "3") {
          const j = posisi(judul); cx = j.x + j.w / 2; cy = j.y + j.h / 2;
        } else {
          const a = posisi(kataA), b = posisi(kataB);
          cx = (a.x + a.w + b.x) / 2; cy = a.y + a.h / 2;
        }
        return `inset(${cy}px ${stage.clientWidth - cx}px ${stage.clientHeight - cy}px ${cx}px round 480px / 480px)`;
      };

      const lenis = new Lenis({ anchors: true, autoRaf: false });
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      const ctx = gsap.context(() => {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true },
        });
        tl.fromTo(".hx__media", { clipPath: klipAwal }, { clipPath: "inset(0px 0px 0px 0px round 0px / 0px)", duration: 0.6, ease: "power2.inOut" }, 0)
          .to(".hx__w--a", { x: () => -window.innerWidth * 0.5, autoAlpha: 0, duration: 0.45 }, 0.04)
          .to(".hx__w--b", { x: () => window.innerWidth * 0.5, autoAlpha: 0, duration: 0.45 }, 0.04)
          .to(".hx__line--2", { yPercent: 40, autoAlpha: 0, duration: 0.4 }, 0.02)
          .to([".hx__credits", ".hx__kicker"], { y: 40, autoAlpha: 0, duration: 0.25 }, 0)
          .fromTo(".hx__end", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.15 }, 0.55)
          .to({}, { duration: 0.3 });
        // Navigasi berganti ke warna terang saat teaser memenuhi layar.
        ScrollTrigger.create({
          trigger: el, start: () => `top+=${(el.offsetHeight - window.innerHeight) * 0.35} top`, end: "bottom top",
          onToggle: (st) => document.documentElement.toggleAttribute("data-gelap", st.isActive),
        });
      }, el);

      bersih = () => { document.documentElement.removeAttribute("data-gelap"); ctx.revert(); gsap.ticker.remove(tick); lenis.destroy(); };
    })();
    return () => { batal = true; bersih(); };
  }, []);

  // Esc menutup pemutar layar penuh.
  useEffect(() => {
    if (!layar) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setLayar(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [layar]);

  return (
    <section id="top" ref={root} className={`hx${hidup ? " hx--hidup" : ""}`}>
      <div className="hx__stage">
        <div className="hx__cracks" aria-hidden="true" />
        <p className="hx__kicker">{pengantar}</p>

        <h1 className="hx__title" aria-label={judul.join(" ")} data-kata={judul.join(" ")}>
          <span className="hx__row" aria-hidden="true">
            <span className="hx__line hx__w hx__w--a">{kataA}</span>
            <span className="hx__line hx__w hx__w--b">
              {kataB}
            </span>
          </span>
          <span className="hx__line hx__line--2" aria-hidden="true">{kataC}</span>
        </h1>

        <div className="hx__credits">
          {kredit.map((k) => (
            <div className="hx__cr" key={k.peran}>
              <span className="hx__role">{k.peran}</span>
              <span className="hx__names">{k.nama.join(", ")}</span>
            </div>
          ))}
        </div>

        {hidup && (
          <div className="hx__media on-dark">
            {adaVideo ? (
              // Latar hero memakai potongan loop ringan tanpa suara dan tanpa subtitle;
              // teaser penuh baru dimuat saat tombol "Putar" ditekan.
              <video autoPlay muted loop playsInline preload="auto" poster={teaser.loopPoster || teaser.poster || undefined}>
                {teaser.loopWebm && <source src={teaser.loopWebm} type="video/webm" />}
                {(teaser.loopMp4 || teaser.mp4) && <source src={teaser.loopMp4 || teaser.mp4} type="video/mp4" />}
              </video>
            ) : (
              <img src={teaser.poster} alt="" />
            )}
            <div className="hx__end">
              <p className="judul hx__tagline">{tagline}</p>
              <button type="button" className="btn btn--solid" onClick={() => setLayar(true)}>
                <Ikon nama="play" ukuran={16} /> {en ? `Play teaser${adaVideo ? " with sound" : ""}` : `Putar teaser${adaVideo ? " dengan suara" : ""}`}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Titik lompat "Teaser": di akhir lintasan gulir (atau di pemutar biasa saat diam). */}
      <span id="teaser" className="hx__anchor" />
      <div className="hx__fallback">
        <div className="teaser__frame" style={teaser.poster ? { backgroundImage: `url(${teaser.poster})` } : undefined}>
          <TeaserPlayer t={teaser} bahasa={bahasa} />
        </div>
        <p className="label" style={{ margin: 0 }}>{teaser.keterangan}</p>
      </div>

      {layar && (
        <div className="hx__player" role="dialog" aria-modal="true" aria-label={en ? "The Drying Memory teaser" : "Teaser Ketika Ingatan Mengering"}>
          <button type="button" className="hx__close" aria-label={en ? "Close teaser" : "Tutup teaser"} onClick={() => setLayar(false)}>
            <Ikon nama="close" ukuran={24} />
          </button>
          <div className="hx__player-in"><TeaserPlayer t={teaser} autoPlay bahasa={bahasa} /></div>
        </div>
      )}
    </section>
  );
}
