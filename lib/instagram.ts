import "server-only";

export function instagramAktif(): boolean {
  return Boolean(process.env.IG_USER_ID && process.env.IG_ACCESS_TOKEN);
}

const dasar = () => `https://graph.facebook.com/${process.env.IG_GRAPH_VERSION || "v23.0"}`;

async function panggil(path: string, params: Record<string, string>) {
  const res = await fetch(`${dasar()}/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ ...params, access_token: process.env.IG_ACCESS_TOKEN! }),
  });
  const json = (await res.json()) as { id?: string; error?: { message?: string } };
  if (!res.ok || !json.id) throw new Error(json.error?.message || `Instagram API ${res.status}`);
  return json.id;
}

/**
 * Terbitkan satu gambar + caption ke akun Instagram Bisnis/Kreator.
 * Hanya dipanggil untuk posting berstatus "disetujui".
 */
export async function terbitkanKeInstagram(gambarUrl: string, caption: string): Promise<string> {
  if (!instagramAktif()) throw new Error("Instagram belum dihubungkan (IG_USER_ID / IG_ACCESS_TOKEN).");
  const user = process.env.IG_USER_ID!;
  const wadah = await panggil(`${user}/media`, { image_url: gambarUrl, caption });
  // Instagram butuh beberapa detik untuk memproses gambar.
  for (let i = 0; i < 10; i++) {
    const r = await fetch(`${dasar()}/${wadah}?fields=status_code&access_token=${process.env.IG_ACCESS_TOKEN}`);
    const s = (await r.json()) as { status_code?: string };
    if (s.status_code === "FINISHED") break;
    if (s.status_code === "ERROR") throw new Error("Instagram gagal memproses gambar.");
    await new Promise((ok) => setTimeout(ok, 2000));
  }
  return panggil(`${user}/media_publish`, { creation_id: wadah });
}
