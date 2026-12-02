import { supabaseAktif } from "./supabase";

export function Pesan({ pesan }: { pesan?: string }) {
  if (!pesan) return null;
  const gagal = /gagal|wajib|tidak/i.test(pesan);
  return <p className={`status ${gagal ? "status--err" : ""}`} role="status">{pesan}</p>;
}

export function PerluSupabase() {
  if (supabaseAktif()) return null;
  return (
    <div className="banner">
      <strong>Database belum terhubung.</strong> Halaman ini butuh Supabase untuk menyimpan data. Isi{" "}
      <code>NEXT_PUBLIC_SUPABASE_URL</code>, <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, dan <code>SUPABASE_SERVICE_ROLE_KEY</code> di
      Vercel, lalu jalankan file di <code>supabase/migrations/</code> secara berurutan.
    </div>
  );
}

export const fmtTanggal = (iso: string | null) =>
  iso ? new Date(iso.length === 10 ? iso + "T00:00:00+07:00" : iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" }) : "–";

export const fmtWaktu = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" }) + " WIB" : "–";

/** ISO -> nilai input datetime-local dalam WIB */
export const keInputWIB = (iso: string | null) => (iso ? new Date(new Date(iso).getTime() + 7 * 3600_000).toISOString().slice(0, 16) : "");

export type CariParam = Promise<{ pesan?: string }>;
