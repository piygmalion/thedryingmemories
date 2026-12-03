"use client";
import { useState } from "react";
import { Ikon } from "./Ikon";
import type { Bahasa } from "@/lib/i18n";

export type TeaserInfo = { driveId: string; keterangan: string; mp4?: string; webm?: string; poster?: string; loopMp4?: string; loopWebm?: string; loopPoster?: string };

/** Pemutar teaser biasa: video sendiri kalau ada, kalau belum ada pakai pratinjau Google Drive. */
export function TeaserPlayer({ t, autoPlay = false, bahasa = "id" }: { t: TeaserInfo; autoPlay?: boolean; bahasa?: Bahasa }) {
  const en = bahasa === "en";
  const [putar, setPutar] = useState(autoPlay);
  if (t.mp4 || t.webm) {
    return (
      <video controls playsInline preload={autoPlay ? "auto" : "none"} poster={t.poster || undefined} autoPlay={autoPlay}>
        {t.webm && <source src={t.webm} type="video/webm" />}
        {t.mp4 && <source src={t.mp4} type="video/mp4" />}
      </video>
    );
  }
  if (putar) {
    return (
      <iframe
        src={`https://drive.google.com/file/d/${t.driveId}/preview`}
        title={en ? "The Drying Memory teaser" : "Teaser Ketika Ingatan Mengering"}
        allow="autoplay; fullscreen"
        allowFullScreen
      />
    );
  }
  return (
    <>
      <button type="button" className="teaser__play" aria-label={en ? "Play teaser" : "Putar teaser"} onClick={() => setPutar(true)}>
        <Ikon nama="play" ukuran={32} />
      </button>
      <p className="teaser__label mono">{en ? "Play teaser" : "Putar teaser"}</p>
    </>
  );
}

export function Teaser({ t }: { t: TeaserInfo }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="teaser__frame" style={t.poster ? { backgroundImage: `url(${t.poster})` } : undefined}>
        <TeaserPlayer t={t} />
      </div>
      <p className="mono muted" style={{ margin: 0 }}>{t.keterangan}</p>
    </div>
  );
}
