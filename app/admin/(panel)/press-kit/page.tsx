import { CariParam, Pesan, PerluSupabase, fmtWaktu } from "@/lib/admin-ui";
import { supabaseAdmin, supabaseAktif } from "@/lib/supabase";
import { BUCKET_PRESS_KIT, PDF, ZIP, pkUrl } from "@/lib/press-kit";
import { UnggahPressKit } from "@/components/UnggahPressKit";
import { hapusFilePressKit } from "../../actions";

type Berkas = { path: string; ukuran: number; diubah: string | null };

async function jelajah(folder = ""): Promise<Berkas[]> {
  const { data } = await supabaseAdmin().storage.from(BUCKET_PRESS_KIT).list(folder, { limit: 1000, sortBy: { column: "name", order: "asc" } });
  const hasil: Berkas[] = [];
  for (const e of data ?? []) {
    const path = folder ? `${folder}/${e.name}` : e.name;
    if (e.id === null) hasil.push(...(await jelajah(path)));
    else if (e.name !== ".emptyFolderPlaceholder")
      hasil.push({ path, ukuran: (e.metadata as { size?: number } | null)?.size ?? 0, diubah: e.updated_at ?? e.created_at ?? null });
  }
  return hasil;
}

const kb = (b: number) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

export default async function PressKitAdmin({ searchParams }: { searchParams: CariParam }) {
  const { pesan } = await searchParams;
  const daftar = supabaseAktif() ? await jelajah() : [];
  const grup = new Map<string, Berkas[]>();
  for (const b of daftar) {
    const f = b.path.includes("/") ? b.path.slice(0, b.path.lastIndexOf("/")) : "(akar)";
    grup.set(f, [...(grup.get(f) ?? []), b]);
  }

  return (
    <>
      <h1>Press kit</h1>
      <PerluSupabase />
      <Pesan pesan={pesan} />
      <p className="muted" style={{ margin: 0, maxWidth: 760 }}>
        Semua file press kit disimpan di bucket publik Supabase <code>{BUCKET_PRESS_KIT}</code> dan langsung dipakai halaman{" "}
        <a href="/press-kit" target="_blank" rel="noopener">/press-kit</a>. Mengunggah file dengan path yang sama menimpa file lama tanpa mengubah tautan.
        Ingat: setiap konten baru dari tulisan (carousel, Story) juga masuk ke ZIP dan PDF press kit.
      </p>

      <UnggahPressKit pdf={PDF} zip={ZIP} />

      <section style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <h2 style={{ margin: 0 }}>{daftar.length} file di bucket</h2>
        {[...grup.entries()].map(([folder, isi]) => (
          <details key={folder} open={folder === "(akar)"} className="card">
            <summary className="mono" style={{ cursor: "pointer" }}>{folder} · {isi.length} file</summary>
            <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 12, fontSize: 15 }}>
              <tbody>
                {isi.map((b) => (
                  <tr key={b.path} style={{ borderTop: "1px solid var(--crack)" }}>
                    <td style={{ padding: "6px 8px 6px 0", overflowWrap: "anywhere" }}><a href={pkUrl(b.path)} target="_blank" rel="noopener">{b.path.split("/").pop()}</a></td>
                    <td className="mono muted" style={{ padding: 6, whiteSpace: "nowrap" }}>{kb(b.ukuran)}</td>
                    <td className="mono muted" style={{ padding: 6, whiteSpace: "nowrap" }}>{fmtWaktu(b.diubah)}</td>
                    <td style={{ padding: "6px 0", textAlign: "right" }}>
                      <form action={hapusFilePressKit}>
                        <input type="hidden" name="path" value={b.path} />
                        <button className="btn btn--sm">Hapus</button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        ))}
      </section>
    </>
  );
}
