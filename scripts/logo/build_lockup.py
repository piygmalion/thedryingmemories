"""Logo lockup: square block cut by a few thick flowing lines (brain folds / water waves)
beside 'KETIKA / INGATAN / MENGERING' in Anton. Pure filled paths (no masks, no fonts).

Run: python3 scripts/logo/build_lockup.py [outdir]
Needs: pip install shapely fonttools
"""
import os, sys
from shapely.geometry import LineString, box
from shapely.ops import unary_union
from shapely import affinity
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "public/assets/logo")
os.makedirs(OUT, exist_ok=True)
PAL = dict(paper="#E9E4D8", ink="#1F1D1A", clay="#6B4F33", charcoal="#2E302D", sage="#8E9283")
N = 300  # square size

def bez(segs, n=40):
    """segs: [start, (c1, c2, end), (c1, c2, end) ...] or ('L', end)"""
    pts = [segs[0]]
    for s in segs[1:]:
        p0 = pts[-1]
        if s[0] == "L":
            pts.append(s[1]); continue
        c1, c2, e = s
        for i in range(1, n + 1):
            t = i / n
            pts.append(((1-t)**3*p0[0] + 3*(1-t)**2*t*c1[0] + 3*(1-t)*t*t*c2[0] + t**3*e[0],
                        (1-t)**3*p0[1] + 3*(1-t)**2*t*c1[1] + 3*(1-t)*t*t*c2[1] + t**3*e[1]))
    return LineString(pts)

# each concept: list of cut lines (in 0..300). Lines leaving the square run past its edge.
CONCEPTS = {
    # four waves; the lowest curls back on itself like a wave breaking
    "gelombang": dict(w=23, lines=[
        [(-20, 62), ((70, 30), (140, 100), (215, 62)), ((255, 42), (290, 52), (320, 46))],
        [(-20, 128), ((60, 96), (150, 166), (225, 126)), ((262, 106), (292, 118), (320, 112))],
        [(-20, 192), ((70, 166), (140, 226), (215, 190)), ((255, 172), (292, 186), (320, 180))],
        [(-20, 256), ((60, 236), (120, 282), (175, 252)), ((215, 230), (196, 196), (165, 214))],
    ]),
    # folds that turn back like the gyri of a brain, one long wave underneath
    "otak": dict(w=23, lines=[
        [(-20, 58), ((60, 40), (150, 76), (200, 56)), ((250, 36), (262, 106), (205, 104)), ((160, 102), (130, 112), (92, 112))],
        [(320, 152), ((250, 150), (190, 136), (150, 158)), ((100, 186), (130, 214), (185, 206))],
        [(-20, 252), ((70, 226), (140, 282), (215, 248)), ((255, 230), (292, 246), (320, 240))],
    ]),
    # top half folds like a brain, bottom half loosens into waves
    "otak-gelombang": dict(w=23, lines=[
        [(-20, 52), ((50, 34), (120, 66), (170, 50)), ((222, 34), (246, 92), (196, 98)), ((160, 102), (140, 92), (110, 100))],
        [(-20, 156), ((60, 124), (150, 190), (225, 152)), ((262, 134), (292, 146), (320, 140))],
        [(-20, 224), ((70, 198), (140, 252), (215, 220)), ((255, 204), (292, 214), (320, 210))],
        [(-20, 284), ((60, 268), (140, 300), (210, 280)), ((250, 268), (292, 278), (320, 274))],
    ]),
}

def block(concept):
    c = CONCEPTS[concept]
    cuts = unary_union([bez(l).buffer(c["w"] / 2, cap_style="round", quad_segs=16) for l in c["lines"]])
    return box(0, 0, N, N).difference(cuts)

def path_d(geom, dx=0, dy=0, k=1):
    out = []
    for p in getattr(geom, "geoms", [geom]):
        for ring in [p.exterior] + list(p.interiors):
            out.append("M" + " L".join(f"{x*k+dx:.1f} {y*k+dy:.1f}" for x, y in list(ring.coords)[:-1]) + "Z")
    return "".join(out)

ANTON = TTFont(os.path.join(ROOT, "scripts/assets/fonts/Anton.ttf"))
GS, CMAP, UPM = ANTON.getGlyphSet(), ANTON.getBestCmap(), ANTON["head"].unitsPerEm
CAP = ANTON["OS/2"].sCapHeight or 0.7 * UPM

def text(t, x, base, cap_h, track=0.02):
    s = cap_h / CAP
    pen = SVGPathPen(GS); cx = x
    for ch in t:
        g = GS[CMAP[ord(ch)]]
        g.draw(TransformPen(pen, (s, 0, 0, -s, cx, base)))
        cx += g.width * s + track * cap_h
    return pen.getCommands(), cx - x

def lockup(concept, fg, accent=None, bg=None):
    gap = 30; lh = (N - 2 * gap) / 3; x0 = N + 44
    parts, maxw = [], 0
    for i, word in enumerate(["KETIKA", "INGATAN", "MENGERING"]):
        d, w = text(word, x0, (i + 1) * lh + i * gap, lh)
        maxw = max(maxw, w)
        parts.append(f'<path fill="{accent if (accent and i == 2) else fg}" d="{d}"/>')
    W = x0 + maxw; pad = 40
    bgr = f'<rect x="{-pad}" y="{-pad}" width="{W+2*pad:.0f}" height="{N+2*pad}" fill="{bg}"/>' if bg else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-pad} {-pad} {W+2*pad:.0f} {N+2*pad}" width="{W+2*pad:.0f}" height="{N+2*pad}">'
            f'{bgr}<path fill="{fg}" fill-rule="evenodd" d="{path_d(block(concept))}"/>{"".join(parts)}</svg>')

def icon(concept, fg, bg=None, pad=0):
    s = N + 2 * pad
    bgr = f'<rect width="{s}" height="{s}" fill="{bg}"/>' if bg else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {s} {s}" width="{s}" height="{s}">{bgr}'
            f'<path fill="{fg}" fill-rule="evenodd" d="{path_d(block(concept), pad, pad)}"/></svg>')

if __name__ == "__main__":
    for c in CONCEPTS:
        open(f"{OUT}/lockup-{c}-ink.svg", "w").write(lockup(c, PAL["ink"]))
        open(f"{OUT}/lockup-{c}-ink-clay.svg", "w").write(lockup(c, PAL["ink"], PAL["clay"]))
        open(f"{OUT}/lockup-{c}-paper.svg", "w").write(lockup(c, PAL["paper"]))
        open(f"{OUT}/ikon-{c}-ink.svg", "w").write(icon(c, PAL["ink"]))
        open(f"{OUT}/ikon-{c}-paper.svg", "w").write(icon(c, PAL["paper"]))
    print("ok", OUT)
