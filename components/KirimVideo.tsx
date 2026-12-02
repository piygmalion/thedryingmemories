"use client";
import { useState } from "react";

type Keadaan =
  | { tahap: "isi" }
  | { tahap: "kirim"; persen: number }
  | { tahap: "selesai" }
  | { tahap: "galat"; pesan: string };

/** Durasi video dalam detik, dibaca dari metadata di browser (null jika tidak terbaca). */
function bacaDurasi(file: File): Promise<number | null> {
  return new Promise((ok) => {
    const url = URL.createObjectURL(file);
    const v = document.createElement("video");
    v.preload = "metadata";
    const selesai = (d: number | null) => { URL.revokeObjectURL(url); ok(d); };
    v.onloadedmetadata = () => selesai(Number.isFinite(v.duration) ? v.duration : null);
    v.onerror = () => selesai(null);
    setTimeout(() => selesai(null), 8000);
    v.src = url;
  });
}

export function KirimVideo({ aktif, email, batasMB, batasDetik }: { aktif: boolean; email: string; batasMB: number; batasDetik: number }) {
  const [k, setK] = useState<Keadaan>({ tahap: "isi" });
  const [namaBerkas, setNamaBerkas] = useState("");

  if (!aktif) {
    return (
      <p className="empty">
        Formulir unggah sedang disiapkan. Sementara itu, kirim video dan ceritamu ke{" "}
        <a href={`mailto:${email}?subject=Arsip%20warga`}>{email}</a>. Sertakan nama, lokasi, dan izin dari orang di dalam video. Durasi maksimal {Math.round(batasDetik / 60)} menit.
      </p>
    );
  }

  if (k.tahap === "selesai") {
    return (
      <p className="status" role="status">
        Terima kasih. Kirimanmu sudah kami terima dan akan kami baca dulu sebelum tampil di arsip warga.
      </p>
    );
  }

  async function kirim(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const file = form.get("video") as File | null;
    if (!file || file.size === 0) return setK({ tahap: "galat", pesan: "Pilih video dulu." });
    if (file.size > batasMB * 1024 * 1024) return setK({ tahap: "galat", pesan: `Ukuran video maksimal ${batasMB} MB.` });
    const durasi = await bacaDurasi(file);
    if (durasi !== null && durasi > batasDetik + 1)
      return setK({ tahap: "galat", pesan: `Durasi video maksimal ${Math.round(batasDetik / 60)} menit. Videomu ${Math.floor(durasi / 60)}:${String(Math.round(durasi % 60)).padStart(2, "0")}.` });
    setK({ tahap: "kirim", persen: 0 });
    try {
      const res = await fetch("/api/kiriman", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama: form.get("nama"),
          kontak: form.get("kontak"),
          lokasi: form.get("lokasi"),
          tentang: form.get("tentang"),
          cerita: form.get("cerita"),
          persetujuan: form.get("persetujuan") === "on",
          tampil_nama: form.get("tampil_nama") === "on",
          situs: form.get("situs"),
          namaFile: file.name,
          tipe: file.type,
          ukuran: file.size,
          durasi,
        }),
      });
      const json = (await res.json()) as { uploadUrl?: string; error?: string };
      if (!res.ok || !json.uploadUrl) throw new Error(json.error || "Gagal menyiapkan unggahan.");
      await new Promise<void>((ok, gagal) => {
        const xhr = new XMLHttpRequest();
        xhr.open("PUT", json.uploadUrl!);
        xhr.setRequestHeader("Content-Type", file.type || "video/mp4");
        xhr.upload.onprogress = (ev) => ev.lengthComputable && setK({ tahap: "kirim", persen: Math.round((ev.loaded / ev.total) * 100) });
        xhr.onload = () => (xhr.status < 300 ? ok() : gagal(new Error("Unggahan gagal. Coba lagi.")));
        xhr.onerror = () => gagal(new Error("Koneksi terputus. Coba lagi."));
        xhr.send(file);
      });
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
      <label className="field">
        <span className="lbl">Lokasi (desa / kecamatan / kabupaten)</span>
        <input name="lokasi" maxLength={160} />
      </label>
      <label className="field">
        <span className="lbl">Tentang siapa video ini?</span>
        <input name="tentang" maxLength={160} placeholder="mis. tetangga, keluarga, diri sendiri" />
      </label>
      <label className="field full">
        <span className="lbl">Ceritakan singkat</span>
        <textarea name="cerita" maxLength={2000} placeholder="Apa yang belum pulih sejak banjir?" />
      </label>
      <label className="field full">
        <span className="lbl">Video (maks. {Math.round(batasDetik / 60)} menit, {batasMB} MB, sebaiknya vertikal)</span>
        {/* Tombol berkas bawaan browser memakai bahasa sistem ("Choose File"); ini versi berbahasa Indonesia. */}
        <span className="berkas">
          <input
            className="berkas__input"
            name="video"
            type="file"
            accept="video/*"
            required
            onChange={(e) => setNamaBerkas(e.currentTarget.files?.[0]?.name ?? "")}
          />
          <span className="berkas__tombol" aria-hidden="true">Pilih video</span>
          <span className="berkas__nama" aria-hidden="true">{namaBerkas || "Belum ada video dipilih"}</span>
        </span>
      </label>
      {/* Jebakan bot: dibiarkan kosong oleh manusia */}
      <input name="situs" tabIndex={-1} autoComplete="off" aria-hidden="true" aria-label="Biarkan kosong" style={{ position: "absolute", left: -9999 }} />
      <label className="check full">
        <input type="checkbox" name="persetujuan" required />
        <span>
          Orang yang tampil di video sudah memberi izin, dan saya mengizinkan video ini dikurasi lalu ditampilkan di situs dan akun media
          sosial film Ketika Ingatan Mengering.
        </span>
      </label>
      <label className="check full">
        <input type="checkbox" name="tampil_nama" />
        <span>Tampilkan nama saya bersama video.</span>
      </label>
      {k.tahap === "kirim" && (
        <div className="full" aria-live="polite">
          <div className="progress"><div style={{ width: `${k.persen}%` }} /></div>
          <p className="mono" style={{ margin: "8px 0 0" }}>Mengunggah {k.persen}%</p>
        </div>
      )}
      {k.tahap === "galat" && <p className="status status--err full" role="alert">{k.pesan}</p>}
      <div className="full">
        <button className="btn btn--solid" disabled={sibuk}>{sibuk ? "Mengirim…" : "Kirim video"}</button>
      </div>
    </form>
  );
}
