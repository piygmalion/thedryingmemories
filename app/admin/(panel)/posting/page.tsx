import { semua } from "@/lib/admin-data";
import { CariParam, Pesan, PerluSupabase, fmtWaktu, keInputWIB } from "@/lib/admin-ui";
import { agenAktif } from "@/lib/agen";
import { instagramAktif } from "@/lib/instagram";
import { hapusPosting, mintaDraf, simpanPosting, terbitkanSekarang } from "../../actions";
import type { Kampanye, Posting } from "@/lib/types";

const LABEL: Record<Posting["status"], string> = { draf: "draf, perlu ditinjau", disetujui: "disetujui", terbit: "terbit", gagal: "gagal terbit" };

export default async function PostingHalaman({ searchParams }: { searchParams: CariParam }) {
  const { pesan } = await searchParams;
  const [posting, kampanye] = await Promise.all([semua<Posting>("posting", "created_at"), semua<Kampanye>("kampanye", "created_at")]);
  const ig = instagramAktif();

  return (
    <>
      <h1>Agen posting</h1>
      <PerluSupabase />
      <Pesan pesan={pesan} />
      <p className="muted" style={{ margin: 0, maxWidth: 760 }}>
        Agen menulis draf dari strategi kampanye, rencana konten, dan jadwal pemutaran. Tidak ada yang terbit tanpa persetujuan: setiap draf
        harus disetujui di sini dulu. Posting yang disetujui terbit saat Anda menekan &ldquo;Terbitkan sekarang&rdquo;, atau otomatis pada
        jadwal terbitnya (dicek setiap pagi pukul 08.00 WIB).
      </p>

      <section className="card">
        <h2>Minta draf baru</h2>
        {!agenAktif() ? (
          <p className="banner" style={{ margin: 0 }}>Isi <code>ANTHROPIC_API_KEY</code> di Vercel untuk mengaktifkan agen.</p>
        ) : (
          <form action={mintaDraf} className="grid2">
            <label className="field" style={{ gridColumn: "1 / -1" }}>
              <span className="mono">Permintaan</span>
              <textarea name="permintaan" required placeholder="mis. Ajak warga mengirim video untuk arsip warga, minggu ini." />
            </label>
            <label className="field"><span className="mono">Kampanye</span>
              <select name="kampanye_id"><option value="">–</option>{kampanye.filter((k) => k.aktif).map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}</select>
            </label>
            <label className="field"><span className="mono">Jumlah draf</span>
              <select name="jumlah" defaultValue="3">{[1, 2, 3, 4, 5].map((n) => <option key={n}>{n}</option>)}</select>
            </label>
            <div className="actions"><button className="btn btn--solid btn--sm">Buat draf</button><span className="mono muted">Butuh ± 30 detik</span></div>
          </form>
        )}
      </section>

      <section className="cards">
        {posting.map((p) => {
          const terkunci = p.status === "terbit";
          return (
            <article key={p.id} className={`card card--${p.status}`}>
              <p className="mono" style={{ margin: 0 }}><span className="badge">{LABEL[p.status]}</span> {p.platform} · {fmtWaktu(p.created_at)}</p>
              {p.sumber && <p className="mono muted" style={{ margin: 0, fontSize: 11 }}>{p.sumber}</p>}
              {p.galat && <p className="status status--err" style={{ margin: 0 }}>{p.galat}</p>}
              <form action={simpanPosting} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <input type="hidden" name="id" value={p.id} />
                <label className="field"><span className="mono">Caption</span>
                  <textarea name="caption" defaultValue={p.caption} rows={10} disabled={terkunci} />
                </label>
                {p.saran_visual && <p className="muted" style={{ margin: 0, fontSize: 14, whiteSpace: "pre-line" }}><b>Saran visual:</b> {p.saran_visual}</p>}
                <label className="field"><span className="mono">URL gambar (JPG publik)</span>
                  <input type="url" name="gambar_url" defaultValue={p.gambar_url ?? ""} disabled={terkunci} placeholder="https://…" />
                </label>
                <label className="field"><span className="mono">Jadwal terbit (WIB)</span>
                  <input type="datetime-local" name="jadwal_terbit" defaultValue={keInputWIB(p.jadwal_terbit)} disabled={terkunci} />
                </label>
                {!terkunci && (
                  <div className="actions">
                    <button className="btn btn--sm" name="aksi" value="simpan">Simpan</button>
                    {p.status !== "disetujui" ? (
                      <button className="btn btn--solid btn--sm" name="aksi" value="setujui">Setujui</button>
                    ) : (
                      <button className="btn btn--sm" name="aksi" value="draf">Batalkan persetujuan</button>
                    )}
                  </div>
                )}
              </form>
              <div className="actions">
                {p.status === "disetujui" && (
                  <form action={terbitkanSekarang}>
                    <input type="hidden" name="id" value={p.id} />
                    <button className="btn btn--solid btn--sm" disabled={!ig} title={ig ? "" : "Instagram belum dihubungkan"}>Terbitkan sekarang</button>
                  </form>
                )}
                {!terkunci && <form action={hapusPosting}><input type="hidden" name="id" value={p.id} /><button className="btn btn--sm">Hapus</button></form>}
              </div>
            </article>
          );
        })}
      </section>
    </>
  );
}
