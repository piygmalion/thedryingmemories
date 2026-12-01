import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const BUCKET_VIDEO = "kiriman-video";

export function supabaseAktif(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

let klien: SupabaseClient | null = null;

/** Klien server dengan service role. Jangan pernah dipakai di komponen klien. */
export function supabaseAdmin(): SupabaseClient {
  if (!supabaseAktif()) throw new Error("Supabase belum dikonfigurasi");
  if (!klien) {
    klien = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return klien;
}
