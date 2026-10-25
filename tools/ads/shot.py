import os, sys
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.abspath(__file__)); GS="/tmp/claude-0/-home-claude/64388e1e-5eee-5fb8-9bd6-22ea4c332904/scratchpad/fs/node_modules/gsap/dist/gsap.min.js"
VP={"916":(540,960),"169":(960,540),"45":(540,675)}
ad,f=sys.argv[1],sys.argv[2]; times=[float(x) for x in sys.argv[3:]]
with sync_playwright() as p:
    b=p.chromium.launch(); w,h=VP[f]; pg=b.new_page(viewport={"width":w,"height":h})
    errs=[]; pg.on("pageerror",lambda e: errs.append(str(e))); pg.on("console",lambda m: errs.append(m.text) if m.type=="error" and "m4a" not in m.text and "Failed to load" not in m.text else None)
    pg.route("https://cdnjs.cloudflare.com/**",lambda r: r.fulfill(path=GS,content_type="application/javascript"))
    pg.goto("file://"+D+"/out/jukora-ads.html"); pg.evaluate("document.body.classList.add('render')"); pg.evaluate("document.fonts.ready")
    pg.evaluate(f"JK.setFormat('{f}')"); pg.wait_for_timeout(200)
    for t in times:
        pg.evaluate(f"JK.seek('{ad}',{t})"); pg.wait_for_timeout(50); pg.screenshot(path=f"{D}/s_{ad}_{f}_{t:05.2f}.png")
    print("errors",errs[:3]); b.close()
