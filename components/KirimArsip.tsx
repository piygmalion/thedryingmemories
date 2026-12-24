"use client";
import { useEffect, useState } from "react";
import { KirimVideo } from "./KirimVideo";
import { KirimTulisan } from "./KirimTulisan";
import type { Bahasa } from "@/lib/i18n";

type Jenis = "video" | "tulisan";

/** Pilihan kirim video atau tulisan ke arsip warga. Tulisan yang dikurasi terbit di Catatan. */
export function KirimArsip(p: { bahasa: Bahasa; aktif: boolean; email: string; batasMB: number; batasDetik: number; awal?: Jenis; cara: string }) {
  const en = p.bahasa === "en";
  const [jenis, setJenis] = useState<Jenis>(p.awal ?? "video");
  // Tautan seperti /kirim?jenis=tulisan atau /#kirim-tulisan membuka tab tulisan.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("jenis");
    if (q === "tulisan" || window.location.hash === "#kirim-tulisan") setJenis("tulisan");
  }, []);

  return (
    <div className="kirim-arsip">
      <div className="kirim-arsip__pilih" role="group" aria-label={en ? "What would you like to send?" : "Apa yang ingin kamu kirim?"}>
        {(["video", "tulisan"] as const).map((j) => (
          <button key={j} type="button" aria-pressed={jenis === j} onClick={() => setJenis(j)}>
            {j === "video" ? (en ? "Send a video" : "Kirim video") : (en ? "Send writing" : "Kirim tulisan")}
          </button>
        ))}
      </div>
      <p className="kirim-arsip__ket">
        {jenis === "video"
          ? (en ? `A short video, up to ${Math.round(p.batasDetik / 60)} minutes. Curated videos appear in the citizen archive.` : `Video pendek, maksimal ${Math.round(p.batasDetik / 60)} menit. Yang dikurasi tampil di arsip warga.`)
          : (en ? "Your own story, testimony or notes. Curated writing is published in Notes." : "Cerita, kesaksian, atau catatanmu sendiri. Yang dikurasi terbit di Catatan.")}
      </p>
      {/* Keduanya tetap terpasang: berpindah tab tidak menghapus isian atau menghentikan unggahan. */}
      <div hidden={jenis !== "video"}><KirimVideo bahasa={p.bahasa} aktif={p.aktif} email={p.email} batasMB={p.batasMB} batasDetik={p.batasDetik} cara={p.cara} /></div>
      <div hidden={jenis !== "tulisan"}><KirimTulisan bahasa={p.bahasa} aktif={p.aktif} email={p.email} cara={p.cara} /></div>
    </div>
  );
}
