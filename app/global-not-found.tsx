import { Akar } from "@/lib/akar";

export const metadata = { title: "Page not found · The Drying Memories", robots: { index: false } };

/** Halaman 404 untuk semua jalur; dua bahasa karena situs punya dua layout akar. */
export default function GlobalNotFound() {
  return (
    <Akar bahasa="en">
      <main className="section" style={{ minHeight: "100vh", display: "grid", placeContent: "center", textAlign: "center", gap: 24, padding: 24 }}>
        <p className="label">404</p>
        <h1 className="judul h2" style={{ margin: 0 }}>This page has dried up.</h1>
        <p style={{ margin: 0 }}>The page you were looking for does not exist, or has moved.</p>
        <p lang="id" className="muted" style={{ margin: 0 }}>Halaman yang kamu cari tidak ada atau sudah dipindahkan.</p>
        <div className="btn-row" style={{ justifyContent: "center" }}>
          <a className="btn btn--solid" href="/">Back to home</a>
          <a className="btn" href="/id" hrefLang="id" lang="id">Kembali ke beranda</a>
        </div>
      </main>
    </Akar>
  );
}
