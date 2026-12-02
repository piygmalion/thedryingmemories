"use client";
import { useEffect, useRef, useState } from "react";

/** Garis tipis clay di atas layar: seberapa jauh tulisan sudah dibaca. */
export function BilahBaca() {
  const bilah = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let jalan = false;
    const ukur = () => {
      jalan = false;
      const h = document.documentElement;
      const total = h.scrollHeight - h.clientHeight;
      if (bilah.current) bilah.current.style.transform = `scaleX(${total > 0 ? Math.min(1, h.scrollTop / total) : 0})`;
    };
    const gulir = () => { if (!jalan) { jalan = true; requestAnimationFrame(ukur); } };
    ukur();
    window.addEventListener("scroll", gulir, { passive: true });
    window.addEventListener("resize", gulir);
    return () => { window.removeEventListener("scroll", gulir); window.removeEventListener("resize", gulir); };
  }, []);
  return <div ref={bilah} className="ct-bilah" aria-hidden="true" />;
}

/** Salin tautan dan bagikan ke WhatsApp. */
export function Bagikan({ judul }: { judul: string }) {
  const [tersalin, setTersalin] = useState(false);
  const [url, setUrl] = useState("");
  useEffect(() => setUrl(window.location.href.split("#")[0]), []);
  return (
    <div className="ct-bagi">
      <p className="label">Bagikan</p>
      <div className="ct-bagi__tombol">
        <button
          type="button"
          className="btn ct-bagi__btn"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(url);
              setTersalin(true);
              setTimeout(() => setTersalin(false), 2000);
            } catch { /* papan klip tidak tersedia */ }
          }}
        >
          <span aria-live="polite">{tersalin ? "Tautan tersalin" : "Salin tautan"}</span>
        </button>
        <a className="btn ct-bagi__btn" href={`https://wa.me/?text=${encodeURIComponent(`${judul} ${url}`)}`} target="_blank" rel="noopener">
          WhatsApp
        </a>
      </div>
    </div>
  );
}
