import { semua } from "@/lib/admin-data";
import { CariParam, Pesan, PerluSupabase, PilihDaerah, fmtWaktu, keInputWIB } from "@/lib/admin-ui";
import { KATEGORI_LAPORAN, daftarDaerah } from "@/lib/laporan";
import { BUCKET_VIDEO, supabaseAdmin } from "@/lib/supabase";
import { kurasiKiriman, simpanArsipKiriman, simpanPetaKiriman } from "../../actions";
import type { Kiriman } from "@/lib/types";

const kotak = { border: "1px solid var(--ink)", padding: 8, background: "transparent", width: "100%" } as const;

export default async function KirimanHalaman({ searchParams }: { searchParams: CariParam }) {
  const { pesan } = await searchParams;
  const [daftar, daerah] = await Promise.all([semua<Kiriman>("kiriman", "created_at"), daftarDaerah()]);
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
              <details>
                <summary className="mono">Teks arsip dan catatan verifikasi</summary>
                <form action={simpanArsipKiriman} style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 10 }}>
                  <input type="hidden" name="id" value={k.id} />
                  <label className="field"><span className="mono">Cerita (tampil di situs, satu sampai dua kalimat)</span>
                    <textarea name="cerita" defaultValue={k.cerita ?? ""} maxLength={2000} rows={3} style={kotak} />
                  </label>
                  <label className="field"><span className="mono">Lokasi (tampil di situs, desa dan kecamatan)</span><input name="lokasi" defaultValue={k.lokasi ?? ""} maxLength={160} style={kotak} /></label>
                  <label className="field"><span className="mono">Catatan verifikasi (internal: sumber, koordinat, nama berkas)</span>
                    <textarea name="catatan_verifikasi" defaultValue={k.catatan_verifikasi ?? ""} maxLength={4000} rows={4} style={kotak} />
                  </label>
                  <div className="actions"><button className="btn btn--sm">Simpan teks arsip</button></div>
                </form>
              </details>
              <form action={kurasiKiriman} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <input type="hidden" name="id" value={k.id} />
                <input name="catatan_kurator" placeholder="Catatan kurator (internal)" className="field" style={{ border: "1px solid var(--ink)", padding: 8, background: "transparent" }} />
                <div className="actions">
                  {k.status !== "disetujui" && <button className="btn btn--solid btn--sm" name="status" value="disetujui">Setujui &amp; tampilkan</button>}
                  {k.status !== "ditolak" && <button className="btn btn--sm" name="status" value="ditolak">Tolak</button>}
                  {k.status !== "menunggu" && <button className="btn btn--sm" name="status" value="menunggu">Kembalikan ke antrean</button>}
                </div>
              </form>
              {k.status === "disetujui" && (
                <details open={k.tampil_di_peta}>
                  <summary className="mono">Peta operasi{k.tampil_di_peta ? ` · tampil · ${k.peta_status_verifikasi === "terverifikasi" ? "terverifikasi" : "belum diverifikasi"}` : ""}</summary>
                  <p className="muted" style={{ margin: "8px 0 0" }}>Tandai terverifikasi bila tim sudah memastikan kondisinya lewat pengirim atau sumber kedua (BPBD, berita, foto lain).</p>
                  <form action={simpanPetaKiriman} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10, marginTop: 10 }}>
                    <input type="hidden" name="id" value={k.id} />
                    <label className="field"><span className="mono">Kategori</span>
                      <select name="peta_kategori" defaultValue={k.peta_kategori ?? "akses"} style={kotak}>
                        {Object.entries(KATEGORI_LAPORAN).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                      </select>
                    </label>
                    <label className="field"><span className="mono">Daerah</span><PilihDaerah daerah={daerah} nilai={k.peta_area_id} /></label>
                    <label className="field"><span className="mono">Bujur (kosong = titik daerah)</span><input name="lng" inputMode="decimal" defaultValue={k.peta_lng ?? ""} style={kotak} /></label>
                    <label className="field"><span className="mono">Lintang</span><input name="lat" inputMode="decimal" defaultValue={k.peta_lat ?? ""} style={kotak} /></label>
                    <label className="field"><span className="mono">Waktu direkam (WIB)</span><input type="datetime-local" name="peta_waktu_kejadian" defaultValue={keInputWIB(k.peta_waktu_kejadian ?? null)} style={kotak} /></label>
                    <label className="field" style={{ gridColumn: "1 / -1" }}><span className="mono">Uraian di peta (kosong = pakai cerita)</span>
                      <textarea name="peta_uraian" defaultValue={k.peta_uraian ?? ""} maxLength={1000} rows={2} style={kotak} />
                    </label>
                    <label className="field"><span className="mono">Verifikasi</span>
                      <select name="peta_status_verifikasi" defaultValue={k.peta_status_verifikasi ?? "belum_diverifikasi"} style={kotak}>
                        <option value="belum_diverifikasi">belum diverifikasi (garis putus-putus)</option>
                        <option value="terverifikasi">terverifikasi (garis penuh)</option>
                        <option value="ditolak">terbukti keliru (disembunyikan dari peta)</option>
                      </select>
                    </label>
                    <label className="field"><span className="mono">Diverifikasi oleh (nama tim)</span><input name="peta_diverifikasi_oleh" defaultValue={k.peta_diverifikasi_oleh ?? ""} placeholder="Tim The Drying Memories" style={kotak} /></label>
                    <label style={{ display: "flex", gap: 8, alignItems: "center" }}><input type="checkbox" name="tampil_di_peta" defaultChecked={k.tampil_di_peta} /> Tampilkan di peta operasi</label>
                    <div className="actions"><button className="btn btn--sm">Simpan data peta</button></div>
                  </form>
                </details>
              )}
            </article>
          );
        })}
      </section>
    </>
  );
}
