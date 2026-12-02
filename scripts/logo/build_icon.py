"""Ikon (app icon / favicon / press kit) concepts for 'Ketika Ingatan Mengering'.

Each concept = a silhouette whose top stays whole, cut by a flood line,
with the part below the line dried into cracked mud plates.
Shapes are plain filled paths (no masks), so they survive favicons, Canva and print.

Run: python3 scripts/logo/build_icon.py [outdir]
Needs: pip install shapely fonttools
"""
import math, os, random, sys
from shapely.geometry import Polygon, Point, MultiPoint, box, LineString
from shapely.ops import voronoi_diagram, unary_union
from shapely import affinity
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import RecordingPen

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FONTS = os.path.join(ROOT, "scripts/assets/fonts")
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "public/assets/ikon")
os.makedirs(OUT, exist_ok=True)

PAL = dict(paper="#E9E4D8", ink="#1F1D1A", clay="#6B4F33", charcoal="#2E302D", sage="#8E9283")
S = 512  # viewBox

# ---------- geometry helpers ----------
def drop():
    """same silhouette as simbol-*.svg (M50 4 C50 4 16 46 16 66 A34 34 0 0 0 84 66 C84 46 50 4 50 4), scaled to 512"""
    def cub(p0, c1, c2, e, n=40):
        return [((1-t)**3*p0[0]+3*(1-t)**2*t*c1[0]+3*(1-t)*t*t*c2[0]+t**3*e[0],
                 (1-t)**3*p0[1]+3*(1-t)**2*t*c1[1]+3*(1-t)*t*t*c2[1]+t**3*e[1]) for t in [i/n for i in range(n+1)]]
    pts = cub((50, 4), (50, 4), (16, 46), (16, 66))
    pts += [(50 - 34*math.cos(a), 66 + 34*math.sin(a)) for a in [i*math.pi/60 for i in range(1, 60)]]
    pts += cub((84, 66), (84, 46), (50, 4), (50, 4))
    k = 5.12 * 0.92
    return Polygon([(256 + (x-50)*k, 256 + (y-52)*k) for x, y in pts]).buffer(0)

def circle(cx=256, cy=256, r=218):
    return Point(cx, cy).buffer(r, quad_segs=64)

def house():
    return Polygon([(256, 40), (470, 214), (430, 214), (430, 470), (82, 470), (82, 214), (42, 214)])

def glyph(ch, size=430, font="Anton.ttf"):
    f = TTFont(os.path.join(FONTS, font)); gs = f.getGlyphSet(); g = gs[f.getBestCmap()[ord(ch)]]
    pen = RecordingPen(); g.draw(pen)
    rings, cur = [], []
    def q(p0, p1, p2, n=10):
        return [((1-t)**2*p0[0]+2*(1-t)*t*p1[0]+t*t*p2[0], (1-t)**2*p0[1]+2*(1-t)*t*p1[1]+t*t*p2[1]) for t in [i/n for i in range(1, n+1)]]
    for op, args in pen.value:
        if op == "moveTo": cur = [args[0]]
        elif op == "lineTo": cur.append(args[0])
        elif op == "qCurveTo":
            pts = list(args); p0 = cur[-1]
            for i in range(len(pts) - 1):
                c = pts[i]; e = pts[i+1] if i == len(pts) - 2 else ((pts[i][0]+pts[i+1][0])/2, (pts[i][1]+pts[i+1][1])/2)
                cur += q(p0, c, e); p0 = e
        elif op == "curveTo":
            p0 = cur[-1]; c1, c2, e = args
            for t in [i/12 for i in range(1, 13)]:
                cur.append(((1-t)**3*p0[0]+3*(1-t)**2*t*c1[0]+3*(1-t)*t*t*c2[0]+t**3*e[0],
                            (1-t)**3*p0[1]+3*(1-t)**2*t*c1[1]+3*(1-t)*t*t*c2[1]+t**3*e[1]))
        elif op in ("closePath", "endPath"):
            if len(cur) > 2: rings.append(Polygon(cur).buffer(0))
            cur = []
    shp = rings[0]
    for r in rings[1:]: shp = shp.symmetric_difference(r)
    shp = affinity.scale(shp, 1, -1, origin=(0, 0))
    minx, miny, maxx, maxy = shp.bounds
    k = size / (maxy - miny)
    shp = affinity.scale(shp, k, k, origin=(0, 0))
    minx, miny, maxx, maxy = shp.bounds
    return affinity.translate(shp, 256 - (minx+maxx)/2, 256 - (miny+maxy)/2)

def wave_cut(y, amp=0.0, seed=1):
    """polygon of everything below a (slightly irregular) flood line"""
    rng = random.Random(seed); pts = []
    for i in range(0, 13):
        x = -20 + i * (S + 40) / 12
        pts.append((x, y + rng.uniform(-amp, amp)))
    return Polygon(pts + [(S + 20, S + 40), (-20, S + 40)])

def cracked(shape, line_y, cells=9, gap=14, seed=7, amp=4, round_r=3, line_gap=None):
    """returns geometry: whole top + cracked plates below the flood line"""
    line_gap = gap if line_gap is None else line_gap
    below = wave_cut(line_y, amp, seed)
    top = shape.difference(below.buffer(line_gap / 2, join_style=2))
    low = shape.intersection(below).buffer(0)
    rng = random.Random(seed)
    minx, miny, maxx, maxy = low.bounds
    pts = []
    tries = 0
    mind = math.sqrt((maxx-minx)*(maxy-miny)/cells) * 0.62
    while len(pts) < cells and tries < 5000:
        tries += 1
        p = (rng.uniform(minx, maxx), rng.uniform(miny, maxy))
        if not low.contains(Point(p)): continue
        if all(math.dist(p, o) > mind for o in pts): pts.append(p)
    vor = voronoi_diagram(MultiPoint(pts), envelope=box(-50, -50, S+50, S+50))
    plates = []
    for c in vor.geoms:
        piece = c.intersection(low)
        if piece.is_empty: continue
        piece = piece.buffer(-(gap/2 + round_r), join_style=2).buffer(round_r)
        if not piece.is_empty and piece.area > 40 and not piece.buffer(-gap*0.45).is_empty: plates.append(piece)
    return unary_union([top] + plates)

def path_d(geom):
    polys = getattr(geom, "geoms", [geom])
    out = []
    for p in polys:
        if p.is_empty or p.geom_type != "Polygon": continue
        for ring in [p.exterior] + list(p.interiors):
            c = list(ring.coords)[:-1]
            out.append("M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in c) + "Z")
    return "".join(out)

def svg(d, fill, bg=None, pad=0, rx=0):
    s = S + 2 * pad
    bgr = f'<rect width="{s}" height="{s}" rx="{rx}" fill="{bg}"/>' if bg else ""
    tr = f' transform="translate({pad} {pad})"' if pad else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {s} {s}" width="{s}" height="{s}">'
            f'{bgr}<path{tr} fill="{fill}" fill-rule="evenodd" d="{d}"/></svg>')

# ---------- concepts ----------
def polaroid():
    frame = box(70, 40, 442, 472).difference(box(100, 70, 412, 382))
    return frame, box(100, 70, 412, 382)

CONCEPTS = {
    # name: (detailed geometry, simple geometry for 16-48px)
    "a-tetes": lambda simple: cracked(drop(), 262, cells=4 if simple else 11, gap=30 if simple else 15, seed=11, amp=3 if simple else 6),
    "b-lingkaran": lambda simple: cracked(circle(), 250, cells=4 if simple else 12, gap=30 if simple else 15, seed=5, amp=3 if simple else 6),
    "c-rumah": lambda simple: cracked(house(), 290, cells=3 if simple else 9, gap=30 if simple else 15, seed=3, amp=2 if simple else 5),
    "d-huruf-k": lambda simple: cracked(glyph("K"), 290, cells=3 if simple else 6, gap=28 if simple else 16, seed=9, amp=2 if simple else 4, round_r=2),
    "e-foto": lambda simple: (lambda fr, img: unary_union([fr, cracked(img.buffer(-(28 if simple else 16), join_style=2), 250, cells=3 if simple else 7,
                                gap=28 if simple else 14, seed=21, amp=2 if simple else 5)]))(*polaroid()),
}

if __name__ == "__main__":
    for name, fn in CONCEPTS.items():
        for simple in (False, True):
            d = path_d(fn(simple)); suf = "-kecil" if simple else ""
            for tone, fill in (("ink", PAL["ink"]), ("paper", PAL["paper"]), ("clay", PAL["clay"])):
                open(os.path.join(OUT, f"{name}{suf}-{tone}.svg"), "w").write(svg(d, fill))
            # app tile: paper drop on charcoal / ink on paper
            open(os.path.join(OUT, f"{name}{suf}-app.svg"), "w").write(svg(d, PAL["paper"], bg=PAL["charcoal"], pad=0, rx=0).replace(
                f'<path fill', f'<path transform="translate(77 77) scale(0.7)" fill'))
    print("ok", OUT)
