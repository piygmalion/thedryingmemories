import { semua } from "@/lib/admin-data";
import { PerluSupabase, fmtTanggal } from "@/lib/admin-ui";
import { agenAktif } from "@/lib/agen";
import { instagramAktif } from "@/lib/instagram";
import type { Kiriman, Pemutaran, Posting, RencanaKonten, TulisanWarga } from "@/lib/types";

export default async function Ringkasan() {
  const [jadwal, kiriman, posting, konten, tulisan] = await Promise.all([
    semua<Pemutaran>("jadwal", "tanggal", true),
    semua<Kiriman>("kiriman", "created_at"),
    semua<Posting>("posting", "created_at"),
    semua<RencanaKonten>("rencana_konten", "tanggal", true),
    semua<TulisanWarga>("tulisan", "created_at"),
  ]);
  const hariIni = new Date().toISOString().slice(0, 10);
  const angka = [
    ["Pemutaran mendatang", jadwal.filter((j) => j.tanggal >= hariIni).length, "/admin/jadwal"],
    ["Video menunggu kurasi", kiriman.filter((k) => k.status === "menunggu").length, "/admin/kiriman"],
    ["Tulisan menunggu kurasi", tulisan.filter((w) => w.status === "menunggu").length, "/admin/tulisan"],
    ["Draf posting perlu ditinjau", posting.filter((p) => p.status === "draf").length, "/admin/posting"],
    ["Disetujui, belum terbit", posting.filter((p) => p.status === "disetujui").length, "/admin/posting"],
  ] as const;
  const berikut = konten.filter((k) => k.status !== "terbit" && (k.tanggal ?? "9999") >= hariIni).slice(0, 6);

  return (
    <>
      <h1>Ringkasan</h1>
      <PerluSupabase />
      <div className="cards">
        {angka.map(([label, n, href]) => (
          <a key={label} href={href} className="card" style={{ textDecoration: "none" }}>
            <span className="display" style={{ fontSize: 56 }}>{n}</span>
            <span className="mono">{label}</span>
          </a>
        ))}
      </div>
      <section>
        <h2>Konten berikutnya</h2>
        {berikut.length === 0 ? <p className="muted">Belum ada rencana konten mendatang.</p> : (
          <ul>{berikut.map((k) => <li key={k.id}>{fmtTanggal(k.tanggal)} · {k.judul} <span className="badge">{k.status}</span></li>)}</ul>
        )}
      </section>
      <section>
        <h2>Sambungan</h2>
        <ul className="mono" style={{ fontSize: 13 }}>
          <li>Agen draf (Claude): {agenAktif() ? "aktif" : "belum, isi ANTHROPIC_API_KEY"}</li>
          <li>Instagram: {instagramAktif() ? "terhubung" : "belum, isi IG_USER_ID dan IG_ACCESS_TOKEN"}</li>
        </ul>
      </section>
    </>
  );
}
