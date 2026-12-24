"use client";
import { useCallback, useEffect, useId, useRef, useState, type RefObject } from "react";
import type { Bahasa } from "@/lib/i18n";

const UMUR_DRAF = 30 * 24 * 3600_000; // 30 hari

/**
 * Draf isian di perangkat pengirim (localStorage). Nama dan kontak sengaja tidak disimpan,
 * karena ponsel sering dipakai bergantian. `kunci` sama di dua bahasa dan di semua halaman.
 */
export function useDraf(form: RefObject<HTMLFormElement | null>, kunci: string, kolom: readonly string[], saatPulih?: () => void) {
  const [pulih, setPulih] = useState(false);
  const jeda = useRef<number | undefined>(undefined);
  const pulihRef = useRef(saatPulih);

  const isian = useCallback(
    (nama: string) => form.current?.elements.namedItem(nama) as HTMLInputElement | HTMLTextAreaElement | null | undefined,
    [form],
  );

  const simpan = useCallback(() => {
    window.clearTimeout(jeda.current);
    jeda.current = undefined;
    if (!form.current) return;
    const nilai: Record<string, string> = {};
    for (const n of kolom) {
      const v = isian(n)?.value;
      if (v?.trim()) nilai[n] = v;
    }
    try {
      if (Object.keys(nilai).length) localStorage.setItem(kunci, JSON.stringify({ waktu: Date.now(), nilai }));
      else localStorage.removeItem(kunci);
    } catch { /* penyimpanan penuh atau dimatikan: formulir tetap jalan tanpa draf */ }
  }, [form, isian, kolom, kunci]);

  useEffect(() => {
    try {
      const d = JSON.parse(localStorage.getItem(kunci) ?? "null") as { waktu: number; nilai: Record<string, string> } | null;
      if (d && Date.now() - d.waktu > UMUR_DRAF) localStorage.removeItem(kunci);
      else if (d) {
        let ada = false;
        for (const n of kolom) {
          const el = isian(n);
          if (el && !el.value && typeof d.nilai?.[n] === "string") { el.value = d.nilai[n]; ada = true; }
        }
        if (ada) { setPulih(true); pulihRef.current?.(); }
      }
    } catch { /* draf rusak: abaikan */ }
    // Simpan yang tertunda saat halaman ditinggalkan (di ponsel, beforeunload sering tidak jalan).
    const tutup = () => { if (jeda.current !== undefined) simpan(); };
    window.addEventListener("pagehide", tutup);
    document.addEventListener("visibilitychange", tutup);
    return () => { window.removeEventListener("pagehide", tutup); document.removeEventListener("visibilitychange", tutup); };
  }, [isian, kolom, kunci, simpan]);

  const jadwalkan = useCallback(() => {
    window.clearTimeout(jeda.current);
    jeda.current = window.setTimeout(simpan, 500);
  }, [simpan]);

  const buang = useCallback(() => {
    window.clearTimeout(jeda.current);
    jeda.current = undefined;
    try { localStorage.removeItem(kunci); } catch { /* abaikan */ }
    setPulih(false);
  }, [kunci]);

  return { pulih, jadwalkan, buang };
}

/** Browser bertanya dulu sebelum halaman ditinggalkan selama `aktif`. */
export function usePeringatanKeluar(aktif: boolean) {
  useEffect(() => {
    if (!aktif) return;
    const tahan = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", tahan);
    return () => window.removeEventListener("beforeunload", tahan);
  }, [aktif]);
}

export function DrafPulih({ bahasa, onHapus }: { bahasa: Bahasa; onHapus: () => void }) {
  const en = bahasa === "en";
  return (
    <p className="draf full" role="status">
      {en ? "We restored the draft saved on this device." : "Draf yang tersimpan di perangkat ini sudah dikembalikan."}{" "}
      <button type="button" onClick={onHapus}>{en ? "Delete draft" : "Hapus draf"}</button>
    </p>
  );
}

/** Kolom kontak dengan penjelasan siapa yang melihatnya. */
export function KolomKontak({ bahasa, cara }: { bahasa: Bahasa; cara: string }) {
  const en = bahasa === "en";
  const id = useId();
  const tabBaru = !cara.startsWith("#");
  return (
    <div className="field">
      <label className="lbl" htmlFor={id}>{en ? "Email or WhatsApp number" : "Email atau nomor WhatsApp"}</label>
      <input id={id} name="kontak" required maxLength={160} aria-describedby={`${id}-ket`} placeholder={en ? "name@email.com / +62…" : "nama@email.com / 0812…"} />
      <p id={`${id}-ket`} className="field__ket">
        {en ? "Seen only by the curatorial team, in case we have questions." : "Hanya dilihat tim kurator, bila kami perlu bertanya."}{" "}
        <a href={cara} {...(tabBaru ? { target: "_blank", rel: "noopener" } : {})}>{en ? "How we review" : "Cara kami meninjau"}{tabBaru && <span className="sr-only">{en ? " (opens in a new tab)" : " (buka di tab baru)"}</span>}</a>
      </p>
    </div>
  );
}

export function KolomLokasi({ bahasa, lebar = false }: { bahasa: Bahasa; lebar?: boolean }) {
  const en = bahasa === "en";
  return (
    <label className={lebar ? "field full" : "field"}>
      <span className="lbl">{en ? "Location (village / district / regency)" : "Lokasi (desa / kecamatan / kabupaten)"} <span className="lbl__ops">{en ? "(optional)" : "(opsional)"}</span></span>
      <input name="lokasi" maxLength={160} placeholder={en ? "e.g. Ketol, Central Aceh" : "mis. Ketol, Aceh Tengah"} />
    </label>
  );
}

/** Galat jaringan dan balasan yang bukan JSON diganti pesan dalam bahasa pengunjung. */
export function pesanGalat(err: unknown, bahasa: Bahasa, email: string): string {
  if (err instanceof Error && !(err instanceof TypeError) && !(err instanceof SyntaxError) && err.message) return err.message;
  return bahasa === "en"
    ? `We could not reach the server. Check your connection and try again, or write to ${email}.`
    : `Server tidak terjangkau. Periksa koneksimu lalu coba lagi, atau tulis ke ${email}.`;
}
