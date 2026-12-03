import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { BUCKET_VIDEO, supabaseAdmin, supabaseAktif } from "@/lib/supabase";
import { situs } from "@/lib/content";

const TIPE_OK = ["video/mp4", "video/quicktime", "video/webm", "video/3gpp", "video/x-m4v"];

function teks(v: unknown, maks: number): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim().slice(0, maks);
  return t || null;
}

/**
 * Langkah 1 unggah video warga: simpan data kiriman (status "menunggu")
 * lalu beri signed upload URL agar browser mengunggah langsung ke Supabase Storage.
 */
export async function POST(req: Request) {
  if (!supabaseAktif()) return NextResponse.json({ error: "Unggahan belum aktif." }, { status: 503 });
  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
  }
  const L = (en: string, id: string) => (b.bahasa === "en" ? en : id);
  if (b.situs) return NextResponse.json({ error: L("Rejected.", "Ditolak.") }, { status: 400 }); // bot
  const nama = teks(b.nama, 120);
  const kontak = teks(b.kontak, 160);
  if (!nama || !kontak) return NextResponse.json({ error: L("Name and contact are required.", "Nama dan kontak wajib diisi.") }, { status: 400 });
  if (b.persetujuan !== true) return NextResponse.json({ error: L("Please tick the consent box.", "Persetujuan wajib dicentang.") }, { status: 400 });
  const tipe = typeof b.tipe === "string" && b.tipe ? b.tipe : "video/mp4";
  if (!TIPE_OK.includes(tipe)) return NextResponse.json({ error: L("Unsupported video format (use MP4, MOV or WEBM).", "Format video tidak didukung (pakai MP4, MOV, atau WEBM).") }, { status: 400 });
  const ukuran = Number(b.ukuran);
  if (!Number.isFinite(ukuran) || ukuran <= 0 || ukuran > situs.ikutBergerak.batasUkuranMB * 1024 * 1024)
    return NextResponse.json({ error: L(`The video can be at most ${situs.ikutBergerak.batasUkuranMB} MB.`, `Ukuran video maksimal ${situs.ikutBergerak.batasUkuranMB} MB.`) }, { status: 400 });

  const durasi = b.durasi == null ? null : Number(b.durasi);
  if (durasi !== null && (!Number.isFinite(durasi) || durasi > situs.ikutBergerak.batasDurasiDetik + 1))
    return NextResponse.json({ error: L(`The video can be at most ${situs.ikutBergerak.batasDurasiDetik / 60} minutes long.`, `Durasi video maksimal ${situs.ikutBergerak.batasDurasiDetik / 60} menit.`) }, { status: 400 });

  const ext = (typeof b.namaFile === "string" && b.namaFile.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "")) || "mp4";
  const path = `${new Date().toISOString().slice(0, 10)}/${randomUUID()}.${ext.slice(0, 5)}`;
  const sb = supabaseAdmin();

  const { data: up, error: eUp } = await sb.storage.from(BUCKET_VIDEO).createSignedUploadUrl(path);
  if (eUp || !up) return NextResponse.json({ error: L("Could not prepare the upload.", "Gagal menyiapkan unggahan.") }, { status: 500 });

  const { error: eIns } = await sb.from("kiriman").insert({
    nama,
    kontak,
    lokasi: teks(b.lokasi, 160),
    tentang: teks(b.tentang, 160),
    cerita: teks(b.cerita, 2000),
    video_path: path,
    persetujuan: true,
    tampil_nama: b.tampil_nama === true,
    durasi_detik: durasi === null ? null : Math.round(durasi),
  });
  if (eIns) return NextResponse.json({ error: L("Could not save your submission.", "Gagal menyimpan kiriman.") }, { status: 500 });

  return NextResponse.json({ uploadUrl: up.signedUrl });
}
