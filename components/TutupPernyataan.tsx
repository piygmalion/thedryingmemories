"use client";
import { Ikon } from "./Ikon";

/** Tombol di akhir pernyataan lengkap: menutup teks lalu membawa pembaca kembali ke kutipannya. */
export function TutupPernyataan() {
  return (
    <button
      type="button"
      className="btn pernyataan__tutup"
      onClick={(e) => {
        const detail = e.currentTarget.closest("details");
        const blok = e.currentTarget.closest("article");
        if (!detail) return;
        detail.open = false;
        blok?.scrollIntoView({ block: "start" });
        detail.querySelector("summary")?.focus({ preventScroll: true });
      }}
    >
      Tutup pernyataan <Ikon nama="arrow-down" ukuran={16} />
    </button>
  );
}
