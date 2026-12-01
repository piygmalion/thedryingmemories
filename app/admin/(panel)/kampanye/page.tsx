import { semua } from "@/lib/admin-data";
import { CariParam, Pesan, PerluSupabase, fmtTanggal } from "@/lib/admin-ui";
import { hapusKampanye, simpanKampanye } from "../../actions";
import type { Kampanye } from "@/lib/types";

function FormKampanye({ k }: { k?: Kampanye }) {
  return (
    <form action={simpanKampanye} className="grid2">
      {k?.id && <input type="hidden" name="id" value={k.id} />}
      <label className="field" style={{ gridColumn: "1 / -1" }}><span className="mono">Nama kampanye</span><input name="nama" required defaultValue={k?.nama} placeholder="mis. Satu tahun banjir: arsip warga" /></label>
      <label className="field"><span className="mono">Mulai</span><input type="date" name="mulai" defaultValue={k?.mulai ?? ""} /></label>
      <label className="field"><span className="mono">Selesai</span><input type="date" name="selesai" defaultValue={k?.selesai ?? ""} /></label>
      <label className="field"><span className="mono">Tujuan</span><textarea name="tujuan" defaultValue={k?.tujuan ?? ""} placeholder="Apa yang ingin dicapai?" /></label>
      <label className="field"><span className="mono">Audiens</span><textarea name="audiens" defaultValue={k?.audiens ?? ""} placeholder="Siapa yang ingin dijangkau?" /></label>
      <label className="field"><span className="mono">Pesan kunci</span><textarea name="pesan_kunci" defaultValue={k?.pesan_kunci ?? ""} /></label>
      <label className="field"><span className="mono">Nada</span><textarea name="nada" defaultValue={k?.nada ?? ""} placeholder="mis. tenang, teguh, mengajak" /></label>
      <label className="field" style={{ gridColumn: "1 / -1" }}><span className="mono">Catatan strategi</span><textarea name="catatan" defaultValue={k?.catatan ?? ""} placeholder="Kanal, frekuensi, mitra, tagar, indikator…" /></label>
      <label className="check"><input type="checkbox" name="aktif" defaultChecked={k ? k.aktif : true} /><span>Aktif</span></label>
      <div className="actions"><button className="btn btn--solid btn--sm">{k ? "Simpan" : "Tambah kampanye"}</button></div>
    </form>
  );
}

export default async function KampanyeHalaman({ searchParams }: { searchParams: CariParam }) {
  const { pesan } = await searchParams;
  const daftar = await semua<Kampanye>("kampanye", "created_at");
  return (
    <>
      <h1>Strategi kampanye</h1>
      <PerluSupabase />
      <Pesan pesan={pesan} />
      <p className="muted" style={{ margin: 0, maxWidth: 720 }}>Strategi di sini dibaca agen posting setiap kali membuat draf. Perbarui kapan saja.</p>
      <section className="card"><h2>Kampanye baru</h2><FormKampanye /></section>
      <section className="cards">
        {daftar.map((k) => (
          <article key={k.id} className="card">
            <strong style={{ fontSize: 20 }}>{k.nama}</strong>
            <p className="mono" style={{ margin: 0 }}>{fmtTanggal(k.mulai)} – {fmtTanggal(k.selesai)} <span className="badge">{k.aktif ? "aktif" : "selesai"}</span></p>
            {k.tujuan && <p style={{ margin: 0 }}><b>Tujuan:</b> {k.tujuan}</p>}
            {k.pesan_kunci && <p style={{ margin: 0 }}><b>Pesan kunci:</b> {k.pesan_kunci}</p>}
            <details><summary className="mono">Ubah</summary><FormKampanye k={k} /></details>
            <form action={hapusKampanye}><input type="hidden" name="id" value={k.id} /><button className="btn btn--sm">Hapus</button></form>
          </article>
        ))}
      </section>
    </>
  );
}
