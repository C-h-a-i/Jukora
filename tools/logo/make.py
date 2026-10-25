"""Build the Jukora logo (direction B) as SVG paths from Zen Maru Gothic Black (SIL OFL)."""
import json, math, os
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

D = os.path.dirname(os.path.abspath(__file__))
F = "/tmp/claude-0/-home-claude/64388e1e-5eee-5fb8-9bd6-22ea4c332904/scratchpad/fs/node_modules/@fontsource/zen-maru-gothic/files/zen-maru-gothic-latin-900-normal.woff"
font = TTFont(F); gs = font.getGlyphSet(); cmap = font.getBestCmap(); hmtx = font["hmtx"]
TRACK = -22  # font units (1000 upem): slightly tight, like the canvas design
INK, SEAL, AI, WHITE = "#141826", "#e0452b", "#2c3c8c", "#ffffff"

def contours(gname):
    rec = RecordingPen(); gs[gname].draw(rec)
    out, cur = [], []
    for op, args in rec.value:
        cur.append((op, args))
        if op in ("closePath", "endPath"):
            out.append(cur); cur = []
    return out

def replay(ops, pen):
    for op, args in ops: getattr(pen, op)(*args)

def bounds_of(ops):
    bp = BoundsPen(gs); replay(ops, bp); return bp.bounds

def word_paths(text, drop_j_dot=True):
    """Return svg path string (y down) for text, plus the j dot bounds (y down)."""
    x = 0; d = []; dot = None
    for ch in text:
        g = cmap[ord(ch)]
        cs = contours(g)
        if ch == "j" and drop_j_dot:
            # the dot is the contour whose bottom is highest
            idx = max(range(len(cs)), key=lambda i: bounds_of(cs[i])[1])
            b = bounds_of(cs[idx])
            dot = (x + b[0], -b[3], x + b[2], -b[1])  # x0, y0(top), x1, y1 (y down)
            cs = [c for i, c in enumerate(cs) if i != idx]
        sp = SVGPathPen(gs)
        tp = TransformPen(sp, (1, 0, 0, -1, x, 0))
        for c in cs: replay(c, tp)
        d.append(sp.getCommands())
        x += hmtx[g][0] + TRACK
    return " ".join(d), dot, x - TRACK

TICK = "M5 12.5 L10 17.5 L19 7"  # in a 24-unit box

def seal_group(dot, scale=1.72, rot=-8, fill=SEAL, tick=WHITE):
    s = (dot[2] - dot[0]) * scale
    cx, cy = (dot[0] + dot[2]) / 2 + s * 0.04, (dot[1] + dot[3]) / 2 - s * 0.16
    k = s / 24 * 0.66
    return (s, cx, cy, f'<g transform="translate({cx:.1f} {cy:.1f}) rotate({rot})">'
            f'<rect x="{-s/2:.1f}" y="{-s/2:.1f}" width="{s:.1f}" height="{s:.1f}" rx="{s*0.24:.1f}" fill="{fill}"/>'
            f'<path d="{TICK}" transform="translate({-12*k:.1f} {-12*k:.1f}) scale({k:.3f})" fill="none" stroke="{tick}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></g>')

word, dot, width = word_paths("jukora")
s, cx, cy, seal = seal_group(dot)
# bounds: glyphs (y down) + seal box (rotated square ~ s*1.1)
bp = BoundsPen(gs); xx = 0; ys = []
gb = []
for ch in "jukora":
    g = cmap[ord(ch)]; b = BoundsPen(gs); gs[g].draw(b); x0, y0, x1, y1 = b.bounds; gb.append((xx + x0, -y1, xx + x1, -y0)); xx += hmtx[g][0] + TRACK
half = s * 0.62
minx = min(min(b[0] for b in gb), cx - half); maxx = max(max(b[2] for b in gb), cx + half)
miny = min(min(b[1] for b in gb), cy - half); maxy = max(b[3] for b in gb)
pad = 10
vb = (minx - pad, miny - pad, maxx - minx + 2 * pad, maxy - miny + 2 * pad)
vbs = " ".join(f"{v:.0f}" for v in vb)

def logo_svg(word_fill):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vbs}" role="img" aria-label="Jukora"><path d="{word}" fill="{word_fill}"/>{seal}</svg>'

open(f"{D}/logo.svg", "w").write(logo_svg(AI))
open(f"{D}/logo-light.svg", "w").write(logo_svg(WHITE))

# The mark: j + seal only, centred in a square tile.
jd, jdot, jw = word_paths("j")
js, jcx, jcy, jseal = seal_group(jdot)
b = BoundsPen(gs); gs[cmap[ord("j")]].draw(b); x0, y0, x1, y1 = b.bounds
jb = (min(x0, jcx - js * .62), min(-y1, jcy - js * .62), max(x1, jcx + js * .62), -y0)
jw_, jh_ = jb[2] - jb[0], jb[3] - jb[1]

def tile(size, frac, bg, radius, glyph_fill=WHITE, border=None, sealsvg=None):
    sc = size * frac / max(jw_, jh_)
    tx = size / 2 - (jb[0] + jw_ / 2) * sc
    ty = size / 2 - (jb[1] + jh_ / 2) * sc
    rect = f'<rect width="{size}" height="{size}" rx="{radius}" fill="{bg}"/>' if radius is not None else f'<rect width="{size}" height="{size}" fill="{bg}"/>'
    if border: rect = f'<rect x="{border/2}" y="{border/2}" width="{size-border}" height="{size-border}" rx="{radius}" fill="{bg}" stroke="{INK}" stroke-width="{border}"/>'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}">{rect}'
            f'<g transform="translate({tx:.1f} {ty:.1f}) scale({sc:.4f})"><path d="{jd}" fill="{glyph_fill}"/>{sealsvg or jseal}</g></svg>')

open(f"{D}/icon.svg", "w").write(tile(512, 0.74, AI, 112))
open(f"{D}/icon-maskable.svg", "w").write(tile(512, 0.56, AI, None))
_fs = seal_group(jdot, scale=2.05)[3].split("<path")[0] + "</g>"  # bigger stamp, no tick (unreadable at 16 px)
open(f"{D}/favicon.svg", "w").write(tile(64, 0.86, AI, 14, sealsvg=_fs))
json.dump({"viewBox": vb, "word": word, "seal": {"cx": cx, "cy": cy, "size": s, "rotate": -8}, "tick": TICK,
           "j": {"d": jd, "bounds": jb, "seal": {"cx": jcx, "cy": jcy, "size": js}}}, open(f"{D}/logo.json", "w"))
print("viewBox", vbs, "| dot", [round(v) for v in dot], "| seal size", round(s), "| word chars", len(word))

open(f"{D}/apple.svg", "w").write(tile(180, 0.66, AI, None))
