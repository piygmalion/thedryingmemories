import type { Metadata } from "next";
import { wajibAdmin } from "@/lib/auth";
import { keluar } from "../actions";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

const MENU = [
  ["/admin", "Ringkasan"],
  ["/admin/jadwal", "Jadwal pemutaran"],
  ["/admin/kampanye", "Strategi kampanye"],
  ["/admin/konten", "Rencana konten"],
  ["/admin/posting", "Agen posting"],
  ["/admin/laporan", "Laporan kondisi (peta)"],
  ["/admin/kiriman", "Video warga"],
  ["/admin/tulisan", "Tulisan warga"],
  ["/admin/press-kit", "Press kit"],
] as const;

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await wajibAdmin();
  return (
    <div className="adm">
      <aside className="adm__side">
        <a href="/" aria-label="Lihat situs"><img src="/assets/logo/logo-nav-paper.svg" alt="Ketika Ingatan Mengering" style={{ height: 24, width: "auto" }} /></a>
        <nav className="mono">
          {MENU.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
        </nav>
        <form action={keluar} style={{ marginTop: "auto" }}>
          <button className="btn btn--sm" style={{ color: "var(--paper)" }}>Keluar</button>
        </form>
      </aside>
      <main className="adm__main">{children}</main>
    </div>
  );
}
