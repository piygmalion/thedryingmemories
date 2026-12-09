import { NextResponse } from "next/server";
import { supabaseAdmin, supabaseAktif } from "@/lib/supabase";
import { BATAS_LAJU, hashIp, periksaMasukan } from "@/lib/laporan";

/**
 * Terima laporan kondisi dari halaman /lapor. Laporan disimpan berstatus "menunggu"
 * dan baru tampil di peta operasi setelah disaring tim di /admin/laporan.
 * Kiriman ulang dari antrean luring memakai id_klien yang sama, jadi tidak tercatat ganda.
 */
export async function POST(req: Request) {
  if (!supabaseAktif()) return NextResponse.json({ error: "Pelaporan belum aktif." }, { status: 503 });
  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
  }
  if (b.situs) return NextResponse.json({ error: "Ditolak." }, { status: 400 }); // jebakan bot
  const hasil = periksaMasukan(b);
  if ("galat" in hasil) return NextResponse.json({ error: hasil.galat }, { status: 400 });

  const sb = supabaseAdmin();
  const { data: ada } = await sb.from("laporan_kondisi").select("id").eq("id_klien", hasil.data.id_klien).maybeSingle();
  if (ada) return NextResponse.json({ ok: true, ulang: true });

  const hash_ip = hashIp(req);
  if (hash_ip) {
    const sejak = (ms: number) => new Date(Date.now() - ms).toISOString();
    const [{ count: jam }, { count: hari }] = await Promise.all([
      sb.from("laporan_kondisi").select("id", { count: "exact", head: true }).eq("hash_ip", hash_ip).gte("created_at", sejak(3600_000)),
      sb.from("laporan_kondisi").select("id", { count: "exact", head: true }).eq("hash_ip", hash_ip).gte("created_at", sejak(86_400_000)),
    ]);
    if ((jam ?? 0) >= BATAS_LAJU.perJam || (hari ?? 0) >= BATAS_LAJU.perHari)
      return NextResponse.json({ error: "Terlalu banyak laporan dari jaringan ini. Coba lagi nanti." }, { status: 429 });
  }

  const { error } = await sb.from("laporan_kondisi").insert({ ...hasil.data, hash_ip });
  if (error) {
    if (error.code === "23505") return NextResponse.json({ ok: true, ulang: true });
    console.error("laporan:", error.message);
    return NextResponse.json({ error: "Gagal menyimpan laporan. Coba lagi." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
