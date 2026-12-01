"""Generate the 'Ketika Ingatan Mengering' logo system as SVG (text converted to paths).

Run: python3 scripts/logo/build_logo.py  -> public/assets/logo/*.svg
"""
import math, random, os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FONTS = os.path.join(ROOT, "scripts/assets/fonts")
OUT = os.path.join(ROOT, "public/assets/logo")
os.makedirs(OUT, exist_ok=True)

PAL = dict(paper="#E9E4D8", ink="#1F1D1A", clay="#6B4F33", dust="#8C8270",
           crack="#B8AE98", charcoal="#2E302D", sage="#8E9283")

class Font:
    def __init__(self, path):
        self.f = TTFont(path)
        self.gs = self.f.getGlyphSet()
        self.cmap = self.f.getBestCmap()
        self.upm = self.f["head"].unitsPerEm
        self.hhea = self.f["hhea"]
        os2 = self.f["OS/2"]
        self.cap = getattr(os2, "sCapHeight", 0) or int(self.upm * 0.7)

    def width(self, text, size, track=0.0):
        s = size / self.upm
        w = sum(self.gs[self.cmap[ord(c)]].width for c in text) * s
        return w + track * size * (len(text) - 1)

    def path(self, text, x, y, size, track=0.0):
        """y = baseline. returns (d, width)"""
        s = size / self.upm
        pen = SVGPathPen(self.gs)
        cx = x
        for c in text:
            g = self.gs[self.cmap[ord(c)]]
            tp = TransformPen(pen, (s, 0, 0, -s, cx, y))
            g.draw(tp)
            cx += g.width * s + track * size
        return pen.getCommands(), cx - x - track * size

    def glyph(self, ch, size):
        s = size / self.upm
        g = self.gs[self.cmap[ord(ch)]]
        return g, s

ANTON = Font(os.path.join(FONTS, "Anton.ttf"))
MONO = Font(os.path.join(FONTS, "PlexMono.ttf"))

def svg(w, h, body, defs=""):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h:.0f}" '
            f'width="{w:.0f}" height="{h:.0f}"><defs>{defs}</defs>{body}</svg>')

def _round(m):
    v = float(m.group(0))
    r = f"{v:.1f}".rstrip("0").rstrip(".")
    return "0" if r in ("-0", "") else r

def write(name, content):
    import re
    content = re.sub(r"-?\d+\.\d+", _round, content)
    with open(os.path.join(OUT, name), "w") as f:
        f.write(content)

# ---------- crack network ----------
def crack_lines(x0, y0, w, h, cell, rng, keep=0.8, jitter=0.38):
    """jittered-grid crack network -> list of polyline point lists"""
    nx, ny = int(w / cell) + 2, int(h / cell) + 2
    pts = {}
    for i in range(nx + 1):
        for j in range(ny + 1):
            pts[i, j] = (x0 + (i - 0.5) * cell + rng.uniform(-jitter, jitter) * cell,
                         y0 + (j - 0.5) * cell + rng.uniform(-jitter, jitter) * cell)
    lines = []
    for i in range(nx + 1):
        for j in range(ny + 1):
            for di, dj in ((1, 0), (0, 1)):
                if (i + di, j + dj) in pts and rng.random() < keep:
                    a, b = pts[i, j], pts[i + di, j + dj]
                    m = ((a[0] + b[0]) / 2 + rng.uniform(-.12, .12) * cell,
                         (a[1] + b[1]) / 2 + rng.uniform(-.12, .12) * cell)
                    lines.append([a, m, b])
    return lines

def clip_half(poly, a, b):
    """keep part of poly closer to a than b"""
    mx, my = (a[0]+b[0])/2, (a[1]+b[1])/2
    nx, ny = b[0]-a[0], b[1]-a[1]
    f = lambda p: (p[0]-mx)*nx + (p[1]-my)*ny
    out = []
    for i in range(len(poly)):
        p, q = poly[i], poly[(i+1) % len(poly)]
        fp, fq = f(p), f(q)
        if fp <= 0: out.append(p)
        if (fp < 0) != (fq < 0) and fp != fq:
            t = fp / (fp - fq)
            out.append((p[0]+t*(q[0]-p[0]), p[1]+t*(q[1]-p[1])))
    return out

def voronoi_cracks(x0, y0, w, h, n, rng, grow=0.0):
    """irregular mud-cell outlines. grow>0 makes cells smaller toward the bottom"""
    pts = []
    while len(pts) < n:
        x, y = rng.uniform(x0-w*.05, x0+w*1.05), rng.uniform(y0-h*.05, y0+h*1.05)
        if grow and rng.random() > 0.35 + grow * (y - y0) / h: continue
        if all((x-px)**2+(y-py)**2 > (min(w,h)/math.sqrt(n)*0.45)**2 for px, py in pts):
            pts.append((x, y))
    box = [(x0-w, y0-h), (x0+2*w, y0-h), (x0+2*w, y0+2*h), (x0-w, y0+2*h)]
    lines = []
    for i, a in enumerate(pts):
        poly = box
        for j, b in enumerate(pts):
            if i != j and poly: poly = clip_half(poly, a, b)
        if poly:
            # wobble each edge with a midpoint for an organic crack
            ring = []
            for k in range(len(poly)):
                p, q = poly[k], poly[(k+1) % len(poly)]
                ring.append(p)
                L = math.hypot(q[0]-p[0], q[1]-p[1])
                rs = random.Random(round(p[0]+q[0],1)*7 + round(p[1]+q[1],1)*13)
                ring.append(((p[0]+q[0])/2 + rs.uniform(-.07,.07)*L, (p[1]+q[1])/2 + rs.uniform(-.07,.07)*L))
            lines.append(ring + [ring[0]])
    return lines

def poly_d(lines):
    return " ".join("M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in l) for l in lines)

def tide_path(x0, x1, y, amp, rng, step=14):
    """irregular horizontal line, returns list of points"""
    pts, x = [], x0
    while x <= x1 + step:
        pts.append((x, y + rng.uniform(-amp, amp)))
        x += step * rng.uniform(.6, 1.4)
    return pts

# =========================================================
# 1. PRIMARY TITLE LOGO: flood line across the title
# =========================================================
def title_logo(variant):
    rng = random.Random(26112025)
    top_c, low_c, bg = {
        "ink": (PAL["ink"], PAL["clay"], None),
        "paper": (PAL["paper"], PAL["sage"], None),
    }[variant]
    W = 1200
    pad = 0
    s1 = 100.0
    w1 = ANTON.width("KETIKA INGATAN", s1, 0.01)
    s1 = s1 * W / w1
    s2 = s1 * ANTON.width("KETIKA INGATAN", 1, 0.01) / ANTON.width("MENGERING", 1, 0.01)
    cap1 = ANTON.cap * s1 / ANTON.upm
    cap2 = ANTON.cap * s2 / ANTON.upm
    gap = cap1 * 0.16
    b1 = cap1
    b2 = b1 + gap + cap2
    d1, _ = ANTON.path("KETIKA INGATAN", 0, b1, s1, 0.01)
    d2, _ = ANTON.path("MENGERING", 0, b2, s2, 0.01)
    # subtitle
    sub = "THE DRYING OF MEMORY"
    ss = cap1 * 0.42
    base_w = MONO.width(sub, ss, 0)
    trk = (W - base_w) / (len(sub) - 1) / ss
    sub_y = b2 + cap1 * 0.38 + ss * 0.72
    d3, _ = MONO.path(sub, 0, sub_y, ss, trk)
    H = sub_y + 6
    # flood line: ~45% down MENGERING
    ty = b2 - cap2 * 0.42
    tpts = tide_path(-20, W + 20, ty, cap2 * 0.01, rng, step=30)
    tline = "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in tpts)
    above = tline + f" L{W+40} -10 L-40 -10 Z"
    below = tline + f" L{W+40} {H+10} L-40 {H+10} Z"
    # drips: stains running down below line are the lower color; add a few
    # 'wicking' tongues of lower colour rising above line
    tongues = []
    for _ in range(6):
        x = rng.uniform(20, W - 20)
        hgt = rng.uniform(.03, .08) * cap2
        wd = rng.uniform(10, 22)
        tongues.append(f"M{x-wd:.1f} {ty+4:.1f} Q{x-wd*.4:.1f} {ty-hgt:.1f} {x:.1f} {ty-hgt:.1f} "
                       f"Q{x+wd*.4:.1f} {ty-hgt:.1f} {x+wd:.1f} {ty+4:.1f} Z")
    cracks = voronoi_cracks(0, ty, W, b2 - ty + 4, 70, rng, grow=0.6)
    defs = (f'<clipPath id="ab-{variant}"><path d="{above}"/></clipPath>'
            f'<clipPath id="be-{variant}"><path d="{below} {" ".join(tongues)}"/></clipPath>'
            f'<mask id="ck-{variant}" maskUnits="userSpaceOnUse" x="-50" y="-50" width="{W+100}" height="{H+100}">'
            f'<rect x="-50" y="-50" width="{W+100}" height="{H+100}" fill="#fff"/>'
            f'<path d="{poly_d(cracks)}" stroke="#000" stroke-width="{cap2*0.014:.1f}" fill="none" stroke-linecap="round" stroke-linejoin="round"/></mask>')
    body = (f'<path d="{d1}" fill="{top_c}"/>'
            f'<g clip-path="url(#ab-{variant})"><path d="{d2}" fill="{top_c}"/></g>'
            f'<g clip-path="url(#be-{variant})" mask="url(#ck-{variant})"><path d="{d2}" fill="{low_c}"/></g>'
            f'<path d="{d3}" fill="{low_c}"/>')
    return svg(W, H, body, defs), (W, H)

# =========================================================
# 2. SYMBOL: drop drying into cracked earth
# =========================================================
DROP = "M50 4 C50 4 16 46 16 66 A34 34 0 0 0 84 66 C84 46 50 4 50 4 Z"

def drop_symbol(variant, size=100, with_bg=False):
    rng = random.Random(7)
    fg, gap_c, bg = {
        "ink": (PAL["ink"], None, None),
        "clay": (PAL["clay"], None, None),
        "paper": (PAL["paper"], None, None),
    }[variant]
    # dry front: curved line across the drop, cells below
    front = "M0 60 C25 52 40 64 60 56 C75 50 88 58 100 52 L100 110 L0 110 Z"
    cells = voronoi_cracks(14, 50, 72, 54, 17, rng, grow=0.5)
    uid = f"{variant}{'b' if with_bg else ''}"
    defs = (f'<clipPath id="dp-{uid}"><path d="{DROP}"/></clipPath>'
            f'<mask id="dm-{uid}" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">'
            f'<rect width="100" height="100" fill="#fff"/>'
            f'<path d="{poly_d(cells)}" stroke="#000" stroke-width="2.1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
            # separation between wet top and cracked bottom
            f'<path d="M0 58.5 C25 50.5 40 62.5 60 54.5 C75 48.5 88 56.5 100 50.5" stroke="#000" stroke-width="2.6" fill="none"/>'
            f'</mask>')
    body = f'<g clip-path="url(#dp-{uid})" mask="url(#dm-{uid})"><path d="{DROP}" fill="{fg}"/></g>'
    return body, defs

def symbol_file(variant, bg=None, rounded=False):
    body, defs = drop_symbol(variant)
    pre = ""
    if bg:
        r = 22 if rounded else 0
        pre = f'<rect width="100" height="100" rx="{r}" fill="{bg}"/>'
        body = f'<g transform="translate(18 15) scale(.64)">{body}</g>'
    return svg(100, 100, pre + body, defs)

# =========================================================
# 3. HORIZONTAL LOCKUP (nav / header)
# =========================================================
def lockup(variant):
    fg, acc = {"ink": (PAL["ink"], PAL["clay"]), "paper": (PAL["paper"], PAL["sage"])}[variant]
    sym_v = "ink" if variant == "ink" else "paper"
    body_sym, defs = drop_symbol(sym_v)
    h = 120
    sym = f'<g transform="translate(-6 4) scale(1.12)">{body_sym}</g>'
    x = 118
    s = 54
    cap = ANTON.cap * s / ANTON.upm
    d1, w1 = ANTON.path("KETIKA INGATAN", x, 14 + cap, s, 0.012)
    s2 = s * w1 / ANTON.width("MENGERING", 1, 0.012) / 1
    s2 = s2 / 1  # width-matched
    cap2 = ANTON.cap * s2 / ANTON.upm
    # keep second line same width
    s2 = s * ANTON.width("KETIKA INGATAN", 1, .012) / ANTON.width("MENGERING", 1, .012)
    cap2 = ANTON.cap * s2 / ANTON.upm
    d2, _ = ANTON.path("MENGERING", x, 14 + cap + 8 + cap2, s2, 0.012)
    total_h = 14 + cap + 8 + cap2 + 14
    # mono tagline right of a rule
    tx = x + w1 + 34
    t1, tw1 = MONO.path("THE DRYING OF MEMORY", tx + 22, total_h / 2 - 8, 17, .18)
    t2, tw2 = MONO.path("FILM DOKUMENTER · ACEH", tx + 22, total_h / 2 + 22, 17, .18)
    rule = f'<rect x="{tx}" y="{total_h/2-30}" width="2.5" height="60" fill="{acc}"/>'
    W = tx + 22 + max(tw1, tw2) + 4
    body = (sym + f'<path d="{d1}" fill="{fg}"/><path d="{d2}" fill="{acc}"/>' + rule +
            f'<path d="{t1}" fill="{fg}"/><path d="{t2}" fill="{acc}"/>')
    scale_h = total_h
    return svg(W, max(scale_h, 120), body, defs)

def lockup_compact(variant):
    """symbol + single-line title, for small nav"""
    fg, acc = {"ink": (PAL["ink"], PAL["clay"]), "paper": (PAL["paper"], PAL["sage"])}[variant]
    body_sym, defs = drop_symbol("ink" if variant == "ink" else "paper")
    sym = f'<g transform="translate(0 0) scale(.6)">{body_sym}</g>'
    s = 40
    cap = ANTON.cap * s / ANTON.upm
    base = 30 + cap / 2
    d1, w1 = ANTON.path("KETIKA INGATAN ", 70, base, s, .02)
    d2, w2 = ANTON.path("MENGERING", 70 + w1, base, s, .02)
    return svg(70 + w1 + w2 + 4, 60, sym + f'<path d="{d1}" fill="{fg}"/><path d="{d2}" fill="{acc}"/>', defs)

# =========================================================
# 4. STAMP / SEAL: 'arsip warga untuk merawat ingatan'
# =========================================================
def stamp(variant):
    fg, acc = {"ink": (PAL["ink"], PAL["clay"]), "paper": (PAL["paper"], PAL["sage"])}[variant]
    R = 200
    cx = cy = R
    text = "ARSIP WARGA UNTUK MERAWAT INGATAN · 26.11.2025 · ACEH-SUMATRA · "
    size = 19
    r_text = R - 40
    circ = 2 * math.pi * r_text
    tw = MONO.width(text, size, 0)
    track = (circ - tw) / len(text)
    parts = []
    ang = -math.pi / 2
    for ch in text:
        g, s = MONO.glyph(ch, size)
        adv = g.width * s + track
        a_mid = ang + (adv / 2) / r_text
        if ch != " ":
            pen = SVGPathPen(MONO.gs)
            g.draw(TransformPen(pen, (s, 0, 0, -s, -g.width * s / 2, 0)))
            x = cx + r_text * math.cos(a_mid)
            y = cy + r_text * math.sin(a_mid)
            rot = math.degrees(a_mid) + 90
            parts.append(f'<path transform="translate({x:.2f} {y:.2f}) rotate({rot:.2f}) translate(0 {size*0.36:.1f})" d="{pen.getCommands()}"/>')
        ang += adv / r_text
    rings = (f'<circle cx="{cx}" cy="{cy}" r="{R-6}" fill="none" stroke="{fg}" stroke-width="5"/>'
             f'<circle cx="{cx}" cy="{cy}" r="{R-70}" fill="none" stroke="{fg}" stroke-width="2"/>')
    body_sym, defs = drop_symbol("ink" if variant == "ink" else "paper")
    sym = f'<g transform="translate({cx-60} {cy-92}) scale(1.2)">{body_sym}</g>'
    # small KIM under symbol
    d, w = ANTON.path("ARSIP WARGA", 0, 0, 30, .06)
    lbl = f'<path transform="translate({cx - w/2:.1f} {cy+82})" d="{d}" fill="{acc}"/>'
    body = rings + f'<g fill="{fg}">{"".join(parts)}</g>' + sym + lbl
    return svg(2 * R, 2 * R, body, defs)

if __name__ == "__main__":
    for v in ("ink", "paper"):
        s, _ = title_logo(v); write(f"logo-judul-{v}.svg", s)
        write(f"logo-horizontal-{v}.svg", lockup(v))
        write(f"logo-nav-{v}.svg", lockup_compact(v))
        write(f"stempel-arsip-warga-{v}.svg", stamp(v))
    for v in ("ink", "clay", "paper"):
        write(f"simbol-{v}.svg", symbol_file(v))
    write("simbol-app-icon.svg", symbol_file("paper", bg=PAL["charcoal"], rounded=True))
    print("ok", sorted(os.listdir(OUT)))
