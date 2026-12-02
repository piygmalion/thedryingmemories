import type { Tulisan } from "@/lib/catatan";

/** Sampul tanpa foto untuk tulisan warga: bidang gelap, garis air, dan nama kategori. Tidak memakai foto orang lain. */
export function SampulTeks({ t, kecil = false }: { t: Tulisan; kecil?: boolean }) {
  return (
    <span className="ct-sampul-teks" aria-hidden="true">
      <span className="ct-sampul-teks__garis" />
      <span className="ct-sampul-teks__label">{t.warga ? "Tulisan warga" : t.kategori}</span>
      {!kecil && <span className="ct-sampul-teks__kutip">{t.ringkas}</span>}
    </span>
  );
}
