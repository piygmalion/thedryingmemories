import type { Metadata } from "next";
import { masuk } from "../actions";
import { adminTersedia } from "@/lib/auth";

export const metadata: Metadata = { title: "Masuk admin", robots: { index: false } };

export default async function Masuk({ searchParams }: { searchParams: Promise<{ galat?: string }> }) {
  const { galat } = await searchParams;
  return (
    <main className="section" style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
      <form action={masuk} className="card" style={{ width: "min(420px, 100%)", gap: 20 }}>
        <img src="/assets/logo/logo-nav-ink.svg" alt="Ketika Ingatan Mengering" style={{ height: 28, width: "auto", alignSelf: "flex-start" }} />
        <h1 className="display" style={{ fontSize: 36 }}>Panel admin</h1>
        {!adminTersedia() ? (
          <p className="banner" style={{ margin: 0 }}>Isi variabel <code>ADMIN_PASSWORD</code> di Vercel untuk mengaktifkan panel ini.</p>
        ) : (
          <>
            <label className="field">
              <span className="mono">Kata sandi</span>
              <input type="password" name="sandi" required autoComplete="current-password" />
            </label>
            {galat && <p className="status status--err" style={{ margin: 0 }}>Kata sandi salah.</p>}
            <button className="btn btn--solid">Masuk</button>
          </>
        )}
      </form>
    </main>
  );
}
