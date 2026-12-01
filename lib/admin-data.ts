import "server-only";
import { supabaseAdmin, supabaseAktif } from "./supabase";

/** Ambil semua baris tabel (kosong jika Supabase belum aktif). */
export async function semua<T>(tabel: string, urut: string, naik = false): Promise<T[]> {
  if (!supabaseAktif()) return [];
  const { data, error } = await supabaseAdmin().from(tabel).select("*").order(urut, { ascending: naik, nullsFirst: false });
  if (error) console.error(tabel, error.message);
  return (data ?? []) as T[];
}
