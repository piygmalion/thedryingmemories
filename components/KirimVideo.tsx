"use client";
import { useState } from "react";
import type { Bahasa } from "@/lib/i18n";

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

export function KirimVideo({ bahasa, aktif, email, batasMB, batasDetik }: { bahasa: Bahasa; aktif: boolean; email: string; batasMB: number; batasDetik: number }) {
  const en = bahasa === "en";
  const L = (e: string, i: string) => (en ? e : i);
  const menit = Math.round(batasDetik / 60);
  const [k, setK] = useState<Keadaan>({ tahap: "isi" });
  const [namaBerkas, setNamaBerkas] = useState("");

  if (!aktif) {
    return (
      <p className="empty">
        {L("The upload form is being prepared. In the meantime, send your video and story to", "Formulir unggah sedang disiapkan. Sementara itu, kirim video dan ceritamu ke")}{" "}
        <a href={`mailto:${email}?subject=Arsip%20warga`}>{email}</a>. {L(`Include your name, location, and consent from the people in the video. Up to ${menit} minutes.`, `Sertakan nama, lokasi, dan izin dari orang di dalam video. Durasi maksimal ${menit} menit.`)}
      </p>
    );
  }

  if (k.tahap === "selesai") {
    return (
      <p className="status" role="status">
        {L("Thank you. We have received your video and will review it before it enters the citizen archive.", "Terima kasih. Videomu sudah kami terima dan akan kami tinjau sebelum masuk ke arsip warga.")}
      </p>
    );
  }

  async function kirim(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const file = form.get("video") as File | null;
    if (!file || file.size === 0) return setK({ tahap: "galat", pesan: L("Please choose a video first.", "Pilih video dulu.") });
    if (file.size > batasMB * 1024 * 1024) return setK({ tahap: "galat", pesan: L(`The video can be at most ${batasMB} MB.`, `Ukuran video maksimal ${batasMB} MB.`) });
    const durasi = await bacaDurasi(file);
    if (durasi !== null && durasi > batasDetik + 1)
      return setK({ tahap: "galat", pesan: L(`The video can be at most ${menit} minutes long. Yours is ${Math.floor(durasi / 60)}:${String(Math.round(durasi % 60)).padStart(2, "0")}.`, `Durasi video maksimal ${menit} menit. Videomu ${Math.floor(durasi / 60)}:${String(Math.round(durasi % 60)).padStart(2, "0")}.`) });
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
          bahasa,
        }),
      });
      const json = (await res.json()) as { uploadUrl?: string; error?: string };
      if (!res.ok || !json.uploadUrl) throw new Error(json.error || L("Could not prepare the upload.", "Gagal menyiapkan unggahan."));
      await new Promise<void>((ok, gagal) => {
        const xhr = new XMLHttpRequest();
        xhr.open("PUT", json.uploadUrl!);
        xhr.setRequestHeader("Content-Type", file.type || "video/mp4");
        xhr.upload.onprogress = (ev) => ev.lengthComputable && setK({ tahap: "kirim", persen: Math.round((ev.loaded / ev.total) * 100) });
        xhr.onload = () => (xhr.status < 300 ? ok() : gagal(new Error(L("Upload failed. Please try again.", "Unggahan gagal. Coba lagi."))));
        xhr.onerror = () => gagal(new Error(L("The connection dropped. Please try again.", "Koneksi terputus. Coba lagi.")));
        xhr.send(file);
      });
      setK({ tahap: "selesai" });
    } catch (err) {
      setK({ tahap: "galat", pesan: err instanceof Error ? err.message : L("Something went wrong.", "Terjadi kesalahan.") });
    }
  }

  const sibuk = k.tahap === "kirim";
  return (
    <form className="form" onSubmit={kirim}>
      <label className="field">
        <span className="lbl">{L("Your name", "Namamu")}</span>
        <input name="nama" required maxLength={120} autoComplete="name" />
      </label>
      <label className="field">
        <span className="lbl">{L("Email or WhatsApp number", "Email atau nomor WhatsApp")}</span>
        <input name="kontak" required maxLength={160} />
      </label>
      <label className="field">
        <span className="lbl">{L("Location (village / district / regency)", "Lokasi (desa / kecamatan / kabupaten)")} <span className="lbl__ops">{L("(optional)", "(opsional)")}</span></span>
        <input name="lokasi" maxLength={160} />
      </label>
      <label className="field">
        <span className="lbl">{L("Who is this video about?", "Tentang siapa video ini?")} <span className="lbl__ops">{L("(optional)", "(opsional)")}</span></span>
        <input name="tentang" maxLength={160} placeholder={L("e.g. a neighbour, family, yourself", "mis. tetangga, keluarga, diri sendiri")} />
      </label>
      <label className="field full">
        <span className="lbl">{L("Tell us briefly", "Ceritakan singkat")} <span className="lbl__ops">{L("(optional)", "(opsional)")}</span></span>
        <textarea name="cerita" maxLength={2000} placeholder={L("What has not recovered since the flood?", "Apa yang belum pulih sejak banjir?")} />
      </label>
      <label className="field full">
        <span className="lbl">{L(`Video (max. ${menit} minutes, ${batasMB} MB, preferably vertical)`, `Video (maks. ${menit} menit, ${batasMB} MB, sebaiknya vertikal)`)}</span>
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
          <span className="berkas__tombol" aria-hidden="true">{L("Choose video", "Pilih video")}</span>
          <span className="berkas__nama" aria-hidden="true">{namaBerkas || L("No video chosen yet", "Belum ada video dipilih")}</span>
        </span>
      </label>
      {/* Jebakan bot: dibiarkan kosong oleh manusia */}
      <input name="situs" tabIndex={-1} autoComplete="off" aria-hidden="true" aria-label={L("Leave empty", "Biarkan kosong")} style={{ position: "absolute", left: -9999 }} />
      <label className="check full">
        <input type="checkbox" name="persetujuan" required />
        <span>
          {L(
            "The people in the video have given their consent, and I allow this video to be curated and shown on the website and social media accounts of the film The Drying Memory (Ketika Ingatan Mengering).",
            "Orang yang tampil di video sudah memberi izin, dan saya mengizinkan video ini dikurasi lalu ditampilkan di situs dan akun media sosial film Ketika Ingatan Mengering.",
          )}
        </span>
      </label>
      <label className="check full">
        <input type="checkbox" name="tampil_nama" />
        <span>{L("Show my name with the video.", "Tampilkan nama saya bersama video.")}</span>
      </label>
      {k.tahap === "kirim" && (
        <div className="full" aria-live="polite">
          <div className="progress"><div style={{ width: `${k.persen}%` }} /></div>
          <p className="mono" style={{ margin: "8px 0 0" }}>{L("Uploading", "Mengunggah")} {k.persen}%</p>
        </div>
      )}
      {k.tahap === "galat" && <p className="status status--err full" role="alert">{k.pesan}</p>}
      <div className="full">
        <button className="btn btn--solid" disabled={sibuk}>{sibuk ? L("Sending…", "Mengirim…") : L("Send video", "Kirim video")}</button>
      </div>
    </form>
  );
}
