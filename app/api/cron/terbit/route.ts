import { NextResponse } from "next/server";
import { supabaseAdmin, supabaseAktif } from "@/lib/supabase";
import { instagramAktif } from "@/lib/instagram";
import { terbitkanPosting } from "@/lib/terbit";
import type { Posting } from "@/lib/types";

/**
 * Vercel Cron (lihat vercel.json): terbitkan posting yang SUDAH DISETUJUI
 * dan jadwal terbitnya sudah lewat. Draf tidak pernah diterbitkan otomatis.
 */
export async function GET(req: Request) {
  const rahasia = process.env.CRON_SECRET;
  if (!rahasia || req.headers.get("authorization") !== `Bearer ${rahasia}`)
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!supabaseAktif() || !instagramAktif()) return NextResponse.json({ dilewati: "Supabase atau Instagram belum aktif" });

  const { data } = await supabaseAdmin()
    .from("posting")
    .select("*")
    .eq("status", "disetujui")
    .not("jadwal_terbit", "is", null)
    .lte("jadwal_terbit", new Date().toISOString())
    .order("jadwal_terbit")
    .limit(5);

  const hasil: { id: string; hasil: string }[] = [];
  for (const p of (data ?? []) as Posting[]) hasil.push({ id: p.id, hasil: await terbitkanPosting(p) });
  return NextResponse.json({ diproses: hasil.length, hasil });
}
