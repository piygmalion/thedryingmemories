"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { imporZipPressKit, rapikanPressKit, segarkanPressKit, siapkanUnggahPressKit } from "@/app/admin/actions";

type Antre = { file: File; path: string };

const kotak = { border: "1px solid var(--ink)", padding: 10, background: "transparent", width: "100%" } as const;

function putFile(url: string, file: File, kemajuan: (n: number) => void) {
  return new Promise<void>((ok, gagal) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream");
    xhr.upload.onprogress = (e) => e.lengthComputable && kemajuan(e.loaded);
    xhr.onload = () => (xhr.status < 300 ? ok() : gagal(new Error(`${xhr.status} ${xhr.responseText.slice(0, 120)}`)));
    xhr.onerror = () => gagal(new Error("Koneksi terputus."));
    xhr.send(file);
  });
}

/**
 * Unggah ke bucket press-kit. Tiga cara:
 * 1) Ganti PDF / ZIP utama (nama file di bucket selalu sama, jadi tautan di situs tidak berubah).
 * 2) Unggah beberapa file ke satu folder (mis. instagram/carousel-judul-baru).
 * 3) Unggah satu folder lengkap (isi ZIP yang diekstrak) dengan struktur foldernya.
 */
export function UnggahPressKit({ pdf, zip }: { pdf: string; zip: string }) {
  const router = useRouter();
  const [status, setStatus] = useState<string | null>(null);
  const [sibuk, setSibuk] = useState(false);
  const [rapikan, setRapikan] = useState(true);
  const folderRef = useRef<HTMLInputElement>(null);

  async function jalankan(antre: Antre[], rapikan = false) {
    if (!antre.length) return;
    setSibuk(true);
    const total = antre.reduce((n, a) => n + a.file.size, 0);
    let selesai = 0;
    const galat: string[] = [];
    try {
      for (let i = 0; i < antre.length; i += 25) {
        const kelompok = antre.slice(i, i + 25);
        const url = await siapkanUnggahPressKit(kelompok.map((a) => a.path));
        for (const [j, a] of kelompok.entries()) {
          const u = url[j];
          if (!u?.url) { galat.push(`${a.path}: ${u?.galat ?? "gagal"}`); selesai += a.file.size; continue; }
          const awal = selesai;
          setStatus(`Mengunggah ${i + j + 1}/${antre.length}: ${a.path}`);
          try {
            await putFile(u.url, a.file, (n) => setStatus(`Mengunggah ${i + j + 1}/${antre.length} (${Math.round(((awal + n) / total) * 100)}%): ${a.path}`));
          } catch (e) {
            galat.push(`${a.path}: ${e instanceof Error ? e.message : "gagal"}`);
          }
          selesai = awal + a.file.size;
        }
      }
      let dihapus = 0;
      if (rapikan && !galat.length) dihapus = await rapikanPressKit(antre.map((a) => a.path));
      await segarkanPressKit();
      setStatus(galat.length ? `Selesai dengan ${galat.length} galat: ${galat.join("; ")}` : `${antre.length} file terunggah${dihapus ? `, ${dihapus} file lama dihapus` : ""}. Halaman /press-kit sudah diperbarui.`);
      router.refresh();
    } catch (e) {
      setStatus(`Gagal: ${e instanceof Error ? e.message : "terjadi kesalahan"}`);
    } finally {
      setSibuk(false);
    }
  }

  const satu = (path: string) => async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    await jalankan([{ file: f, path }]);
    if (path === zip) await susunDariZip();
  };

  async function susunDariZip() {
    setSibuk(true);
    setStatus("Menyusun ulang semua file dari ZIP… (bisa 1–2 menit, jangan tutup halaman)");
    try {
      const r = await imporZipPressKit();
      setStatus(r.pesan);
      router.refresh();
    } catch (e) {
      setStatus(`Gagal: ${e instanceof Error ? e.message : "terjadi kesalahan"}`);
    } finally {
      setSibuk(false);
    }
  }

  function keFolder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const folder = String(form.get("folder") ?? "").trim().replace(/^\/+|\/+$/g, "");
    const files = (form.getAll("file") as File[]).filter((f) => f.size);
    jalankan(files.map((file) => ({ file, path: [folder, file.name].filter(Boolean).join("/") })));
    e.currentTarget.reset();
  }

  function folderUtuh(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []).filter((f) => !f.name.startsWith("."));
    e.target.value = "";
    // webkitRelativePath = "<nama-folder>/sub/file.jpg": buang nama folder teratas.
    jalankan(files.map((file) => ({ file, path: (file.webkitRelativePath || file.name).split("/").slice(1).join("/") || file.name })), rapikan);
  }

  return (
    <section style={{ display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
      <div className="card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <h2 style={{ margin: 0, fontSize: 20 }}>Perbarui dari ZIP press kit</h2>
        <p className="muted" style={{ margin: 0 }}>Cara paling mudah: pilih file ZIP press kit terbaru. Setelah terunggah, semua isinya (PDF, poster, carousel, story, logo, foto) otomatis disusun ke folder yang benar dan file lama yang tidak ada di ZIP dihapus.</p>
        <label className="field"><span className="mono">ZIP press kit</span><input type="file" accept=".zip,application/zip" disabled={sibuk} onChange={satu(zip)} /></label>
        <button type="button" className="btn btn--sm" disabled={sibuk} onClick={susunDariZip}>Susun ulang dari ZIP yang sudah ada</button>
        <label className="field"><span className="mono">Hanya ganti PDF</span><input type="file" accept="application/pdf" disabled={sibuk} onChange={satu(pdf)} /></label>
      </div>

      <form className="card" onSubmit={keFolder} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <h2 style={{ margin: 0, fontSize: 20 }}>Tambah atau ganti gambar</h2>
        <p className="muted" style={{ margin: 0 }}>Carousel baru: folder <code>instagram/carousel-nama-tulisan</code> dengan file <code>01.jpg</code> s.d. <code>10.jpg</code>. Story pendamping: folder <code>instagram</code>, nama <code>story-nama-tulisan-01.jpg</code>. Keduanya tampil otomatis.</p>
        <label className="field"><span className="mono">Folder di bucket (kosong = akar)</span><input name="folder" placeholder="instagram/carousel-nama-tulisan" style={kotak} /></label>
        <label className="field"><span className="mono">File</span><input name="file" type="file" multiple required /></label>
        <button className="btn btn--solid btn--sm" disabled={sibuk}>Unggah</button>
      </form>

      <div className="card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <h2 style={{ margin: 0, fontSize: 20 }}>Unggah satu folder utuh</h2>
        <p className="muted" style={{ margin: 0 }}>Ekstrak ZIP press kit, lalu pilih folder hasil ekstraknya. Struktur subfolder dipertahankan dan file dengan nama sama ditimpa. ZIP-nya sendiri diganti lewat kartu "Ganti PDF atau ZIP".</p>
        <label style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
          <input type="checkbox" checked={rapikan} onChange={(e) => setRapikan(e.target.checked)} style={{ marginTop: 4 }} />
          <span>Hapus file di bucket yang tidak ada di folder ini (bucket jadi sama persis dengan folder).</span>
        </label>
        <input
          ref={(el) => { folderRef.current = el; el?.setAttribute("webkitdirectory", ""); }}
          type="file"
          multiple
          disabled={sibuk}
          onChange={folderUtuh}
        />
      </div>

      {status && <p className="status" role="status" style={{ gridColumn: "1 / -1", margin: 0, overflowWrap: "anywhere" }}>{status}</p>}
    </section>
  );
}
