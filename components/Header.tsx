const TAUTAN = [
  ["#teaser", "Teaser"],
  ["#tentang", "Tentang"],
  ["#tim", "Tim"],
  ["#tonton", "Tonton"],
  ["#kontak", "Kontak"],
] as const;

/** Navigasi melayang: simbol di kiri atas, daftar tautan bertumpuk di kanan atas.
 *  mix-blend-mode membuatnya tetap terbaca di atas kertas terang maupun video gelap. */
export function Header() {
  return (
    <header className="header">
      <a href="#top" className="header__logo" aria-label="Ketika Ingatan Mengering, ke atas">
        <img src="/assets/brand/mark-paper.svg" alt="" width={40} height={40} />
      </a>
      <nav className="nav mono" aria-label="Navigasi utama">
        {TAUTAN.map(([href, label]) => (
          <a key={href} href={href}>{label}</a>
        ))}
      </nav>
    </header>
  );
}
