"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { buatSesi, cekSandi, hapusSesi, wajibAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import { BUCKET_PRESS_KIT, PDF, ZIP, semuaBerkas } from "@/lib/press-kit";
import { buatDraf } from "@/lib/agen";
import { terbitkanPosting } from "@/lib/terbit";
import { adalahKategori, bangunkanPeta, bulat3, cekCatatanInternal, cekDataPribadi, daftarDaerah, dalamAceh, idPublikBaru } from "@/lib/laporan";
import type { Kampanye, Pemutaran, Posting, RencanaKonten } from "@/lib/types";

const t = (f: FormData, k: string) => {
  const v = f.get(k);
  return typeof v === "string" && v.trim() ? v.trim() : null;
};
const wibKeIso = (v: string | null) => (v ? new Date(`${v}:00+07:00`).toISOString() : null);

function selesai(path: string, pesan?: string): never {
  revalidatePath(path);
  redirect(pesan ? `${path}?pesan=${encodeURIComponent(pesan)}` : path);
}

// ---------- Masuk / keluar ----------
export async function masuk(form: FormData) {
  if (!cekSandi(String(form.get("sandi") ?? ""))) redirect("/admin/masuk?galat=1");
  await buatSesi();
  redirect("/admin");
}

export async function keluar() {
  await hapusSesi();
  redirect("/admin/masuk");
}

// ---------- Jadwal pemutaran ----------
export async function simpanJadwal(form: FormData) {
  await wajibAdmin();
  const baris = {
    tanggal: t(form, "tanggal"),
    jam: t(form, "jam"),
    kota: t(form, "kota"),
    tempat: t(form, "tempat"),
    penyelenggara: t(form, "penyelenggara"),
    tautan: t(form, "tautan"),
    catatan: t(form, "catatan"),
    terbit: form.get("terbit") === "on",
  };
  if (!baris.tanggal || !baris.kota || !baris.tempat) selesai("/admin/jadwal", "Tanggal, kota, dan tempat wajib diisi.");
  const id = t(form, "id");
  const sb = supabaseAdmin();
  const { error } = id ? await sb.from("jadwal").update(baris).eq("id", id) : await sb.from("jadwal").insert(baris);
  revalidatePath("/");
  selesai("/admin/jadwal", error ? `Gagal: ${error.message}` : "Jadwal tersimpan.");
}

export async function hapusJadwal(form: FormData) {
  await wajibAdmin();
  await supabaseAdmin().from("jadwal").delete().eq("id", t(form, "id"));
  revalidatePath("/");
  selesai("/admin/jadwal", "Jadwal dihapus.");
}

// ---------- Kampanye ----------
export async function simpanKampanye(form: FormData) {
  await wajibAdmin();
  const baris = {
    nama: t(form, "nama"),
    tujuan: t(form, "tujuan"),
    audiens: t(form, "audiens"),
    pesan_kunci: t(form, "pesan_kunci"),
    nada: t(form, "nada"),
    mulai: t(form, "mulai"),
    selesai: t(form, "selesai"),
    catatan: t(form, "catatan"),
    aktif: form.get("aktif") === "on",
  };
  if (!baris.nama) selesai("/admin/kampanye", "Nama kampanye wajib diisi.");
  const id = t(form, "id");
  const sb = supabaseAdmin();
  const { error } = id ? await sb.from("kampanye").update(baris).eq("id", id) : await sb.from("kampanye").insert(baris);
  selesai("/admin/kampanye", error ? `Gagal: ${error.message}` : "Kampanye tersimpan.");
}

export async function hapusKampanye(form: FormData) {
  await wajibAdmin();
  await supabaseAdmin().from("kampanye").delete().eq("id", t(form, "id"));
  selesai("/admin/kampanye", "Kampanye dihapus.");
}

// ---------- Rencana konten ----------
export async function simpanKonten(form: FormData) {
  await wajibAdmin();
  const baris = {
    tanggal: t(form, "tanggal"),
    platform: t(form, "platform") ?? "instagram",
    format: t(form, "format"),
    pilar: t(form, "pilar"),
    judul: t(form, "judul"),
    ringkasan: t(form, "ringkasan"),
    status: t(form, "status") ?? "ide",
    kampanye_id: t(form, "kampanye_id"),
  };
  if (!baris.judul) selesai("/admin/konten", "Judul wajib diisi.");
  const id = t(form, "id");
  const sb = supabaseAdmin();
  const { error } = id ? await sb.from("rencana_konten").update(baris).eq("id", id) : await sb.from("rencana_konten").insert(baris);
  selesai("/admin/konten", error ? `Gagal: ${error.message}` : "Rencana konten tersimpan.");
}

export async function hapusKonten(form: FormData) {
  await wajibAdmin();
  await supabaseAdmin().from("rencana_konten").delete().eq("id", t(form, "id"));
  selesai("/admin/konten", "Rencana konten dihapus.");
}

// ---------- Kiriman video warga ----------
/** Halaman yang memuat arsip warga, dalam dua bahasa. */
function segarkanArsip() {
  for (const p of ["/", "/id", "/arsip", "/id/arsip"]) revalidatePath(p);
}

/** Teks arsip: cerita dan lokasi tampil di situs, catatan verifikasi hanya di admin. */
export async function simpanArsipKiriman(form: FormData) {
  await wajibAdmin();
  const cerita = t(form, "cerita");
  const galat = cerita && (cekDataPribadi(cerita) ?? cekCatatanInternal(cerita));
  if (galat) selesai("/admin/kiriman", `Gagal: ${galat}`);
  const { error } = await supabaseAdmin()
    .from("kiriman")
    .update({ cerita, lokasi: t(form, "lokasi"), catatan_verifikasi: t(form, "catatan_verifikasi") })
    .eq("id", t(form, "id"));
  if (!error) segarkanArsip();
  selesai("/admin/kiriman", error ? `Gagal: ${error.message}` : "Teks arsip tersimpan.");
}

export async function kurasiKiriman(form: FormData) {
  await wajibAdmin();
  const status = t(form, "status");
  if (status !== "disetujui" && status !== "ditolak" && status !== "menunggu") selesai("/admin/kiriman");
  await supabaseAdmin()
    .from("kiriman")
    .update({ status, catatan_kurator: t(form, "catatan_kurator") })
    .eq("id", t(form, "id"));
  segarkanArsip();
  selesai("/admin/kiriman", status === "disetujui" ? "Kiriman tampil di arsip warga." : "Status kiriman diperbarui.");
}

/** Titik peta dari isian lng/lat, atau titik daerah yang dipilih bila lng/lat kosong. */
async function titikDari(form: FormData): Promise<{ lng: number; lat: number; area_id: string | null } | string> {
  const area_id = t(form, "area_id");
  const daerah = area_id ? (await daftarDaerah()).find((d) => d.id === area_id) : undefined;
  if (area_id && !daerah) return "Daerah tidak ada di daftar peta operasi.";
  const lng = Number(t(form, "lng")), lat = Number(t(form, "lat"));
  if (t(form, "lng") && t(form, "lat") && Number.isFinite(lng) && Number.isFinite(lat)) {
    if (!dalamAceh(lng, lat)) return "Koordinat di luar Aceh.";
    return { lng: bulat3(lng), lat: bulat3(lat), area_id };
  }
  if (daerah) return { lng: daerah.lng, lat: daerah.lat, area_id };
  return "Isi koordinat atau pilih daerah.";
}

export async function simpanPetaKiriman(form: FormData) {
  await wajibAdmin();
  const id = t(form, "id");
  const tampil = form.get("tampil_di_peta") === "on";
  const kategori = t(form, "peta_kategori");
  const uraian = t(form, "peta_uraian");
  if (uraian && cekDataPribadi(uraian)) selesai("/admin/kiriman", `Gagal: ${cekDataPribadi(uraian)}`);
  const verifikasi = t(form, "peta_status_verifikasi");
  const baris: Record<string, unknown> = {
    tampil_di_peta: tampil,
    peta_kategori: adalahKategori(kategori) ? kategori : null,
    peta_uraian: uraian,
    peta_diverifikasi_oleh: t(form, "peta_diverifikasi_oleh"),
  };
  if (verifikasi === "belum_diverifikasi" || verifikasi === "terverifikasi" || verifikasi === "ditolak") baris.peta_status_verifikasi = verifikasi;
  if (verifikasi === "terverifikasi" && !baris.peta_diverifikasi_oleh) selesai("/admin/kiriman", "Gagal: isi \"Diverifikasi oleh\" dengan nama tim.");
  const waktu = t(form, "peta_waktu_kejadian");
  baris.peta_waktu_kejadian = wibKeIso(waktu);
  if (t(form, "area_id") || t(form, "lng")) {
    const titik = await titikDari(form);
    if (typeof titik === "string") selesai("/admin/kiriman", `Gagal: ${titik}`);
    Object.assign(baris, { peta_lng: titik.lng, peta_lat: titik.lat, peta_area_id: titik.area_id });
  } else {
    Object.assign(baris, { peta_lng: null, peta_lat: null, peta_area_id: null });
  }
  if (tampil && (!baris.peta_kategori || baris.peta_lng == null)) selesai("/admin/kiriman", "Gagal: untuk tampil di peta, isi kategori dan lokasi.");
  const { error } = await supabaseAdmin().from("kiriman").update(baris).eq("id", id);
  if (!error) await bangunkanPeta();
  selesai("/admin/kiriman", error ? `Gagal: ${error.message}` : tampil ? "Video akan tampil di peta operasi dalam beberapa menit." : "Data peta video tersimpan.");
}

// ---------- Laporan kondisi warga (peta operasi) ----------
export async function kurasiLaporan(form: FormData) {
  await wajibAdmin();
  const id = t(form, "id");
  const aksi = t(form, "aksi"); // simpan | tampil | tolak | antre
  const sb = supabaseAdmin();
  const { data: lama } = await sb.from("laporan_kondisi").select("status,id_publik,uraian").eq("id", id).maybeSingle();
  if (!lama) selesai("/admin/laporan", "Gagal: laporan tidak ditemukan.");

  const kategori = t(form, "kategori");
  const uraian_publik = t(form, "uraian_publik");
  const uraianTerbit = uraian_publik ?? lama.uraian;
  const verifikasi = t(form, "status_verifikasi");
  const baris: Record<string, unknown> = {
    uraian_publik,
    catatan_petugas: t(form, "catatan_petugas"),
    diverifikasi_oleh: t(form, "diverifikasi_oleh"),
  };
  if (adalahKategori(kategori)) baris.kategori = kategori;
  if (verifikasi === "belum_diverifikasi" || verifikasi === "terverifikasi" || verifikasi === "ditolak") baris.status_verifikasi = verifikasi;
  const waktu = t(form, "waktu_kejadian");
  if (waktu) baris.waktu_kejadian = wibKeIso(waktu);
  const titik = await titikDari(form);
  if (typeof titik === "string") selesai("/admin/laporan", `Gagal: ${titik}`);
  Object.assign(baris, titik);

  if (aksi === "tampil") {
    const pribadi = cekDataPribadi(uraianTerbit);
    if (pribadi) selesai("/admin/laporan", `Gagal: ${pribadi} Sunting uraian publik dulu.`);
    baris.status = "tampil";
    if (!lama.id_publik) {
      baris.id_publik = await idPublikBaru();
      baris.ditampilkan_at = new Date().toISOString();
    }
  } else if (aksi === "tolak") baris.status = "ditolak";
  else if (aksi === "antre") baris.status = "menunggu";

  const { error } = await sb.from("laporan_kondisi").update(baris).eq("id", id);
  const ubahPeta = !error && (aksi === "tampil" || aksi === "tolak" || lama.status === "tampil");
  if (ubahPeta) await bangunkanPeta();
  selesai(
    "/admin/laporan",
    error ? `Gagal: ${error.message}` : aksi === "tampil" ? "Laporan akan tampil di peta operasi dalam beberapa menit." : aksi === "tolak" ? "Laporan ditolak." : "Laporan tersimpan.",
  );
}

export async function tolakDariJaringan(form: FormData) {
  await wajibAdmin();
  const hash = t(form, "hash_ip");
  if (!hash) selesai("/admin/laporan");
  await supabaseAdmin().from("laporan_kondisi").update({ status: "ditolak" }).eq("hash_ip", hash).eq("status", "menunggu");
  selesai("/admin/laporan", "Semua laporan menunggu dari jaringan itu ditolak.");
}

// ---------- Tulisan untuk Catatan ----------
function buatSlug(judul: string): string {
  return judul.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 70) || "catatan";
}

/** Simpan suntingan, lalu jalankan aksi kurasi: setujui, terbitkan, tarik, tolak, atau kembalikan ke antrean. */
export async function kurasiTulisan(form: FormData) {
  await wajibAdmin();
  const sb = supabaseAdmin();
  const id = t(form, "id");
  const aksi = t(form, "aksi") ?? "simpan";
  const judul = t(form, "judul");
  const isi = t(form, "isi");
  if (!judul || !isi) selesai("/admin/tulisan", "Judul dan isi wajib diisi.");

  const data: Record<string, unknown> = {
    judul,
    isi,
    ringkas: t(form, "ringkas"),
    kategori: t(form, "kategori") ?? "Suara warga",
    sampul_url: t(form, "sampul_url"),
    sampul_keterangan: t(form, "sampul_keterangan"),
    catatan_kurator: t(form, "catatan_kurator"),
    tampil_nama: form.get("tampil_nama") === "on",
  };
  if (!id) {
    // Tulisan baru dari tim, langsung disetujui (belum terbit).
    data.sumber = "tim";
    data.nama = t(form, "nama") ?? "Tim Ketika Ingatan Mengering";
    data.persetujuan = true;
    data.tampil_nama = true;
    data.status = aksi === "terbit" ? "terbit" : "disetujui";
  } else {
    const status = { setujui: "disetujui", tarik: "disetujui", tolak: "ditolak", antre: "menunggu", terbit: "terbit" }[aksi];
    if (status) data.status = status;
  }

  if (data.status === "terbit") {
    const lama = id ? (await sb.from("tulisan").select("slug,terbit_pada").eq("id", id).single()).data : null;
    let slug = lama?.slug ?? buatSlug(judul!);
    if (!lama?.slug) {
      const { data: bentrok } = await sb.from("tulisan").select("id").eq("slug", slug).limit(1);
      if (bentrok?.length) slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;
    }
    data.slug = slug;
    data.terbit_pada = lama?.terbit_pada ?? new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
  }

  const { error } = id ? await sb.from("tulisan").update(data).eq("id", id) : await sb.from("tulisan").insert(data);
  if (error) selesai("/admin/tulisan", `Gagal menyimpan: ${error.message}`);
  revalidatePath("/", "layout");
  const pesan = {
    terbit: "Tulisan terbit di Catatan.",
    tarik: "Tulisan ditarik dari Catatan.",
    setujui: "Tulisan disetujui. Terbitkan bila sudah siap.",
    tolak: "Tulisan ditolak.",
    antre: "Tulisan dikembalikan ke antrean.",
  }[aksi] ?? "Perubahan tersimpan.";
  selesai("/admin/tulisan", pesan);
}

// ---------- Agen draf posting ----------
export async function mintaDraf(form: FormData) {
  await wajibAdmin();
  const sb = supabaseAdmin();
  const kampanyeId = t(form, "kampanye_id");
  const kontenId = t(form, "konten_id");
  const jadwalId = t(form, "jadwal_id");
  const jumlah = Math.min(Math.max(Number(t(form, "jumlah") ?? 3) || 3, 1), 5);

  const [kampanye, konten, pemutaran] = await Promise.all([
    kampanyeId ? sb.from("kampanye").select("*").eq("id", kampanyeId).single().then((r) => r.data as Kampanye | null) : null,
    kontenId ? sb.from("rencana_konten").select("*").eq("id", kontenId).single().then((r) => r.data as RencanaKonten | null) : null,
    jadwalId ? sb.from("jadwal").select("*").eq("id", jadwalId).single().then((r) => r.data as Pemutaran | null) : null,
  ]);

  let pesan: string;
  try {
    const draf = await buatDraf({ permintaan: t(form, "permintaan") ?? "", jumlah, kampanye, konten, pemutaran });
    const sumber = [kampanye && `Kampanye: ${kampanye.nama}`, konten && `Konten: ${konten.judul}`, pemutaran && `Pemutaran: ${pemutaran.kota}`]
      .filter(Boolean)
      .join(" · ") || "Permintaan bebas";
    const { error } = await sb.from("posting").insert(
      draf.map((d) => ({
        caption: d.caption,
        saran_visual: `${d.saran_visual}\n\nAlasan: ${d.alasan}`,
        sumber,
        kampanye_id: kampanye?.id ?? null,
        status: "draf",
      })),
    );
    if (error) throw new Error(error.message);
    if (konten && konten.status === "ide") await sb.from("rencana_konten").update({ status: "draf" }).eq("id", konten.id);
    pesan = `${draf.length} draf baru siap ditinjau.`;
  } catch (e) {
    pesan = `Agen gagal membuat draf: ${e instanceof Error ? e.message : "kesalahan tidak dikenal"}`;
  }
  selesai("/admin/posting", pesan);
}

export async function simpanPosting(form: FormData) {
  await wajibAdmin();
  const id = t(form, "id");
  const aksi = t(form, "aksi");
  const sb = supabaseAdmin();
  const { data: lama } = await sb.from("posting").select("*").eq("id", id).single<Posting>();
  if (!lama) selesai("/admin/posting", "Posting tidak ditemukan.");
  if (lama.status === "terbit") selesai("/admin/posting", "Posting yang sudah terbit tidak bisa diubah.");

  const ubah: Partial<Posting> = {
    caption: t(form, "caption") ?? lama.caption,
    gambar_url: t(form, "gambar_url"),
    jadwal_terbit: wibKeIso(t(form, "jadwal_terbit")),
  };
  // Mengubah isi posting yang sudah disetujui mengembalikannya ke draf.
  const isiBerubah = ubah.caption !== lama.caption || ubah.gambar_url !== lama.gambar_url;
  if (aksi === "setujui") {
    ubah.status = "disetujui";
    ubah.disetujui_at = new Date().toISOString();
  } else if (aksi === "draf" || (lama.status === "disetujui" && isiBerubah)) {
    ubah.status = "draf";
    ubah.disetujui_at = null;
  }
  const { error } = await sb.from("posting").update(ubah).eq("id", id);
  selesai(
    "/admin/posting",
    error ? `Gagal: ${error.message}` : aksi === "setujui" ? "Disetujui. Posting siap terbit." : "Tersimpan.",
  );
}

export async function hapusPosting(form: FormData) {
  await wajibAdmin();
  await supabaseAdmin().from("posting").delete().eq("id", t(form, "id")).neq("status", "terbit");
  selesai("/admin/posting", "Draf dihapus.");
}

/** Terbitkan sekarang. Hanya untuk posting yang sudah disetujui. */
export async function terbitkanSekarang(form: FormData) {
  await wajibAdmin();
  const sb = supabaseAdmin();
  const { data: p } = await sb.from("posting").select("*").eq("id", t(form, "id")).single<Posting>();
  if (!p || p.status !== "disetujui") selesai("/admin/posting", "Hanya posting yang sudah disetujui yang bisa diterbitkan.");
  const hasil = await terbitkanPosting(p);
  selesai("/admin/posting", hasil);
}

// ---------- Press kit (bucket publik "press-kit") ----------
const PATH_PK = /^(?!.*\.\.)(?!\/)[A-Za-z0-9._\-/ ]{1,200}$/;

/** Signed upload URL (menimpa file lama) untuk tiap path; browser mengunggah langsung ke Storage. */
export async function siapkanUnggahPressKit(paths: string[]): Promise<{ path: string; url?: string; galat?: string }[]> {
  await wajibAdmin();
  const st = supabaseAdmin().storage.from(BUCKET_PRESS_KIT);
  return Promise.all(
    paths.slice(0, 200).map(async (raw) => {
      const path = raw.trim().replace(/\\/g, "/").replace(/\/{2,}/g, "/");
      if (!PATH_PK.test(path)) return { path, galat: "Nama file tidak valid." };
      const { data, error } = await st.createSignedUploadUrl(path, { upsert: true });
      return error || !data ? { path, galat: error?.message ?? "Gagal." } : { path, url: data.signedUrl };
    }),
  );
}

export async function segarkanPressKit() {
  await wajibAdmin();
  revalidatePath("/press-kit");
  revalidatePath("/admin/press-kit");
}

const TIPE_PK: Record<string, string> = {
  pdf: "application/pdf", zip: "application/zip", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png",
  webp: "image/webp", svg: "image/svg+xml", md: "text/markdown; charset=utf-8", txt: "text/plain; charset=utf-8",
};

/**
 * Susun ulang bucket dari ZIP press kit yang ada di bucket: ekstrak di server, unggah setiap file
 * ke path aslinya (menimpa), lalu hapus file yang tidak ada di ZIP. Satu klik setelah ZIP baru diunggah.
 */
export async function imporZipPressKit(): Promise<{ ok: boolean; pesan: string }> {
  await wajibAdmin();
  const { unzipSync } = await import("fflate");
  const st = supabaseAdmin().storage.from(BUCKET_PRESS_KIT);
  const { data: blob, error } = await st.download(ZIP);
  if (error || !blob) return { ok: false, pesan: `ZIP tidak ditemukan di bucket (${error?.message ?? "kosong"}). Unggah ZIP dulu.` };
  let isi: Record<string, Uint8Array>;
  try {
    isi = unzipSync(new Uint8Array(await blob.arrayBuffer()));
  } catch {
    return { ok: false, pesan: "File ZIP rusak atau tidak bisa dibaca." };
  }
  let nama = Object.keys(isi).filter((n) => !n.endsWith("/") && !/(^|\/)(__MACOSX|\.DS_Store|Thumbs\.db)/.test(n) && !n.split("/").pop()!.startsWith("."));
  // ZIP yang dibungkus satu folder induk: buang folder induknya.
  const induk = nama[0]?.split("/")[0];
  const awalan = induk && nama.every((n) => n.startsWith(`${induk}/`)) ? `${induk}/` : "";
  const simpan: string[] = [];
  const galat: string[] = [];
  for (let i = 0; i < nama.length; i += 8) {
    await Promise.all(
      nama.slice(i, i + 8).map(async (n) => {
        const path = n.slice(awalan.length);
        if (!PATH_PK.test(path) || path === ZIP) return;
        const ext = path.split(".").pop()!.toLowerCase();
        const { error: e } = await st.upload(path, isi[n], { upsert: true, contentType: TIPE_PK[ext] ?? "application/octet-stream", cacheControl: "300" });
        if (e) galat.push(`${path}: ${e.message}`);
        else simpan.push(path);
      }),
    );
  }
  if (galat.length) {
    revalidatePath("/press-kit");
    return { ok: false, pesan: `${simpan.length} file tersusun, ${galat.length} gagal: ${galat.slice(0, 5).join("; ")}` };
  }
  const dihapus = await rapikanPressKit(simpan);
  return { ok: true, pesan: `${simpan.length} file dari ZIP tersusun ulang${dihapus ? `, ${dihapus} file lama dihapus` : ""}. Halaman /press-kit sudah diperbarui.` };
}

/** Hapus semua file di bucket yang tidak ada di daftar `simpan` (setelah unggah folder utuh). PDF dan ZIP utama selalu disimpan. */
export async function rapikanPressKit(simpan: string[]): Promise<number> {
  await wajibAdmin();
  const tetap = new Set([...simpan, PDF, ZIP]);
  const buang = (await semuaBerkas()).map((b) => b.path).filter((p) => !tetap.has(p));
  for (let i = 0; i < buang.length; i += 100) await supabaseAdmin().storage.from(BUCKET_PRESS_KIT).remove(buang.slice(i, i + 100));
  revalidatePath("/press-kit");
  revalidatePath("/admin/press-kit");
  return buang.length;
}

export async function hapusFilePressKit(form: FormData) {
  await wajibAdmin();
  const path = t(form, "path");
  if (!path || !PATH_PK.test(path)) selesai("/admin/press-kit", "Gagal: path tidak valid.");
  const { error } = await supabaseAdmin().storage.from(BUCKET_PRESS_KIT).remove([path!]);
  revalidatePath("/press-kit");
  selesai("/admin/press-kit", error ? `Gagal: ${error.message}` : `${path} dihapus.`);
}
