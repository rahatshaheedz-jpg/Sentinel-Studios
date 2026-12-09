"""Build the final Sentinel Studios files: outlined SVG logos, then PNGs rendered from them with headless Chrome.
Geometry was measured from the approved "Now" lockup in sentinel-improve.html (lock 498x180 CSS px)."""
import subprocess, pathlib, base64
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

ROOT = pathlib.Path(__file__).parent
OUT = ROOT / "Sentinel Studios brand files"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

chakra = TTFont(ROOT / "fonts/ChakraPetch-normal-700.woff2")
inter = instantiateVariableFont(TTFont(ROOT / "fonts/Inter-normal-700.woff2"), {"wght": 700})

def text(font, s, size, x, baseline, tracking):
    """Outline a string as one SVG path; tracking is added after every glyph, like CSS letter-spacing."""
    gs, cmap, hmtx = font.getGlyphSet(), font.getBestCmap(), font["hmtx"]
    k = size / font["head"].unitsPerEm
    sp, bp = SVGPathPen(gs), BoundsPen(gs)
    for ch in s:
        g = cmap[ord(ch)]
        t = (k, 0, 0, -k, x, baseline)
        gs[g].draw(TransformPen(sp, t)); gs[g].draw(TransformPen(bp, t))
        x += hmtx[g][0] * k + tracking
    return sp.getCommands(), x, bp.bounds

# measured "Now" lockup (CSS px)
MX, MY, MS = 56, 44, 92
SH = 'M50 4 L88 16 V48 C88 72 72 88 50 96 C28 88 12 72 12 48 V16 Z'
SL = 'M0 0 H62 C28 14 28 38 50 50 C72 62 72 86 38 100 H0 Z'
S = 'M62 0 C28 14 28 38 50 50 C72 62 72 86 38 100'

sen, x, b1 = text(chakra, "SEN", 56, 168, 96.49625, 1.68)
tinel, x_end, b2 = text(chakra, "TINEL", 56, x, 96.49625, 1.68)
studios, _, b3 = text(inter, "STUDIOS", 16, 168, 120.428125, 10.56)
# the two fonts have different side bearings: shift STUDIOS so the ink of its S starts exactly under the S of SENTINEL
studios, _, b3 = text(inter, "STUDIOS", 16, 168 + (b1[0] - b3[0]), 120.428125, 10.56)
assert abs(b3[0] - b1[0]) < 0.01
assert abs((x_end - 168) - 274.64) < 3, x_end - 168  # matches browser width (no kerning drift)

# tight content box: shield edges and glyph ink
x0, y0 = MX + 0.12 * MS, MY + 0.04 * MS
x1 = max(b2[2], b3[2]); y1 = max(MY + 0.96 * MS, b3[3])
PAD = 0
VB = f"{x0-PAD:.2f} {y0-PAD:.2f} {x1-x0+2*PAD:.2f} {y1-y0+2*PAD:.2f}"

def mark_svg(a, b, tag="m"):
    # the S gap is a real cut-out (mask), so it stays transparent on any background
    return f'''<defs><mask id="{tag}k" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
  <rect width="100" height="100" fill="#fff"/><path d="{S}" fill="none" stroke="#000" stroke-width="6"/></mask>
  <clipPath id="{tag}c"><path d="{SH}"/></clipPath><clipPath id="{tag}l"><path d="{SL}"/></clipPath></defs>
<g mask="url(#{tag}k)"><path d="{SH}" fill="{b}"/><g clip-path="url(#{tag}l)"><path d="{SH}" fill="{a}"/></g></g>'''

def logo(a, b, c_sen, c_tinel, c_studios):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="{VB}" width="{(x1-x0)*4:.0f}" height="{(y1-y0)*4:.0f}">
<g transform="translate({MX} {MY}) scale({MS/100})">{mark_svg(a, b)}</g>
<path fill="{c_sen}" d="{sen}"/><path fill="{c_tinel}" d="{tinel}"/><path fill="{c_studios}" d="{studios}"/>
</svg>'''

def icon(a, b):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="12 4 76 92" width="760" height="920">{mark_svg(a, b)}</svg>'

RED, BRIGHT, BLACK, WHITE = "#C8102E", "#F0213F", "#0E0E0E", "#FFFFFF"
svgs = {
    "logo-for-dark-backgrounds": logo(WHITE, RED, BRIGHT, WHITE, "#CFCFCF"),
    "logo-for-light-backgrounds": logo(BLACK, RED, RED, BLACK, "#555555"),
    "logo-all-white": logo(WHITE, WHITE, WHITE, WHITE, "#FFFFFF"),
    "icon-shield": icon(WHITE, RED),
}
(OUT / "SVG").mkdir(parents=True, exist_ok=True)
for name, s in svgs.items():
    (OUT / "SVG" / f"{name}.svg").write_text(s, encoding="utf-8")

def uri(name): return "data:image/svg+xml;base64," + base64.b64encode(svgs[name].encode()).decode()
W_LOGO = (x1 - x0) / (y1 - y0)  # aspect

def shoot(html, w, h, out):
    src = ROOT / "_render.html"; src.write_text(html, encoding="utf-8")
    out.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
                    "--default-background-color=00000000", f"--window-size={w},{h}", f"--screenshot={out}", src.as_uri()],
                   check=True, capture_output=True)
    src.unlink()

def page(body, bg="transparent"):
    return f'<!DOCTYPE html><html><body style="margin:0;background:{bg};overflow:hidden">{body}</body></html>'

def centered(name, w, h, logo_h, bg):
    return page(f'<div style="width:{w}px;height:{h}px;display:grid;place-items:center"><img src="{uri(name)}" style="height:{logo_h}px"></div>', bg)

P = OUT / "PNG"
LH = 360  # logo height in the 2400px-wide logo files
LW = round(LH * W_LOGO) + 400
shoot(centered("logo-for-dark-backgrounds", LW, LH + 300, LH, BLACK), LW, LH + 300, P / "logo-on-black.png")
shoot(centered("logo-for-dark-backgrounds", LW, LH + 300, LH, "transparent"), LW, LH + 300, P / "logo-transparent-for-dark-backgrounds.png")
shoot(centered("logo-for-light-backgrounds", LW, LH + 300, LH, WHITE), LW, LH + 300, P / "logo-on-white.png")
shoot(centered("logo-for-light-backgrounds", LW, LH + 300, LH, "transparent"), LW, LH + 300, P / "logo-transparent-for-light-backgrounds.png")
shoot(centered("logo-all-white", LW, LH + 300, LH, RED), LW, LH + 300, P / "logo-on-red.png")
shoot(centered("icon-shield", 1024, 1024, 860, "transparent"), 1024, 1024, P / "icon-shield-1024.png")

# Facebook profile photo: Facebook crops it to a circle, so the shield stays well inside
shoot(centered("icon-shield", 1080, 1080, 560, BLACK), 1080, 1080, OUT / "facebook-profile-1080.png")

# Facebook cover 1640x624: left-bottom is covered by the profile photo on desktop, so content sits centre-right
text_left = (b1[0] - x0) / (x1 - x0)  # where the words start inside the logo
INTER = base64.b64encode((ROOT / 'fonts/Inter-normal-500.woff2').read_bytes()).decode()
cover = page(f'''<style>@font-face{{font-family:Inter;src:url(data:font/woff2;base64,{INTER})}}</style>
<div style="position:relative;width:1640px;height:624px;overflow:hidden;font-family:Arial,sans-serif;
  background:radial-gradient(ellipse at 78% 50%, rgba(200,16,46,.28), transparent 60%), {BLACK}">
  <img src="{uri('icon-shield')}" style="position:absolute;right:-60px;top:-70px;height:820px;opacity:.07">
  <div style="position:absolute;left:470px;top:200px">
    <img src="{uri('logo-for-dark-backgrounds')}" style="height:160px;display:block">
    <div style="margin:34px 0 0 {text_left*160*W_LOGO:.0f}px;color:rgba(255,255,255,.72);font:500 22px Inter,sans-serif;letter-spacing:.3em">
      VIDEO · MOTION DESIGN · CONTENT</div>
  </div>
  <div style="position:absolute;left:0;bottom:0;width:100%;height:10px;background:{RED}"></div>
</div>''')
shoot(cover, 1640, 624, OUT / "facebook-cover-1640x624.png")
print("done", VB)
