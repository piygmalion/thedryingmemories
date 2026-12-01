"""Generate procedural textures for The Drying Memories website.

Run:  python3 scripts/assets/generate_textures.py
Needs: numpy, pillow, scipy. Output goes to public/assets/textures/.
All randomness is seeded, so the output is reproducible.
"""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.spatial import cKDTree

OUT = Path(__file__).resolve().parents[2] / "public" / "assets" / "textures"
OUT.mkdir(parents=True, exist_ok=True)

# Palette from the approved mockup
PAPER = (233, 228, 216)   # #E9E4D8
INK = (31, 29, 26)        # #1F1D1A
CLAY = (107, 79, 51)      # #6B4F33
DUST = (140, 130, 112)    # #8C8270
CRACK_LIGHT = (184, 174, 152)  # #B8AE98
CHARCOAL = (46, 48, 45)   # #2E302D
SLATE = (58, 59, 54)      # #3A3B36
SAGE = (142, 146, 131)    # #8E9283


def fbm(h, w, rng, octaves=6, base=4, persistence=0.5):
    """Fractal value noise in [0,1], built by upsampling random grids."""
    out = np.zeros((h, w), np.float32)
    amp, total = 1.0, 0.0
    for o in range(octaves):
        cells = base * 2 ** o
        gh, gw = max(2, int(cells * h / max(h, w)) + 2), cells + 2
        grid = rng.random((gh, gw)).astype(np.float32)
        img = Image.fromarray(grid, mode="F").resize((w, h), Image.BICUBIC)
        out += amp * np.asarray(img)
        total += amp
        amp *= persistence
    out /= total
    out -= out.min()
    out /= out.max() + 1e-9
    return out


def voronoi_cracks(h, w, rng, cell, warp, warp_amt, width_noise, base_width):
    """Return (crack mask 0..1, distance-to-edge field) for a jittered Voronoi."""
    ny, nx = int(h / cell) + 3, int(w / cell) + 3
    gy, gx = np.mgrid[0:ny, 0:nx].astype(np.float32)
    pts = np.stack([(gx - 1 + rng.random((ny, nx))) * cell,
                    (gy - 1 + rng.random((ny, nx))) * cell], -1).reshape(-1, 2)
    tree = cKDTree(pts)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    xw = xx + (warp[0] - 0.5) * warp_amt
    yw = yy + (warp[1] - 0.5) * warp_amt
    d, _ = tree.query(np.stack([xw.ravel(), yw.ravel()], -1), k=2, workers=-1)
    edge = ((d[:, 1] - d[:, 0]) * 0.5).reshape(h, w).astype(np.float32)
    width = base_width * (0.45 + 0.8 * width_noise)
    mask = np.clip(1.0 - edge / width, 0, 1) ** 1.4
    return mask, edge


def cracked_earth(w, h, seed, ground, crack, highlight, name, small_strength=0.7):
    rng = np.random.default_rng(seed)
    warp = (fbm(h, w, rng, 5, 6), fbm(h, w, rng, 5, 6))
    wn = fbm(h, w, rng, 4, 5)
    big, edge_big = voronoi_cracks(h, w, rng, 260, warp, 70, wn, 7.0)
    warp2 = (fbm(h, w, rng, 5, 12), fbm(h, w, rng, 5, 12))
    small, _ = voronoi_cracks(h, w, rng, 95, warp2, 30, fbm(h, w, rng, 4, 9), 2.6)
    # small cracks appear only in some areas, like real drying mud
    presence = np.clip((fbm(h, w, rng, 3, 3) - 0.35) * 2.5, 0, 1)
    small *= presence * small_strength
    cracks = np.clip(big + small, 0, 1)

    # plates curl up at their edges: slight light rim near cracks, darker centres
    rim = np.clip(1 - np.abs(edge_big - 14) / 12, 0, 1) * 0.25
    tone = fbm(h, w, rng, 7, 3, 0.55)
    grain = rng.random((h, w)).astype(np.float32)

    g = np.array(ground, np.float32)
    c = np.array(crack, np.float32)
    hi = np.array(highlight, np.float32)
    pores = fbm(h, w, rng, 3, 160, 0.6)
    img = g[None, None] * (0.88 + 0.2 * tone[..., None] + 0.05 * (pores[..., None] - 0.5)
                           + 0.05 * (grain[..., None] - 0.5))
    img = img + (hi - g)[None, None] * rim[..., None]
    img = img * (1 - cracks[..., None]) + c[None, None] * cracks[..., None]
    img = np.clip(img, 0, 255).astype(np.uint8)
    im = Image.fromarray(img, "RGB")
    im.save(OUT / f"{name}.webp", quality=82, method=6)
    im.resize((w // 2, h // 2), Image.LANCZOS).save(OUT / f"{name}-sm.webp", quality=80, method=6)
    # crack-only alpha layer: lets the site tint cracks over any colour
    alpha = Image.fromarray((cracks * 255).astype(np.uint8), "L")
    layer = Image.new("RGBA", (w, h), crack + (0,))
    layer.putalpha(alpha)
    return layer


def damp_paper(w, h, seed):
    rng = np.random.default_rng(seed)
    fibres = Image.fromarray(rng.random((h // 2, w * 2)).astype(np.float32), "F")
    fibres = np.asarray(fibres.resize((w, h), Image.BILINEAR))  # stretched = fibre streaks
    tone = fbm(h, w, rng, 6, 3)
    img = np.array(PAPER, np.float32)[None, None] * (0.93 + 0.08 * tone[..., None]
                                                       + 0.04 * (fibres[..., None] - 0.5))
    # water stains: thresholded low-frequency noise with darker tide lines
    stain_field = fbm(h, w, rng, 7, 2, 0.58)
    for lvl, strength in ((0.62, 1.0), (0.7, 0.8), (0.78, 0.6)):
        inside = np.clip((stain_field - lvl) * 30, 0, 1)
        tide = np.clip(1 - np.abs(stain_field - lvl) / 0.006, 0, 1)
        stain = np.array(DUST, np.float32) - np.array(PAPER, np.float32)
        img += stain[None, None] * (inside[..., None] * 0.07 + tide[..., None] * 0.3) * strength
    # faint mildew speckles
    speck = (rng.random((h, w)) > 0.9985).astype(np.float32)
    speck = np.asarray(Image.fromarray(speck * 255).resize((w, h)).convert("L"), np.float32) / 255
    img += (np.array(CLAY, np.float32) - img) * speck[..., None] * 0.4
    im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), "RGB")
    im.save(OUT / "damp-paper.webp", quality=82, method=6)
    im.resize((w // 2, h // 2), Image.LANCZOS).save(OUT / "damp-paper-sm.webp", quality=80, method=6)


def murky_water(w, h, seed):
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    n1, n2 = fbm(h, w, rng, 5, 4), fbm(h, w, rng, 5, 4)
    # domain-warped interference gives soft ripple bands
    u = xx / w * 9 + n1 * 6
    v = yy / h * 5 + n2 * 6
    ripple = (np.sin(u * 2.1 + np.sin(v * 1.7)) * np.cos(v * 2.3 + np.sin(u * 1.3)) + 1) / 2
    ripple = ripple ** 3
    depth = fbm(h, w, rng, 6, 2)
    base = np.array(SLATE, np.float32)
    deep = np.array(CHARCOAL, np.float32) * 0.8
    sheen = np.array(SAGE, np.float32)
    img = deep[None, None] + (base - deep)[None, None] * depth[..., None]
    img = img + (sheen - img) * (ripple[..., None] * 0.28)
    silt = fbm(h, w, rng, 7, 8, 0.6)
    img = img + (np.array(CLAY, np.float32) - img) * (np.clip(silt - 0.55, 0, 1)[..., None] * 0.5)
    img += (rng.random((h, w, 1)).astype(np.float32) - 0.5) * 6
    im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), "RGB")
    im.save(OUT / "murky-water.webp", quality=80, method=6)
    im.resize((w // 2, h // 2), Image.LANCZOS).save(OUT / "murky-water-sm.webp", quality=78, method=6)


def film_grain(size, seed):
    """Tileable monochrome grain with alpha, for a subtle overlay on any section."""
    rng = np.random.default_rng(seed)
    n = rng.normal(0, 1, (size, size)).astype(np.float32)
    a = np.clip(np.abs(n) * 22, 0, 60).astype(np.uint8)
    lum = np.where(n > 0, 255, 0).astype(np.uint8)
    rgba = np.stack([lum, lum, lum, a], -1)
    Image.fromarray(rgba, "RGBA").save(OUT / "grain.png", optimize=True)


if __name__ == "__main__":
    W, H = 2400, 1500
    layer = cracked_earth(W, H, 11, PAPER, CRACK_LIGHT, (246, 243, 236), "cracked-earth-light")
    layer.save(OUT / "cracks-overlay.webp", quality=80, method=6)
    cracked_earth(W, H, 12, CHARCOAL, (24, 25, 23), SLATE, "cracked-earth-dark")
    cracked_earth(W, H, 13, (156, 128, 96), (62, 44, 28), (186, 160, 126), "cracked-earth-clay", 0.9)
    damp_paper(W, H, 21)
    murky_water(W, H, 31)
    film_grain(256, 41)
    for p in sorted(OUT.iterdir()):
        print(f"{p.name:32s} {p.stat().st_size / 1024:8.0f} KB")
