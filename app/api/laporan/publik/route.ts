import { NextResponse } from "next/server";
import { eksporPublik } from "@/lib/laporan";
import { supabaseAktif } from "@/lib/supabase";

/**
 * GeoJSON laporan warga yang sudah disaring, untuk peta operasi aceh-terisolasi.
 * Hanya kolom publik (daftar putih). Ditarik workflow "Laporan warga" di repo itu.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  // Tanpa Supabase jangan kirim daftar kosong: peta akan mengira semua laporan sudah diturunkan.
  if (!supabaseAktif()) return NextResponse.json({ error: "Data laporan belum tersambung." }, { status: 503 });
  try {
    const fc = await eksporPublik();
    return NextResponse.json(fc, {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (e) {
    console.error("laporan/publik:", (e as Error).message);
    return NextResponse.json({ error: "Gagal mengekspor laporan." }, { status: 500 });
  }
}
