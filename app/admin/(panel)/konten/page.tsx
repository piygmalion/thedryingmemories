import { semua } from "@/lib/admin-data";
import { CariParam, Pesan, PerluSupabase, fmtTanggal } from "@/lib/admin-ui";
import { hapusKonten, mintaDraf, simpanKonten } from "../../actions";
import type { Kampanye, RencanaKonten } from "@/lib/types";

const STATUS = ["ide", "draf", "siap", "terbit"] as const;
const PILAR = ["Ingatan warga", "Di balik layar", "Pemutaran", "Ekologi & keadilan", "Ajakan arsip warga"];

function FormKonten({ c, kampanye }: { c?: RencanaKonten; kampanye: Kampanye[] }) {
  return (
    <form action={simpanKonten} className="grid2">
      {c?.id && <input type="hidden" name="id" value={c.id} />}
      <label className="field" style={{ gridColumn: "1 / -1" }}><span className="mono">Judul / ide</span><input name="judul" required defaultValue={c?.judul} /></label>
      <label className="field"><span className="mono">Tanggal tayang</span><input type="date" name="tanggal" defaultValue={c?.tanggal ?? ""} /></label>
      <label className="field"><span className="mono">Platform</span>
        <select name="platform" defaultValue={c?.platform ?? "instagram"}>
          <option value="instagram">Instagram</option><option value="tiktok">TikTok</option><option value="youtube">YouTube</option><option value="x">X</option><option value="lainnya">Lainnya</option>
        </select>
      </label>
      <label className="field"><span className="mono">Format</span>
        <select name="format" defaultValue={c?.format ?? "feed"}>
          <option value="feed">Feed (gambar)</option><option value="carousel">Carousel</option><option value="reels">Reels</option><option value="story">Story</option>
        </select>
      </label>
      <label className="field"><span className="mono">Pilar</span>
        <input name="pilar" list="pilar" defaultValue={c?.pilar ?? ""} />
        <datalist id="pilar">{PILAR.map((p) => <option key={p} value={p} />)}</datalist>
      </label>
      <label className="field"><span className="mono">Kampanye</span>
        <select name="kampanye_id" defaultValue={c?.kampanye_id ?? ""}>
          <option value="">–</option>{kampanye.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}
        </select>
      </label>
      <label className="field"><span className="mono">Status</span>
        <select name="status" defaultValue={c?.status ?? "ide"}>{STATUS.map((s) => <option key={s}>{s}</option>)}</select>
      </label>
      <label className="field" style={{ gridColumn: "1 / -1" }}><span className="mono">Ringkasan / brief</span><textarea name="ringkasan" defaultValue={c?.ringkasan ?? ""} /></label>
      <div className="actions"><button className="btn btn--solid btn--sm">{c ? "Simpan" : "Tambah ke rencana"}</button></div>
    </form>
  );
}

export default async function Konten({ searchParams }: { searchParams: CariParam }) {
  const { pesan } = await searchParams;
  const [konten, kampanye] = await Promise.all([
    semua<RencanaKonten>("rencana_konten", "tanggal", true),
    semua<Kampanye>("kampanye", "created_at"),
  ]);
  const namaKampanye = new Map(kampanye.map((k) => [k.id, k.nama]));
  return (
    <>
      <h1>Rencana konten</h1>
      <PerluSupabase />
      <Pesan pesan={pesan} />
      <section className="card"><h2>Tambah rencana</h2><FormKonten kampanye={kampanye} /></section>
      <section className="scroll-x">
        <table className="table">
          <thead><tr><th>Tanggal</th><th>Konten</th><th>Format</th><th>Kampanye</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {konten.map((c) => (
              <tr key={c.id}>
                <td className="mono">{fmtTanggal(c.tanggal)}</td>
                <td>
                  <strong>{c.judul}</strong>{c.pilar && <div className="muted">{c.pilar}</div>}
                  <details><summary className="mono">Ubah</summary><FormKonten c={c} kampanye={kampanye} /></details>
                </td>
                <td>{c.platform} · {c.format ?? "–"}</td>
                <td>{c.kampanye_id ? namaKampanye.get(c.kampanye_id) : "–"}</td>
                <td><span className="badge">{c.status}</span></td>
                <td>
                  <div className="actions">
                    <form action={mintaDraf}>
                      <input type="hidden" name="konten_id" value={c.id} />
                      {c.kampanye_id && <input type="hidden" name="kampanye_id" value={c.kampanye_id} />}
                      <input type="hidden" name="jumlah" value="2" />
                      <button className="btn btn--sm">Draf posting</button>
                    </form>
                    <form action={hapusKonten}><input type="hidden" name="id" value={c.id} /><button className="btn btn--sm">Hapus</button></form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
