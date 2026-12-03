"use client";

import { useState } from "react";
import type { Bahasa } from "@/lib/i18n";

/** Tombol kecil di bawah alamat surel besar: menyalin alamat ke papan klip. */
export function SalinSurel({ surel, bahasa = "id" }: { surel: string; bahasa?: Bahasa }) {
  const en = bahasa === "en";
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
      <span aria-live="polite">{tersalin ? (en ? "Address copied" : "Alamat tersalin") : (en ? "Copy email address" : "Salin alamat surel")}</span>
    </button>
  );
}
