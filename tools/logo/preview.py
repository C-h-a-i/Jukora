import os
from playwright.sync_api import sync_playwright
L=os.path.dirname(os.path.abspath(__file__))
r=lambda f: open(f"{L}/{f}").read()
html=f"""<html><body style="margin:0;background:#f7f5ef;font-family:sans-serif">
<div style="display:flex;gap:30px;padding:30px;align-items:center;flex-wrap:wrap">
<div style="width:620px;background:#fff;padding:30px;border:3px solid #141826;border-radius:24px">{r('logo.svg')}</div>
<div style="width:420px;background:#2c3c8c;padding:30px;border-radius:24px">{r('logo-light.svg')}</div>
<div style="width:140px">{r('logo.svg')}</div><div style="width:90px">{r('logo.svg')}</div>
</div>
<div style="display:flex;gap:24px;padding:0 30px 30px;align-items:flex-end">
<div style="width:180px">{r('icon.svg')}</div><div style="width:180px;border-radius:50%;overflow:hidden">{r('icon-maskable.svg')}</div>
<div style="width:48px">{r('icon.svg')}</div><div style="width:32px">{r('favicon.svg')}</div><div style="width:16px">{r('favicon.svg')}</div>
</div></body></html>"""
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={"width":1300,"height":680}); pg.set_content(html); pg.screenshot(path=f"{L}/preview.png"); b.close()
