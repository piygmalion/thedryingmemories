import { NextResponse } from "next/server";
import { supabaseAdmin, supabaseAktif } from "@/lib/supabase";
import { BATAS_TULISAN } from "@/lib/batas";
import { situs } from "@/lib/content";

function teks(v: unknown, maks: number): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim().slice(0, maks);
  return t || null;
}

/** Kiriman tulisan warga. Disimpan dengan status "menunggu" sampai dikurasi di /admin/tulisan. */
export async function POST(req: Request) {
  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return NextResponse.json({ error: `Formulir tidak terbaca. Muat ulang halaman lalu coba lagi, atau tulis ke ${situs.email}. / We could not read the form. Reload the page and try again, or write to ${situs.email}.` }, { status: 400 });
  }
  const L = (en: string, id: string) => (b.bahasa === "en" ? en : id);
  if (!supabaseAktif())
    return NextResponse.json({ error: L(`Writing submissions are closed for now. Please send it to ${situs.email} instead.`, `Pengiriman tulisan sedang ditutup. Kirim lewat ${situs.email} dulu, ya.`) }, { status: 503 });
  if (b.situs) return NextResponse.json({ error: L(`We could not accept this. Reload the page and try again, or write to ${situs.email}.`, `Kiriman ini tidak bisa kami terima. Muat ulang halaman lalu coba lagi, atau tulis ke ${situs.email}.`) }, { status: 400 }); // bot
  const nama = teks(b.nama, 120);
  const kontak = teks(b.kontak, 160);
  const judul = teks(b.judul, 160);
  const isi = typeof b.isi === "string" ? b.isi.replace(/\r\n/g, "\n").trim() : "";
  if (!nama || !kontak) return NextResponse.json({ error: L("Name and contact are required.", "Nama dan kontak wajib diisi.") }, { status: 400 });
  if (!judul) return NextResponse.json({ error: L("A title is required.", "Judul wajib diisi.") }, { status: 400 });
  if (isi.length < BATAS_TULISAN.min)
    return NextResponse.json({ error: L(`Your writing is too short. Please write at least ${BATAS_TULISAN.min} characters.`, `Tulisan terlalu pendek. Tulis minimal ${BATAS_TULISAN.min} karakter.`) }, { status: 400 });
  if (isi.length > BATAS_TULISAN.maks)
    return NextResponse.json({ error: L(`Your writing is too long. The maximum is ${BATAS_TULISAN.maks.toLocaleString("en-GB")} characters.`, `Tulisan terlalu panjang. Maksimal ${BATAS_TULISAN.maks.toLocaleString("id-ID")} karakter.`) }, { status: 400 });
  if (b.persetujuan !== true) return NextResponse.json({ error: L("Please tick the consent box.", "Persetujuan wajib dicentang.") }, { status: 400 });

  const { error } = await supabaseAdmin().from("tulisan").insert({
    sumber: "warga",
    nama,
    kontak,
    lokasi: teks(b.lokasi, 160),
    judul,
    isi,
    persetujuan: true,
    tampil_nama: b.tampil_nama === true,
  });
  if (error) {
    console.error("tulisan:", error.message);
    return NextResponse.json({ error: L("Could not save your writing. Please try again shortly.", "Gagal menyimpan tulisan. Coba lagi sebentar lagi.") }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
