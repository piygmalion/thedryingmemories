"use client";
import { useState } from "react";
import { Ikon } from "./Ikon";

export function Teaser({ driveId, keterangan }: { driveId: string; keterangan: string }) {
  const [putar, setPutar] = useState(false);
  return (
    <div className="wrap" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="teaser__frame">
        {putar ? (
          <iframe
            src={`https://drive.google.com/file/d/${driveId}/preview`}
            title="Teaser Ketika Ingatan Mengering"
            allow="autoplay; fullscreen"
            allowFullScreen
          />
        ) : (
          <>
            <button type="button" className="teaser__play" aria-label="Putar teaser" onClick={() => setPutar(true)}>
              <Ikon nama="play" ukuran={32} />
            </button>
            <p className="teaser__label mono">Putar teaser</p>
          </>
        )}
      </div>
      <p className="mono muted" style={{ margin: 0 }}>{keterangan}</p>
    </div>
  );
}
