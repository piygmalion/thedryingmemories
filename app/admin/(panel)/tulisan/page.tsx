import { semua } from "@/lib/admin-data";
import { CariParam, Pesan, PerluSupabase, fmtTanggal, fmtWaktu } from "@/lib/admin-ui";
import { KATEGORI } from "@/lib/catatan";
import { kurasiTulisan } from "../../actions";
import type { TulisanWarga } from "@/lib/types";

const URUTAN = { menunggu: 0, disetujui: 1, terbit: 2, ditolak: 3 } as const;
const LABEL = { menunggu: "menunggu kurasi", disetujui: "disetujui, belum terbit", terbit: "terbit di Catatan", ditolak: "ditolak" } as const;
const kotak = { border: "1px solid var(--ink)", padding: 10, background: "transparent", width: "100%" } as const;

function Kolom({ label, children, lebar }: { label: string; children: React.ReactNode; lebar?: boolean }) {
  return (
    <label className="field" style={lebar ? { gridColumn: "1 / -1" } : undefined}>
      <span className="mono">{label}</span>
      {children}
    </label>
  );
}

function IsianTulisan({ w }: { w?: TulisanWarga }) {
  return (
    <>
      <Kolom label="Judul" lebar><input name="judul" required defaultValue={w?.judul} style={kotak} /></Kolom>
      <Kolom label="Kategori">
        <select name="kategori" defaultValue={w?.kategori ?? (w ? "Suara warga" : "Proses film")} style={kotak}>
          {KATEGORI.map((k) => <option key={k}>{k}</option>)}
        </select>
      </Kolom>
      <Kolom label="Ringkasan (kosongkan untuk memakai awal tulisan)"><input name="ringkas" defaultValue={w?.ringkas ?? ""} maxLength={240} style={kotak} /></Kolom>
      <Kolom label="Isi. Pisahkan paragraf dengan baris kosong; awali dengan ## untuk subjudul, > untuk kutipan." lebar>
        <textarea name="isi" required defaultValue={w?.isi} rows={14} style={{ ...kotak, minHeight: 280, fontFamily: "var(--f-body)", fontSize: 17, lineHeight: 1.6 }} />
      </Kolom>
      <Kolom label="Foto sampul, URL (boleh kosong)"><input name="sampul_url" type="url" defaultValue={w?.sampul_url ?? ""} style={kotak} /></Kolom>
      <Kolom label="Keterangan foto sampul"><input name="sampul_keterangan" defaultValue={w?.sampul_keterangan ?? ""} style={kotak} /></Kolom>
      <Kolom label="Catatan kurator (internal, tidak tampil)" lebar><input name="catatan_kurator" defaultValue={w?.catatan_kurator ?? ""} style={kotak} /></Kolom>
    </>
  );
}

export default async function TulisanHalaman({ searchParams }: { searchParams: CariParam }) {
  const { pesan } = await searchParams;
  const daftar = await semua<TulisanWarga>("tulisan", "created_at");
  daftar.sort((a, b) => URUTAN[a.status] - URUTAN[b.status]);

  return (
    <>
      <h1>Tulisan untuk Catatan</h1>
      <PerluSupabase />
      <Pesan pesan={pesan} />
      <p className="muted" style={{ margin: 0, maxWidth: 760 }}>
        Tulisan kiriman warga masuk ke sini dengan status menunggu. Sunting seperlunya, setujui, lalu terbitkan agar tampil di laman Catatan.
        Kontak pengirim tidak pernah ditampilkan. Bila pengirim tidak mencentang &ldquo;tampilkan nama&rdquo;, penulis tampil sebagai &ldquo;Warga&rdquo;.
      </p>

      <details className="card">
        <summary className="btn btn--sm" style={{ alignSelf: "flex-start" }}>Tulis catatan baru dari tim</summary>
        <form action={kurasiTulisan} className="grid2" style={{ marginTop: 16 }}>
          <Kolom label="Penulis" lebar><input name="nama" defaultValue="Tim Ketika Ingatan Mengering" style={kotak} /></Kolom>
          <IsianTulisan />
          <div className="actions" style={{ gridColumn: "1 / -1" }}>
            <button className="btn btn--sm" name="aksi" value="simpan">Simpan sebagai draf</button>
            <button className="btn btn--solid btn--sm" name="aksi" value="terbit">Terbitkan ke Catatan</button>
          </div>
        </form>
      </details>

      {daftar.length === 0 ? (
        <p className="muted">Belum ada tulisan masuk.</p>
      ) : (
        <section className="cards" style={{ gridTemplateColumns: "minmax(0, 1fr)" }}>
          {daftar.map((w) => (
            <article key={w.id} className={`card card--${w.status === "terbit" ? "disetujui" : w.status}`}>
              <p className="mono" style={{ margin: 0 }}>
                <span className="badge">{LABEL[w.status]}</span> masuk {fmtWaktu(w.created_at)}
                {w.terbit_pada ? ` · terbit ${fmtTanggal(w.terbit_pada)}` : ""}
                {w.status === "terbit" && w.slug && <> · <a href={`/catatan/${w.slug}`} target="_blank" rel="noopener">lihat di Catatan</a></>}
              </p>
              <p style={{ margin: 0 }}>
                <b>{w.nama}</b> {w.sumber === "tim" ? "(tim)" : w.tampil_nama ? "(nama boleh tampil)" : "(tampil sebagai “Warga”)"}
                {w.kontak ? ` · ${w.kontak}` : ""}{w.lokasi ? ` · ${w.lokasi}` : ""}
              </p>
              <form action={kurasiTulisan} className="grid2">
                <input type="hidden" name="id" value={w.id} />
                {w.sumber === "warga" && <input type="hidden" name="tampil_nama" value={w.tampil_nama ? "on" : ""} />}
                <IsianTulisan w={w} />
                <div className="actions" style={{ gridColumn: "1 / -1", flexWrap: "wrap" }}>
                  <button className="btn btn--sm" name="aksi" value="simpan">Simpan suntingan</button>
                  {w.status === "menunggu" && <button className="btn btn--sm" name="aksi" value="setujui">Setujui</button>}
                  {w.status !== "terbit" && w.status !== "ditolak" && <button className="btn btn--solid btn--sm" name="aksi" value="terbit">Terbitkan ke Catatan</button>}
                  {w.status === "terbit" && <button className="btn btn--sm" name="aksi" value="tarik">Tarik dari Catatan</button>}
                  {w.status !== "ditolak" && w.status !== "terbit" && <button className="btn btn--sm" name="aksi" value="tolak">Tolak</button>}
                  {w.status === "ditolak" && <button className="btn btn--sm" name="aksi" value="antre">Kembalikan ke antrean</button>}
                </div>
              </form>
            </article>
          ))}
        </section>
      )}
    </>
  );
}
