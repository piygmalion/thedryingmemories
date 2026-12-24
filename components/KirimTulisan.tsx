"use client";
import { useCallback, useRef, useState } from "react";
import { BATAS_TULISAN } from "@/lib/batas";
import type { Bahasa } from "@/lib/i18n";
import { DrafPulih, KolomKontak, KolomLokasi, pesanGalat, useDraf, usePeringatanKeluar } from "./isian";

const KOLOM_DRAF = ["lokasi", "judul", "isi"] as const;

type Keadaan = { tahap: "isi" } | { tahap: "kirim" } | { tahap: "selesai" } | { tahap: "galat"; pesan: string };

/** Formulir tulisan warga. Tulisan masuk antrean kurasi, lalu yang terpilih terbit di Catatan. */
export function KirimTulisan({ bahasa, aktif, email, cara }: { bahasa: Bahasa; aktif: boolean; email: string; cara: string }) {
  const en = bahasa === "en";
  const L = (e: string, i: string) => (en ? e : i);
  const [k, setK] = useState<Keadaan>({ tahap: "isi" });
  const [panjang, setPanjang] = useState(0);
  const [terisi, setTerisi] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const hitung = useCallback(() => setPanjang((form.current?.elements.namedItem("isi") as HTMLTextAreaElement | null)?.value.length ?? 0), []);
  const draf = useDraf(form, "draf-tulisan", KOLOM_DRAF, hitung);
  usePeringatanKeluar(k.tahap === "kirim" || (terisi && k.tahap !== "selesai"));

  function hapusDraf() {
    for (const n of KOLOM_DRAF) (form.current!.elements.namedItem(n) as HTMLInputElement).value = "";
    draf.buang();
    hitung();
  }

  if (!aktif) {
    return (
      <p className="empty">
        {L("The writing form is being prepared. In the meantime, send your writing to", "Formulir tulisan sedang disiapkan. Sementara itu, kirim tulisanmu ke")}{" "}
        <a href={`mailto:${email}?subject=Tulisan%20untuk%20Catatan`}>{email}</a>. {L("Include your name, location and a title.", "Sertakan nama, lokasi, dan judul.")}
      </p>
    );
  }

  if (k.tahap === "selesai") {
    return (
      <p className="status" role="status">
        {L(
          "Thank you. We have received your writing and will review it before it is published in Notes. If it needs editing, we will contact you first.",
          "Terima kasih. Tulisanmu sudah kami terima dan akan kami tinjau sebelum terbit di Catatan. Bila perlu menyunting, kami akan menghubungimu dulu.",
        )}
      </p>
    );
  }

  async function kirim(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const isi = String(form.get("isi") ?? "").trim();
    if (isi.length < BATAS_TULISAN.min)
      return setK({ tahap: "galat", pesan: L(`Your writing is only ${isi.length} characters. Please write at least ${BATAS_TULISAN.min} characters, roughly one long paragraph.`, `Tulisanmu baru ${isi.length} karakter. Tulis minimal ${BATAS_TULISAN.min} karakter, kira-kira satu paragraf panjang.`) });
    setK({ tahap: "kirim" });
    try {
      const res = await fetch("/api/tulisan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama: form.get("nama"),
          kontak: form.get("kontak"),
          lokasi: form.get("lokasi"),
          judul: form.get("judul"),
          isi,
          persetujuan: form.get("persetujuan") === "on",
          tampil_nama: form.get("tampil_nama") === "on",
          situs: form.get("situs"),
          bahasa,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error || L("Could not send your writing.", "Gagal mengirim tulisan."));
      draf.buang();
      setPanjang(0);
      setTerisi(false);
      setK({ tahap: "selesai" });
    } catch (err) {
      setK({ tahap: "galat", pesan: pesanGalat(err, bahasa, email) });
    }
  }

  const sibuk = k.tahap === "kirim";
  return (
    <form ref={form} className="form" onSubmit={kirim} onInput={() => { setTerisi(true); draf.jadwalkan(); }}>
      {draf.pulih && <DrafPulih bahasa={bahasa} onHapus={hapusDraf} />}
      <label className="field">
        <span className="lbl">{L("Your name", "Namamu")}</span>
        <input name="nama" required maxLength={120} autoComplete="name" />
      </label>
      <KolomKontak bahasa={bahasa} cara={cara} />
      <KolomLokasi bahasa={bahasa} lebar />
      <label className="field full">
        <span className="lbl">{L("Title", "Judul tulisan")}</span>
        <input name="judul" required maxLength={160} />
      </label>
      <label className="field full">
        <span className="lbl">{L("Your writing", "Tulisanmu")}</span>
        <textarea
          name="isi"
          required
          maxLength={BATAS_TULISAN.maks}
          rows={10}
          className="tulisan__isi"
          placeholder={L("Tell us what you have seen, lived through or cared for since the flood. Separate paragraphs with a blank line. You may write in English or Indonesian.", "Ceritakan apa yang kamu lihat, alami, atau rawat sejak banjir. Pisahkan paragraf dengan baris kosong.")}
          onChange={(e) => setPanjang(e.currentTarget.value.length)}
          aria-describedby="tulisan-hitung"
        />
        <span id="tulisan-hitung" className="mono tulisan__hitung" aria-live="polite">
          {panjang < BATAS_TULISAN.min ? L(`${panjang} of at least ${BATAS_TULISAN.min} characters`, `${panjang} dari minimal ${BATAS_TULISAN.min} karakter`) : L(`${panjang.toLocaleString("en-GB")} characters`, `${panjang.toLocaleString("id-ID")} karakter`)}
        </span>
      </label>
      <input name="situs" tabIndex={-1} autoComplete="off" aria-hidden="true" aria-label={L("Leave empty", "Biarkan kosong")} style={{ position: "absolute", left: -9999 }} />
      <label className="check full">
        <input type="checkbox" name="persetujuan" required />
        <span>
          {L(
            "This writing is my own work. I allow it to be lightly edited, curated, and published in Notes and on the social media accounts of the film The Drying Memory (Ketika Ingatan Mengering).",
            "Tulisan ini karya saya sendiri. Saya mengizinkan tulisan ini disunting seperlunya, dikurasi, lalu diterbitkan di Catatan dan akun media sosial film Ketika Ingatan Mengering.",
          )}
        </span>
      </label>
      <label className="check full">
        <input type="checkbox" name="tampil_nama" />
        <span>{L("Show my name as the author.", "Tampilkan nama saya sebagai penulis.")}</span>
      </label>
      {k.tahap === "galat" && <p className="status status--err full" role="alert">{k.pesan}</p>}
      <div className="full">
        <button className="btn btn--solid" disabled={sibuk}>{sibuk ? L("Sending…", "Mengirim…") : L("Send writing", "Kirim tulisan")}</button>
      </div>
    </form>
  );
}
