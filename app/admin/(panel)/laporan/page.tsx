import { semua } from "@/lib/admin-data";
import { CariParam, Pesan, PerluSupabase, PilihDaerah, fmtWaktu, keInputWIB } from "@/lib/admin-ui";
import { KATEGORI_LAPORAN, PETA_URL, daftarDaerah } from "@/lib/laporan";
import { kurasiLaporan, tolakDariJaringan } from "../../actions";
import type { LaporanKondisi } from "@/lib/types";

const URUTAN = { menunggu: 0, tampil: 1, ditolak: 2 } as const;
const LABEL = { menunggu: "menunggu disaring", tampil: "tampil di peta", ditolak: "ditolak" } as const;
const kotak = { border: "1px solid var(--ink)", padding: 8, background: "transparent", width: "100%" } as const;

function Kolom({ label, children, lebar }: { label: string; children: React.ReactNode; lebar?: boolean }) {
  return (
    <label className="field" style={lebar ? { gridColumn: "1 / -1" } : undefined}>
      <span className="mono">{label}</span>
      {children}
    </label>
  );
}

export default async function LaporanHalaman({ searchParams }: { searchParams: CariParam }) {
  const { pesan } = await searchParams;
  const [daftar, daerah] = await Promise.all([semua<LaporanKondisi>("laporan_kondisi", "created_at"), daftarDaerah()]);
  daftar.sort((a, b) => URUTAN[a.status] - URUTAN[b.status]);
  const perJaringan = new Map<string, number>();
  for (const l of daftar) if (l.hash_ip && l.status === "menunggu") perJaringan.set(l.hash_ip, (perJaringan.get(l.hash_ip) ?? 0) + 1);
  const menunggu = daftar.filter((l) => l.status === "menunggu").length;

  return (
    <>
      <h1>Laporan kondisi warga</h1>
      <PerluSupabase />
      <Pesan pesan={pesan} />
      <p className="muted" style={{ margin: 0, maxWidth: 760 }}>
        Laporan dari <a href="/lapor" target="_blank">/lapor</a>. {menunggu} menunggu disaring. Yang ditampilkan muncul di{" "}
        <a href={PETA_URL} target="_blank" rel="noreferrer">peta operasi</a> dalam beberapa menit (paling lama sekitar 20 menit), bertanda
        &ldquo;belum diverifikasi&rdquo; sampai tim memastikannya. Kontak pelapor tidak pernah tampil.
      </p>
      <details style={{ maxWidth: 760 }}>
        <summary className="mono">Daftar periksa sebelum menampilkan</summary>
        <ul>
          <li>Bukan spam, iklan, atau lelucon.</li>
          <li>Uraian publik tanpa nama orang, nomor HP, NIK, atau alamat rumah. Sunting di kolom &ldquo;Uraian publik&rdquo; bila perlu.</li>
          <li>Lokasi masuk akal. Bila titik menunjuk rumah, kosongkan koordinat dan pilih desanya saja.</li>
          <li>Terverifikasi hanya bila tim sudah memastikan lewat kontak pelapor atau sumber kedua. Isi &ldquo;Diverifikasi oleh&rdquo; dengan nama tim, bukan nama orang.</li>
        </ul>
      </details>
      {daerah.length === 0 && <p className="status status--err">Daftar daerah dari peta operasi tidak termuat. Isi koordinat secara manual.</p>}
      <section className="cards">
        {daftar.map((l) => (
          <article key={l.id} className={`card card--${l.status === "tampil" ? "disetujui" : l.status}`}>
            <p className="mono" style={{ margin: 0 }}>
              <span className="badge">{LABEL[l.status]}</span> {fmtWaktu(l.created_at)}
              {l.id_publik ? ` · ${l.id_publik}` : ""}
            </p>
            <p style={{ margin: 0, whiteSpace: "pre-wrap" }}><b>{KATEGORI_LAPORAN[l.kategori as keyof typeof KATEGORI_LAPORAN] ?? l.kategori}.</b> {l.uraian}</p>
            <p className="muted" style={{ margin: 0 }}>
              Kontak: {l.kontak ?? "tidak diisi"} · Terlihat {fmtWaktu(l.waktu_kejadian)} ·{" "}
              <a href={`https://www.openstreetmap.org/?mlat=${l.lat}&mlon=${l.lng}#map=15/${l.lat}/${l.lng}`} target="_blank" rel="noreferrer">lihat titik</a>
            </p>
            <form action={kurasiLaporan} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
              <input type="hidden" name="id" value={l.id} />
              <Kolom label="Kategori">
                <select name="kategori" defaultValue={l.kategori} style={kotak}>
                  {Object.entries(KATEGORI_LAPORAN).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </Kolom>
              <Kolom label="Waktu terlihat (WIB)"><input type="datetime-local" name="waktu_kejadian" defaultValue={keInputWIB(l.waktu_kejadian)} style={kotak} /></Kolom>
              <Kolom label="Uraian publik (kosong = pakai uraian warga)" lebar>
                <textarea name="uraian_publik" defaultValue={l.uraian_publik ?? ""} maxLength={1000} rows={3} style={kotak} />
              </Kolom>
              <Kolom label="Daerah di peta"><PilihDaerah daerah={daerah} nilai={l.area_id} /></Kolom>
              <Kolom label="Bujur (lng)"><input name="lng" inputMode="decimal" defaultValue={l.lng} style={kotak} /></Kolom>
              <Kolom label="Lintang (lat)"><input name="lat" inputMode="decimal" defaultValue={l.lat} style={kotak} /></Kolom>
              <Kolom label="Verifikasi">
                <select name="status_verifikasi" defaultValue={l.status_verifikasi} style={kotak}>
                  <option value="belum_diverifikasi">belum diverifikasi</option>
                  <option value="terverifikasi">terverifikasi</option>
                  <option value="ditolak">terbukti keliru</option>
                </select>
              </Kolom>
              <Kolom label="Diverifikasi oleh (nama tim)"><input name="diverifikasi_oleh" defaultValue={l.diverifikasi_oleh ?? ""} placeholder="Tim The Drying Memories" style={kotak} /></Kolom>
              <Kolom label="Catatan tim (internal)" lebar><input name="catatan_petugas" defaultValue={l.catatan_petugas ?? ""} style={kotak} /></Kolom>
              <div className="actions" style={{ gridColumn: "1 / -1" }}>
                {l.status !== "tampil" && <button className="btn btn--solid btn--sm" name="aksi" value="tampil">Tampilkan di peta</button>}
                <button className="btn btn--sm" name="aksi" value="simpan">Simpan</button>
                {l.status !== "ditolak" && <button className="btn btn--sm" name="aksi" value="tolak">Tolak</button>}
                {l.status !== "menunggu" && <button className="btn btn--sm" name="aksi" value="antre">Kembalikan ke antrean</button>}
              </div>
            </form>
            {l.hash_ip && (perJaringan.get(l.hash_ip) ?? 0) > 2 && (
              <form action={tolakDariJaringan}>
                <input type="hidden" name="hash_ip" value={l.hash_ip} />
                <button className="btn btn--sm">Tolak semua {perJaringan.get(l.hash_ip)} laporan menunggu dari jaringan ini</button>
              </form>
            )}
          </article>
        ))}
        {daftar.length === 0 && <p className="muted">Belum ada laporan.</p>}
      </section>
    </>
  );
}
