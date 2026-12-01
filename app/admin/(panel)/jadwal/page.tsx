import { semua } from "@/lib/admin-data";
import { CariParam, Pesan, PerluSupabase, fmtTanggal } from "@/lib/admin-ui";
import { hapusJadwal, mintaDraf, simpanJadwal } from "../../actions";
import type { Pemutaran } from "@/lib/types";

function FormJadwal({ j }: { j?: Pemutaran }) {
  return (
    <form action={simpanJadwal} className="grid2">
      {j?.id && <input type="hidden" name="id" value={j.id} />}
      <label className="field"><span className="mono">Tanggal</span><input type="date" name="tanggal" required defaultValue={j?.tanggal} /></label>
      <label className="field"><span className="mono">Jam</span><input name="jam" placeholder="19.30 WIB" defaultValue={j?.jam ?? ""} /></label>
      <label className="field"><span className="mono">Kota</span><input name="kota" required defaultValue={j?.kota} /></label>
      <label className="field"><span className="mono">Tempat</span><input name="tempat" required defaultValue={j?.tempat} /></label>
      <label className="field"><span className="mono">Penyelenggara</span><input name="penyelenggara" defaultValue={j?.penyelenggara ?? ""} /></label>
      <label className="field"><span className="mono">Tautan info / tiket</span><input type="url" name="tautan" defaultValue={j?.tautan ?? ""} /></label>
      <label className="field" style={{ gridColumn: "1 / -1" }}><span className="mono">Catatan (untuk agen posting)</span><textarea name="catatan" defaultValue={j?.catatan ?? ""} /></label>
      <label className="check"><input type="checkbox" name="terbit" defaultChecked={j ? j.terbit : true} /><span>Tampilkan di situs</span></label>
      <div className="actions"><button className="btn btn--solid btn--sm">{j ? "Simpan" : "Tambah jadwal"}</button></div>
    </form>
  );
}

export default async function Jadwal({ searchParams }: { searchParams: CariParam }) {
  const { pesan } = await searchParams;
  const jadwal = await semua<Pemutaran>("jadwal", "tanggal");
  return (
    <>
      <h1>Jadwal pemutaran</h1>
      <PerluSupabase />
      <Pesan pesan={pesan} />
      <section className="card"><h2>Tambah pemutaran</h2><FormJadwal /></section>
      <section className="cards">
        {jadwal.map((j) => (
          <article key={j.id} className="card">
            <p className="mono" style={{ margin: 0 }}>{fmtTanggal(j.tanggal)}{j.jam ? ` · ${j.jam}` : ""} {!j.terbit && <span className="badge">disembunyikan</span>}</p>
            <strong>{j.kota} · {j.tempat}</strong>
            {j.penyelenggara && <span className="muted">{j.penyelenggara}</span>}
            <div className="actions">
              <form action={mintaDraf}>
                <input type="hidden" name="jadwal_id" value={j.id} />
                <input type="hidden" name="jumlah" value="2" />
                <input type="hidden" name="permintaan" value="Umumkan pemutaran ini dan ajak orang datang." />
                <button className="btn btn--sm">Buat draf posting</button>
              </form>
              <form action={hapusJadwal}><input type="hidden" name="id" value={j.id} /><button className="btn btn--sm">Hapus</button></form>
            </div>
            <details><summary className="mono">Ubah</summary><FormJadwal j={j} /></details>
          </article>
        ))}
      </section>
    </>
  );
}
