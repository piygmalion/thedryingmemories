import type { ArsipWarga } from "@/lib/types";
import type { Bahasa } from "@/lib/i18n";

/** Kisi video arsip warga, dipakai di beranda (sebagian) dan di /arsip (semua). */
export function ArsipDaftar({ arsip, bahasa }: { arsip: ArsipWarga[]; bahasa: Bahasa }) {
  return (
    <ul className="gallery">
      {arsip.map((a, i) => {
        const siapa = a.lokasi ? `${a.nama}, ${a.lokasi}` : a.nama;
        return (
          <li key={a.id ?? i}>
            {/* Tanpa sampul, #t=0.1 meminta browser menampilkan bingkai awal alih-alih kotak hitam. */}
            <video
              src={a.poster ? a.video : `${a.video}#t=0.1`}
              poster={a.poster || undefined}
              preload={a.poster ? "none" : "metadata"}
              controls
              playsInline
              aria-label={bahasa === "en" ? `Video from ${siapa}` : `Video dari ${siapa}`}
            />
            <p><strong>{a.nama}</strong>{a.lokasi ? `, ${a.lokasi}` : ""}</p>
            {a.cerita && <p className="gallery__cerita" lang="id">{a.cerita}</p>}
          </li>
        );
      })}
    </ul>
  );
}
