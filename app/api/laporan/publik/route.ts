import { NextResponse } from "next/server";
import { eksporPublik } from "@/lib/laporan";

/**
 * GeoJSON laporan warga yang sudah disaring, untuk peta operasi aceh-terisolasi.
 * Hanya kolom publik (daftar putih). Ditarik workflow "Laporan warga" di repo itu.
 */
export const dynamic = "force-dynamic";

export async function GET() {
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
