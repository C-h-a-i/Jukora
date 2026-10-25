import os, io
from playwright.sync_api import sync_playwright
from PIL import Image
L=os.path.dirname(os.path.abspath(__file__)); P="/home/claude/feebook-tutor/public"; FONT="/home/claude/feebook-tutor/public/fonts"
r=lambda f: open(f"{L}/{f}").read()
import base64
B=lambda f: base64.b64encode(open(f"{FONT}/{f}","rb").read()).decode()
def svgpng(pg, svg, w, h):
    pg.set_viewport_size({"width":w,"height":h})
    sized = svg.replace("<svg ", '<svg width="100%" height="100%" ', 1)
    pg.set_content('<html><body style="margin:0;background:transparent"><div style="width:%dpx;height:%dpx">%s</div></body></html>' % (w, h, sized))
    return pg.screenshot(omit_background=True)
OG=f"""<html><head><style>
@font-face{{font-family:Z;font-weight:900;src:url(data:font/woff2;base64,{B("zen-maru-latin-900.woff2")})}}
@font-face{{font-family:K;font-weight:700;src:url(data:font/woff2;base64,{B("zen-kaku-latin-700.woff2")})}}
body{{margin:0}}
</style></head><body>
<div style="position:relative;width:1200px;height:630px;background:#2c3c8c;overflow:hidden;font-family:K">
 <div style="position:absolute;left:0;top:0;bottom:0;width:36px;background:#ffc93c"></div>
 <div style="position:absolute;left:36px;top:0;bottom:0;width:8px;background:#141826"></div>
 <div style="position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.07) 2px,transparent 2px),linear-gradient(90deg,rgba(255,255,255,.07) 2px,transparent 2px);background-size:54px 54px"></div>
 <div style="position:absolute;left:112px;top:92px;width:966px;height:426px;box-sizing:border-box;background:#fff;border:6px solid #141826;border-radius:40px;box-shadow:16px 16px 0 #141826;padding:64px 70px;
   background-image:repeating-linear-gradient(transparent 0 46px, rgba(47,164,199,.18) 46px 48px)">
   <div style="position:absolute;top:-28px;left:50%;margin-left:-90px;width:180px;height:52px;transform:rotate(-3deg);background:repeating-linear-gradient(45deg,rgba(255,201,60,.95) 0 16px,rgba(255,226,140,.95) 16px 32px)"></div>
   <div style="height:120px">{r('logo.svg').replace('<svg ','<svg height="120" ',1)}</div>
   <div style="margin-top:44px;font-family:Z;font-weight:900;font-size:52px;line-height:1.18;color:#141826">Tutors trusted by families from<br>your child's school and area.</div>
 </div>
 <div style="position:absolute;right:72px;bottom:34px;font-family:Z;font-weight:900;font-size:40px;color:#fff">jukora.in</div>
</div></body></html>"""
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page()
    for name,svg,size in [("icon-192.png","icon.svg",192),("icon-512.png","icon.svg",512),("icon-maskable-512.png","icon-maskable.svg",512),("apple-touch-icon.png","apple.svg",180)]:
        Image.open(io.BytesIO(svgpng(pg,r(svg),size,size))).save(f"{P}/{name}",optimize=True)
    ims=[Image.open(io.BytesIO(svgpng(pg,r("favicon.svg"),s,s))) for s in (16,32,48)]
    ims[2].save(f"{P}/favicon.ico",sizes=[(16,16),(32,32),(48,48)],append_images=ims[:2])
    pg.set_viewport_size({"width":1200,"height":630}); pg.set_content(OG); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(400); pg.screenshot(path=f"{P}/og-default.png")
    b.close()
import shutil; shutil.copy(f"{L}/favicon.svg",f"{P}/favicon.svg"); shutil.copy(f"{L}/logo.svg",f"{P}/logo.svg")
print("ok")
