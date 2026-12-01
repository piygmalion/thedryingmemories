"use client";

import { useState } from "react";

/** Tombol kecil di bawah alamat surel besar: menyalin alamat ke papan klip. */
export function SalinSurel({ surel }: { surel: string }) {
  const [tersalin, setTersalin] = useState(false);
  return (
    <button
      type="button"
      className="kaki__salin"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(surel);
          setTersalin(true);
          setTimeout(() => setTersalin(false), 2000);
        } catch {
          window.location.href = `mailto:${surel}`;
        }
      }}
    >
      <span aria-live="polite">{tersalin ? "Alamat tersalin" : "Salin alamat surel"}</span>
    </button>
  );
}
