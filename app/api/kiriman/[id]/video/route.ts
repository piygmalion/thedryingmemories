import { NextResponse } from "next/server";
import { BUCKET_VIDEO, supabaseAdmin, supabaseAktif } from "@/lib/supabase";

/**
 * Tautan tetap ke video warga yang sudah disetujui, dipakai peta operasi.
 * Video disimpan di bucket privat; tautan ini mengalihkan ke signed URL berumur 1 jam.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!supabaseAktif() || !/^[0-9a-f-]{36}$/i.test(id)) return new NextResponse("Tidak ditemukan.", { status: 404 });
  const sb = supabaseAdmin();
  const { data: k } = await sb.from("kiriman").select("video_path,status").eq("id", id).maybeSingle();
  if (!k || k.status !== "disetujui" || !k.video_path) return new NextResponse("Tidak ditemukan.", { status: 404 });
  const { data } = await sb.storage.from(BUCKET_VIDEO).createSignedUrl(k.video_path, 3600);
  if (!data?.signedUrl) return new NextResponse("Video belum tersedia.", { status: 404 });
  return NextResponse.redirect(data.signedUrl, { status: 302, headers: { "Cache-Control": "private, max-age=300" } });
}
