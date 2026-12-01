import { semua } from "@/lib/admin-data";
import { CariParam, Pesan, PerluSupabase, fmtWaktu } from "@/lib/admin-ui";
import { BUCKET_VIDEO, supabaseAdmin } from "@/lib/supabase";
import { kurasiKiriman } from "../../actions";
import type { Kiriman } from "@/lib/types";

export default async function KirimanHalaman({ searchParams }: { searchParams: CariParam }) {
  const { pesan } = await searchParams;
  const daftar = await semua<Kiriman>("kiriman", "created_at");
  const urutan = { menunggu: 0, disetujui: 1, ditolak: 2 } as const;
  daftar.sort((a, b) => urutan[a.status] - urutan[b.status]);
  const url = new Map<string, string>();
  if (daftar.length) {
    const paths = daftar.flatMap((k) => (k.video_path ? [k.video_path] : []));
    const { data } = await supabaseAdmin().storage.from(BUCKET_VIDEO).createSignedUrls(paths, 3600);
    for (const d of data ?? []) if (d.path && d.signedUrl) url.set(d.path, d.signedUrl);
  }

  return (
    <>
      <h1>Video warga</h1>
      <PerluSupabase />
      <Pesan pesan={pesan} />
      <p className="muted" style={{ margin: 0, maxWidth: 720 }}>Kiriman baru menunggu kurasi. Hanya yang disetujui tampil di bagian Arsip warga di situs. Kontak pengirim tidak pernah ditampilkan.</p>
      <section className="cards">
        {daftar.map((k) => {
          const v = k.video_path ? url.get(k.video_path) : undefined;
          return (
            <article key={k.id} className={`card card--${k.status}`}>
              <p className="mono" style={{ margin: 0 }}><span className="badge">{k.status}</span> {fmtWaktu(k.created_at)}{k.durasi_detik != null ? ` · ${Math.floor(k.durasi_detik / 60)}:${String(k.durasi_detik % 60).padStart(2, "0")}` : ""}</p>
              {v ? <video src={v} controls preload="metadata" style={{ width: "100%", maxHeight: 420, background: "#000" }} /> : <p className="muted">Video belum terunggah.</p>}
              <p style={{ margin: 0 }}><b>{k.nama}</b> {k.tampil_nama ? "(nama boleh tampil)" : "(tampil sebagai “Warga”)"} · {k.kontak}</p>
              <p style={{ margin: 0 }}>{[k.lokasi, k.tentang].filter(Boolean).join(" · ")}</p>
              {k.cerita && <p style={{ margin: 0 }} className="muted">{k.cerita}</p>}
              <form action={kurasiKiriman} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <input type="hidden" name="id" value={k.id} />
                <input name="catatan_kurator" placeholder="Catatan kurator (internal)" className="field" style={{ border: "1px solid var(--ink)", padding: 8, background: "transparent" }} />
                <div className="actions">
                  {k.status !== "disetujui" && <button className="btn btn--solid btn--sm" name="status" value="disetujui">Setujui &amp; tampilkan</button>}
                  {k.status !== "ditolak" && <button className="btn btn--sm" name="status" value="ditolak">Tolak</button>}
                  {k.status !== "menunggu" && <button className="btn btn--sm" name="status" value="menunggu">Kembalikan ke antrean</button>}
                </div>
              </form>
            </article>
          );
        })}
      </section>
    </>
  );
}
