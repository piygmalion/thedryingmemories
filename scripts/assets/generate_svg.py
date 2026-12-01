"""Generate vector assets: tileable crack patterns, icons, logo mark, favicon.

Run:  python3 scripts/assets/generate_svg.py
Output goes to public/assets/{patterns,icons,brand}/ and app-ready favicons.
"""
from pathlib import Path

import numpy as np
from scipy.spatial import Voronoi

ROOT = Path(__file__).resolve().parents[2]
PUB = ROOT / "public" / "assets"
for d in ("patterns", "icons", "brand"):
    (PUB / d).mkdir(parents=True, exist_ok=True)

INK, PAPER, CRACK, CHARCOAL, SAGE_D, CLAY = (
    "#1F1D1A", "#E9E4D8", "#B8AE98", "#2E302D", "#4C4E47", "#6B4F33")


# ---------- tileable crack pattern ----------

def jagged(p, q, rng, depth=3, rough=0.18):
    """Midpoint displacement so straight Voronoi edges look like cracks."""
    pts = [np.array(p), np.array(q)]
    for _ in range(depth):
        nxt = [pts[0]]
        for a, b in zip(pts, pts[1:]):
            d = b - a
            n = np.array([-d[1], d[0]])
            m = (a + b) / 2 + n * rng.uniform(-rough, rough)
            nxt += [m, b]
        pts = nxt
    return pts


def crack_tile(size, n_cells, seed):
    rng = np.random.default_rng(seed)
    base = rng.random((n_cells, 2)) * size
    offs = [(dx, dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1)]
    allp = np.vstack([base + np.array(o) * size for o in offs])
    vor = Voronoi(allp)
    lines = []
    for (i, j), rv in zip(vor.ridge_points, vor.ridge_vertices):
        if -1 in rv or i >= len(base) * 9:
            continue
        a, b = vor.vertices[rv[0]], vor.vertices[rv[1]]
        mid = (a + b) / 2
        if not (0 <= mid[0] < size and 0 <= mid[1] < size):
            continue
        if i // len(base) != 4 and j // len(base) != 4:
            continue
        pts = jagged(a, b, rng)
        w = rng.uniform(0.8, 2.2)
        arr = np.array(pts)
        for dx, dy in offs:  # copies so the tile wraps seamlessly
            s = np.array([dx, dy]) * size
            lo, hi = arr.min(0) + s, arr.max(0) + s
            if (hi < -3).any() or (lo > size + 3).any():
                continue
            d = " ".join(f"{x + s[0]:.0f},{y + s[1]:.0f}" for x, y in pts)
            lines.append((d, w))
    return lines


def write_pattern(name, size, n, seed, stroke, bg=None, opacity=1.0):
    lines = crack_tile(size, n, seed)
    body = "".join(
        f'<polyline points="{d}" stroke-width="{w:.2f}"/>' for d, w in lines)
    rect = f'<rect width="{size}" height="{size}" fill="{bg}"/>' if bg else ""
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" '
           f'viewBox="0 0 {size} {size}">{rect}'
           f'<g fill="none" stroke="{stroke}" stroke-opacity="{opacity}" '
           f'stroke-linecap="round" stroke-linejoin="round">{body}</g></svg>')
    (PUB / "patterns" / f"{name}.svg").write_text(svg)


write_pattern("cracks-on-light", 600, 14, 3, CRACK)
write_pattern("cracks-on-dark", 600, 14, 3, SAGE_D)
write_pattern("cracks-fine-on-light", 400, 26, 5, CRACK, opacity=0.7)
write_pattern("cracks-fine-on-dark", 400, 26, 5, SAGE_D, opacity=0.8)
write_pattern("cracks-transparent", 600, 14, 3, "#000000", opacity=0.16)

# ---------- icons (24px grid, 1.5 stroke, currentColor) ----------

ICONS = {
    "play": '<path d="M7 4 L20 12 L7 20 Z"/>',
    "pause": '<path d="M8 5 V19 M16 5 V19"/>',
    "arrow-right": '<path d="M4 12 H20 M14 6 L20 12 L14 18"/>',
    "arrow-left": '<path d="M20 12 H4 M10 6 L4 12 L10 18"/>',
    "arrow-up-right": '<path d="M7 17 L17 7 M9 7 H17 V15"/>',
    "arrow-down": '<path d="M12 4 V20 M6 14 L12 20 L18 14"/>',
    "close": '<path d="M5 5 L19 19 M19 5 L5 19"/>',
    "menu": '<path d="M3 8 H21 M3 16 H21"/>',
    "plus": '<path d="M12 4 V20 M4 12 H20"/>',
    "calendar": '<path d="M4 6 H20 V20 H4 Z M4 10 H20 M8 3 V7 M16 3 V7"/>',
    "location": '<path d="M12 21 C12 21 5 14.5 5 9.5 A7 7 0 0 1 19 9.5 C19 14.5 12 21 12 21 Z"/>'
                '<circle cx="12" cy="9.5" r="2.5"/>',
    "ticket": '<path d="M3 7 H21 V10 A2 2 0 0 0 21 14 V17 H3 V14 A2 2 0 0 0 3 10 Z M14 7 V17" '
              'stroke-dasharray="0"/>',
    "mail": '<path d="M3 6 H21 V18 H3 Z M3 6 L12 13 L21 6"/>',
    "download": '<path d="M12 4 V15 M7 10 L12 15 L17 10 M4 19 H20"/>',
    "share": '<path d="M12 3 V15 M7 8 L12 3 L17 8 M5 12 V20 H19 V12"/>',
    "volume": '<path d="M4 9 H8 L13 5 V19 L8 15 H4 Z M16.5 9 A4 4 0 0 1 16.5 15 M19 6.5 A7.5 7.5 0 0 1 19 17.5"/>',
    "mute": '<path d="M4 9 H8 L13 5 V19 L8 15 H4 Z M16 9.5 L21 14.5 M21 9.5 L16 14.5"/>',
    "film": '<path d="M4 4 H20 V20 H4 Z M8 4 V20 M16 4 V20 M4 8 H8 M4 12 H8 M4 16 H8 '
            'M16 8 H20 M16 12 H20 M16 16 H20"/>',
    "quote": '<path d="M5 17 C5 12 6 9 10 7 M14 17 C14 12 15 9 19 7"/>'
             '<circle cx="7" cy="16" r="2"/><circle cx="16" cy="16" r="2"/>',
    "instagram": '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/>'
                 '<circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="0.6" fill="currentColor"/>',
    "youtube": '<rect x="2.5" y="5.5" width="19" height="13" rx="3.5"/><path d="M10 9 L15 12 L10 15 Z"/>',
    "external": '<path d="M14 4 H20 V10 M20 4 L11 13 M18 14 V20 H4 V6 H10"/>',
    # theme icons
    "water-drop": '<path d="M12 3 C12 3 5.5 10.5 5.5 14.5 A6.5 6.5 0 0 0 18.5 14.5 C18.5 10.5 12 3 12 3 Z"/>',
    "drop-cracked": '<path d="M12 3 C12 3 5.5 10.5 5.5 14.5 A6.5 6.5 0 0 0 18.5 14.5 C18.5 10.5 12 3 12 3 Z"/>'
                    '<path d="M12 9 L10.5 12.5 L13 14.5 L11 18.5"/>',
    "cracked-earth": '<path d="M3 3 H21 V21 H3 Z M3 9 L8 10 L11 6 L11 3 M8 10 L9 15 L3 16 '
                     'M11 6 L16 8 L21 7 M16 8 L15 13 L21 14 M9 15 L15 13 M15 13 L14 21 M9 15 L8 21"/>',
    "wave": '<path d="M2 9 C5 6 7 12 10 9 C13 6 15 12 18 9 C19.5 7.5 20.5 7.5 22 9 '
            'M2 15 C5 12 7 18 10 15 C13 12 15 18 18 15 C19.5 13.5 20.5 13.5 22 15"/>',
    "house-flood": '<path d="M5 13 V7 L12 3 L19 7 V13 M10 13 V9 H14 V13"/>'
                   '<path d="M2 16 C4 14 6 18 8 16 C10 14 12 18 14 16 C16 14 18 18 20 16 L22 15 '
                   'M2 20 C4 18 6 22 8 20 C10 18 12 22 14 20 C16 18 18 22 20 20 L22 19"/>',
    "hand-raised": '<path d="M8 13 V5.5 A1.5 1.5 0 0 1 11 5.5 V11 M11 10 V4 A1.5 1.5 0 0 1 14 4 V11 '
                   'M14 10 V5 A1.5 1.5 0 0 1 17 5 V14 C17 18 14.5 21 11 21 C8 21 6.5 19 5 16 '
                   'L3.8 13.5 A1.4 1.4 0 0 1 6.2 12 L8 14"/>',
    "megaphone": '<path d="M3 10 V14 H6 L15 19 V5 L6 10 Z M6 14 L8 20 H10.5 L9 14.5 M18 9 A4 4 0 0 1 18 15"/>',
}

for name, inner in ICONS.items():
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" '
           'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" '
           f'stroke-linejoin="round" aria-hidden="true">{inner}</svg>')
    (PUB / "icons" / f"{name}.svg").write_text(svg)

# sprite for <use href="/assets/icons/sprite.svg#play"/>
symbols = "".join(
    f'<symbol id="{n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" '
    f'stroke-linecap="round" stroke-linejoin="round">{i}</symbol>' for n, i in ICONS.items())
(PUB / "icons" / "sprite.svg").write_text(
    f'<svg xmlns="http://www.w3.org/2000/svg" style="display:none">{symbols}</svg>')

# ---------- brand mark: a water drop split by a crack ----------
# The drop reads as water/flood; the crack through it is the memory drying out.
DROP = "M32 4 C32 4 12 27 12 39 A20 20 0 0 0 52 39 C52 27 32 4 32 4 Z"
CRACK_PATH = "M33 6 L29 19 L35 27 L28 37 L34 46 L31 59"


def mark(fill, crack_col, bg=None, size=64, pad=0):
    rect = (f'<rect width="64" height="64" rx="{pad}" fill="{bg}"/>' if bg else "")
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 64 64">'
            f'{rect}<path d="{DROP}" fill="{fill}"/>'
            f'<path d="{CRACK_PATH}" fill="none" stroke="{crack_col}" stroke-width="3" '
            'stroke-linecap="round" stroke-linejoin="round"/></svg>')


(PUB / "brand" / "mark-ink.svg").write_text(mark(INK, PAPER))
(PUB / "brand" / "mark-paper.svg").write_text(mark(PAPER, CHARCOAL))
(PUB / "brand" / "mark-clay.svg").write_text(mark(CLAY, PAPER))
(PUB / "brand" / "favicon.svg").write_text(mark(PAPER, CHARCOAL, bg=CHARCOAL, pad=14))

for p in sorted(PUB.rglob("*.svg")):
    print(f"{str(p.relative_to(PUB)):40s} {p.stat().st_size / 1024:6.1f} KB")
