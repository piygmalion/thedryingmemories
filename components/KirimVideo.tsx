"use client";
import { useRef, useState } from "react";
import { TIPE_VIDEO } from "@/lib/batas";
import type { Bahasa } from "@/lib/i18n";
import { DrafPulih, KolomKontak, KolomLokasi, pesanGalat, useDraf, usePeringatanKeluar } from "./isian";

const KOLOM_DRAF = ["lokasi", "tentang", "cerita"] as const;

type Keadaan =
  | { tahap: "isi"; pesan?: string }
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

const jam = (d: number) => { const t = Math.round(d); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`; };

type Berkas = { nama: string; ket: string; galat?: string; durasi: number | null; memeriksa?: boolean };

export function KirimVideo({ bahasa, aktif, email, batasMB, batasDetik, cara }: { bahasa: Bahasa; aktif: boolean; email: string; batasMB: number; batasDetik: number; cara: string }) {
  const en = bahasa === "en";
  const L = (e: string, i: string) => (en ? e : i);
  const menit = Math.round(batasDetik / 60);
  const [k, setK] = useState<Keadaan>({ tahap: "isi" });
  const [berkas, setBerkas] = useState<Berkas | null>(null);
  const [terisi, setTerisi] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const tombol = useRef<HTMLButtonElement>(null);
  const batal = useRef<AbortController | null>(null);
  const draf = useDraf(form, "draf-video", KOLOM_DRAF);
  usePeringatanKeluar(k.tahap === "kirim" || (terisi && k.tahap !== "selesai"));

  function hapusDraf() {
    for (const n of KOLOM_DRAF) (form.current!.elements.namedItem(n) as HTMLInputElement).value = "";
    draf.buang();
  }

  /** Cek format, ukuran, dan durasi. Dipanggil saat berkas dipilih dan sekali lagi saat dikirim. */
  async function periksa(file: File): Promise<Berkas> {
    const mb = Math.max(file.size / 1024 / 1024, 0.1);
    const ukuran = `${mb < 10 ? mb.toLocaleString(en ? "en-GB" : "id-ID", { maximumFractionDigits: 1 }) : Math.round(mb)} MB`;
    const b: Berkas = { nama: file.name, ket: ukuran, durasi: null };
    if (file.type && !TIPE_VIDEO.includes(file.type))
      return { ...b, galat: L("This format is not supported. Choose an MP4, MOV or WEBM video.", "Format ini tidak didukung. Pilih video MP4, MOV, atau WEBM.") };
    if (file.size > batasMB * 1024 * 1024)
      return { ...b, galat: L(`This video is ${ukuran}. The limit is ${batasMB} MB, so choose a shorter one or lower its quality.`, `Video ini ${ukuran}. Batasnya ${batasMB} MB, jadi pilih yang lebih pendek atau turunkan kualitasnya.`) };
    const durasi = await bacaDurasi(file);
    if (durasi === null) return b;
    const d = { ...b, durasi, ket: `${jam(durasi)}, ${ukuran}` };
    return durasi > batasDetik + 1
      ? { ...d, galat: L(`This video is ${jam(durasi)} long. The limit is ${menit} minutes, so trim it first or choose another.`, `Durasi video ini ${jam(durasi)}. Batasnya ${menit} menit, jadi potong dulu atau pilih video lain.`) }
      : d;
  }

  async function pilih(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.setCustomValidity("");
    if (k.tahap === "galat") setK({ tahap: "isi" });
    if (!file) return setBerkas(null);
    setBerkas({ nama: file.name, ket: "", durasi: null, memeriksa: true });
    const hasil = await periksa(file);
    if (input.files?.[0] !== file) return; // sudah diganti selama diperiksa
    input.setCustomValidity(hasil.galat ?? "");
    setBerkas(hasil);
  }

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
    if (berkas?.memeriksa) return;
    const hasil = berkas ?? (await periksa(file));
    if (hasil.galat) return setK({ tahap: "galat", pesan: hasil.galat });
    const { durasi } = hasil;
    const kendali = new AbortController();
    batal.current = kendali;
    let path: string | undefined;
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
      const json = (await res.json()) as { uploadUrl?: string; path?: string; error?: string };
      if (!res.ok || !json.uploadUrl) throw new Error(json.error || L("Could not prepare the upload.", "Gagal menyiapkan unggahan."));
      path = json.path;
      await new Promise<void>((ok, gagal) => {
        const xhr = new XMLHttpRequest();
        if (kendali.signal.aborted) return gagal(new DOMException("Batal", "AbortError"));
        kendali.signal.addEventListener("abort", () => xhr.abort());
        xhr.onabort = () => gagal(new DOMException("Batal", "AbortError"));
        xhr.open("PUT", json.uploadUrl!);
        xhr.setRequestHeader("Content-Type", file.type || "video/mp4");
        xhr.upload.onprogress = (ev) => ev.lengthComputable && setK({ tahap: "kirim", persen: Math.round((ev.loaded / ev.total) * 100) });
        xhr.onload = () => (xhr.status < 300 ? ok() : gagal(new Error(L("Upload failed. Please try again.", "Unggahan gagal. Coba lagi."))));
        xhr.onerror = () => gagal(new Error(L("The connection dropped. Please try again.", "Koneksi terputus. Coba lagi.")));
        xhr.send(file);
      });
      draf.buang();
      setBerkas(null);
      setTerisi(false);
      setK({ tahap: "selesai" });
    } catch (err) {
      // Videonya tidak sampai, jadi data pengirim tidak perlu tinggal di server.
      if (path) fetch("/api/kiriman", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ path }), keepalive: true }).catch(() => {});
      if (kendali.signal.aborted) {
        setK({ tahap: "isi", pesan: L("Upload cancelled. Your answers are still here.", "Unggahan dibatalkan. Isianmu masih ada.") });
        requestAnimationFrame(() => tombol.current?.focus());
        return;
      }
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
      <KolomLokasi bahasa={bahasa} />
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
            disabled={sibuk}
            aria-describedby="berkas-ket"
            aria-invalid={berkas?.galat ? true : undefined}
            onChange={(e) => pilih(e.currentTarget)}
          />
          <span className="berkas__tombol" aria-hidden="true">{L("Choose video", "Pilih video")}</span>
          <span className="berkas__nama" aria-hidden="true">{berkas?.nama || L("No video chosen yet", "Belum ada video dipilih")}</span>
        </span>
        <span id="berkas-ket" className={`field__ket${berkas?.galat ? " field__ket--err" : ""}`} aria-live="polite">
          {berkas?.memeriksa ? L("Checking the video…", "Memeriksa video…") : berkas?.galat ?? (berkas && L(`Ready to send: ${berkas.ket}.`, `Siap dikirim: ${berkas.ket}.`))}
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
        <div className="full">
          <div className="progress" role="progressbar" aria-label={L("Upload progress", "Kemajuan unggahan")} aria-valuemin={0} aria-valuemax={100} aria-valuenow={k.persen}><div style={{ width: `${k.persen}%` }} /></div>
          <p className="mono" style={{ margin: "8px 0 0" }}>{L("Uploading", "Mengunggah")} {k.persen}%</p>
        </div>
      )}
      {k.tahap === "galat" && <p className="status status--err full" role="alert">{k.pesan}</p>}
      {k.tahap === "isi" && k.pesan && <p className="status full" role="status">{k.pesan}</p>}
      <div className="full btn-row">
        <button ref={tombol} className="btn btn--solid" disabled={sibuk || berkas?.memeriksa}>{sibuk ? L("Sending…", "Mengirim…") : L("Send video", "Kirim video")}</button>
        {sibuk && <button type="button" className="btn" onClick={() => batal.current?.abort()}>{L("Cancel upload", "Batalkan unggahan")}</button>}
      </div>
    </form>
  );
}
