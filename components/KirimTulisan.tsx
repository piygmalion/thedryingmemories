"use client";
import { useState } from "react";
import { BATAS_TULISAN } from "@/lib/batas";

type Keadaan = { tahap: "isi" } | { tahap: "kirim" } | { tahap: "selesai" } | { tahap: "galat"; pesan: string };

/** Formulir tulisan warga. Tulisan masuk antrean kurasi, lalu yang terpilih terbit di Catatan. */
export function KirimTulisan({ aktif, email }: { aktif: boolean; email: string }) {
  const [k, setK] = useState<Keadaan>({ tahap: "isi" });
  const [panjang, setPanjang] = useState(0);

  if (!aktif) {
    return (
      <p className="empty">
        Formulir tulisan sedang disiapkan. Sementara itu, kirim tulisanmu ke{" "}
        <a href={`mailto:${email}?subject=Tulisan%20untuk%20Catatan`}>{email}</a>. Sertakan nama, lokasi, dan judul.
      </p>
    );
  }

  if (k.tahap === "selesai") {
    return (
      <p className="status" role="status">
        Terima kasih. Tulisanmu sudah kami terima dan akan kami tinjau sebelum terbit di Catatan. Bila perlu menyunting, kami akan
        menghubungimu dulu.
      </p>
    );
  }

  async function kirim(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const isi = String(form.get("isi") ?? "").trim();
    if (isi.length < BATAS_TULISAN.min)
      return setK({ tahap: "galat", pesan: `Tulisanmu baru ${isi.length} karakter. Tulis minimal ${BATAS_TULISAN.min} karakter, kira-kira satu paragraf panjang.` });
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
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error || "Gagal mengirim tulisan.");
      setK({ tahap: "selesai" });
    } catch (err) {
      setK({ tahap: "galat", pesan: err instanceof Error ? err.message : "Terjadi kesalahan." });
    }
  }

  const sibuk = k.tahap === "kirim";
  return (
    <form className="form" onSubmit={kirim}>
      <label className="field">
        <span className="lbl">Namamu</span>
        <input name="nama" required maxLength={120} autoComplete="name" />
      </label>
      <label className="field">
        <span className="lbl">Email atau nomor WhatsApp</span>
        <input name="kontak" required maxLength={160} />
      </label>
      <label className="field full">
        <span className="lbl">Lokasi (desa / kecamatan / kabupaten)</span>
        <input name="lokasi" maxLength={160} />
      </label>
      <label className="field full">
        <span className="lbl">Judul tulisan</span>
        <input name="judul" required maxLength={160} />
      </label>
      <label className="field full">
        <span className="lbl">Tulisanmu</span>
        <textarea
          name="isi"
          required
          maxLength={BATAS_TULISAN.maks}
          rows={10}
          className="tulisan__isi"
          placeholder="Ceritakan apa yang kamu lihat, alami, atau rawat sejak banjir. Pisahkan paragraf dengan baris kosong."
          onChange={(e) => setPanjang(e.currentTarget.value.length)}
          aria-describedby="tulisan-hitung"
        />
        <span id="tulisan-hitung" className="mono tulisan__hitung" aria-live="polite">
          {panjang < BATAS_TULISAN.min ? `${panjang} dari minimal ${BATAS_TULISAN.min} karakter` : `${panjang.toLocaleString("id-ID")} karakter`}
        </span>
      </label>
      <input name="situs" tabIndex={-1} autoComplete="off" aria-hidden="true" aria-label="Biarkan kosong" style={{ position: "absolute", left: -9999 }} />
      <label className="check full">
        <input type="checkbox" name="persetujuan" required />
        <span>
          Tulisan ini karya saya sendiri. Saya mengizinkan tulisan ini disunting seperlunya, dikurasi, lalu diterbitkan di Catatan dan akun
          media sosial film Ketika Ingatan Mengering.
        </span>
      </label>
      <label className="check full">
        <input type="checkbox" name="tampil_nama" />
        <span>Tampilkan nama saya sebagai penulis.</span>
      </label>
      {k.tahap === "galat" && <p className="status status--err full" role="alert">{k.pesan}</p>}
      <div className="full">
        <button className="btn btn--solid" disabled={sibuk}>{sibuk ? "Mengirim…" : "Kirim tulisan"}</button>
      </div>
    </form>
  );
}
