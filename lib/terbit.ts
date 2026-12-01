import "server-only";
import { supabaseAdmin } from "./supabase";
import { terbitkanKeInstagram } from "./instagram";
import type { Posting } from "./types";

/** Hanya dipanggil untuk posting berstatus "disetujui". */
export async function terbitkanPosting(p: Posting): Promise<string> {
  const sb = supabaseAdmin();
  if (!p.gambar_url) return "Isi URL gambar dulu. Instagram butuh gambar untuk setiap posting.";
  try {
    const mediaId = await terbitkanKeInstagram(p.gambar_url, p.caption);
    await sb.from("posting").update({ status: "terbit", ig_media_id: mediaId, galat: null }).eq("id", p.id).eq("status", "disetujui");
    return "Terbit di Instagram.";
  } catch (e) {
    const galat = e instanceof Error ? e.message : "kesalahan tidak dikenal";
    await sb.from("posting").update({ status: "gagal", galat }).eq("id", p.id);
    return `Gagal terbit: ${galat}`;
  }
}
