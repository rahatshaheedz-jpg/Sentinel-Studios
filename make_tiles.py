"""Sentinel-branded placeholder images for the hero tunnel. Swap for real work thumbnails later."""
import subprocess, pathlib
W = pathlib.Path(__file__).parent / "website"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
TILES = [("VIDEO", "EDITING", "70% 30%"), ("MOTION", "DESIGN", "30% 70%"), ("SHORT", "FORM", "80% 80%"),
         ("BRAND", "IDENTITY", "20% 25%"), ("YOUTUBE", "EDITS", "50% 60%"), ("SHIELD", "", "50% 45%")]
for i, (a, b, pos) in enumerate(TILES, 1):
    body = (f'<img src="assets/icon.svg" style="height:430px">' if a == "SHIELD" else
            f'<div><div class="k">0{i} / SENTINEL STUDIOS</div><div class="t"><span>{a}</span><br>{b}</div></div>')
    html = f'''<!DOCTYPE html><html><head><style>
@font-face{{font-family:"Chakra Petch";font-weight:700;src:url(fonts/chakra-petch-700.woff2)}}
@font-face{{font-family:Inter;font-weight:100 900;src:url(fonts/inter-700.woff2)}}
body{{margin:0;width:800px;height:800px;display:grid;place-items:center;color:#fff;overflow:hidden;
 background:radial-gradient(circle at {pos},rgba(200,16,46,.75),transparent 60%),repeating-linear-gradient(135deg,#121212 0 26px,#161616 26px 27px)}}
.k{{font:700 22px Inter;letter-spacing:.3em;color:#cfcfcf;margin-bottom:24px}}
.t{{font:700 110px/0.92 "Chakra Petch"}} .t span{{color:#F0213F}}
</style></head><body>{body}</body></html>'''
    src = W / "_tile.html"; src.write_text(html, encoding="utf-8")
    out = W / "assets" / "tunnel" / f"tile-{i}.jpg"
    png = out.with_suffix(".png")
    subprocess.run([CHROME, "--headless=new", "--hide-scrollbars", "--window-size=800,800", f"--screenshot={png}", src.as_uri()], check=True, capture_output=True)
    src.unlink()
    from PIL import Image
    Image.open(png).convert("RGB").save(out, quality=86); png.unlink()
print("ok")
