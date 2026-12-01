# Aset visual — The Drying Memories

Tekstur raster di `textures/` (tanah retak terang/gelap/liat, kertas lembap, air keruh, dinding garis banjir) dibuat dengan Blueprint Studio Asset Generator (GPT Image 2.5, 2K) lalu dipotong ke 2400×1500 dan versi `-sm` 1200×750. Isinya hanya tekstur bahan, tanpa orang atau adegan banjir: footage asli tetap dipakai untuk hero, tim, dan galeri. Sumber dan ID aset ada di `textures/SOURCES.md`.

Sisanya (pola, ikon, logo, grain, overlay retakan) dibuat secara prosedural dengan kode dari palet mockup yang disetujui. `generate_textures.py` masih bisa membuat versi prosedural tekstur sebagai cadangan, tapi menimpanya.
Buat ulang dengan:

```bash
pip install numpy pillow scipy
python3 scripts/assets/generate_textures.py   # tekstur raster
python3 scripts/assets/generate_svg.py        # pola, ikon, logo
node scripts/assets/render_with_browser.js    # OG image + favicon PNG (butuh Playwright)
```

| Folder | Isi | Pemakaian |
|---|---|---|
| `textures/` | `cracked-earth-{light,dark,clay}`, `damp-paper`, `murky-water`, `flood-line-wall` (2400×1500 + versi `-sm` 1200×750), `cracks-overlay.webp` (retakan saja, transparan), `grain.png` (tile 256px) | latar hero, blok pernyataan gelap, kartu, overlay film grain |
| `patterns/` | `cracks-on-light`, `cracks-on-dark`, `cracks-fine-*`, `cracks-transparent` (SVG tileable, 5–10 KB) | `background: url(/assets/patterns/cracks-on-light.svg) 0 0/300px` |
| `icons/` | 29 ikon garis 24px, `stroke="currentColor"`, plus `sprite.svg` | `<svg><use href="/assets/icons/sprite.svg#play"/></svg>` |
| `brand/` | tanda tetes air retak (`mark-ink/paper/clay.svg`), `favicon.svg`, PNG 32/180/192/512 | favicon, header, footer |
| `og/` | `og-dark.png`, `og-light.png` (1200×630) | metadata `openGraph.images` di Next.js |

Palet: `#E9E4D8` kertas, `#1F1D1A` tinta, `#6B4F33` tanah liat, `#8C8270` debu, `#B8AE98` retak, `#2E302D` arang, `#8E9283` sage.

Foto/footage asli (hero, tim, galeri) dan mockup merchandise belum termasuk.
