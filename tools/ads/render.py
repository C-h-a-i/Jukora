import os, sys, subprocess, json
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.abspath(__file__)); GS="/tmp/claude-0/-home-claude/64388e1e-5eee-5fb8-9bd6-22ea4c332904/scratchpad/fs/node_modules/gsap/dist/gsap.min.js"
VP={"916":(540,960),"169":(960,540),"45":(540,675)}
ad,f=sys.argv[1],sys.argv[2]; FPS=30; cues_only=len(sys.argv)>3
with sync_playwright() as p:
    b=p.chromium.launch(); w,h=VP[f]; pg=b.new_page(viewport={"width":w,"height":h},device_scale_factor=2)
    pg.route("https://cdnjs.cloudflare.com/**",lambda r: r.fulfill(path=GS,content_type="application/javascript"))
    pg.goto("file://"+D+"/out/jukora-ads.html"); pg.evaluate("document.body.classList.add('render')"); pg.evaluate("document.fonts.ready")
    pg.evaluate(f"JK.setFormat('{f}')"); pg.evaluate(f"JK.seek('{ad}',0)"); pg.wait_for_timeout(300)
    if cues_only:
        json.dump(pg.evaluate(f"JK.cues('{ad}')"),open(f"{D}/out/{ad}.cues.json","w")); print("cues",ad); b.close(); sys.exit()
    dur=pg.evaluate(f"JK.duration('{ad}')"); n=int(dur*FPS)
    out=f"{D}/out/{ad}_{f}_video.mp4"
    ff=subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","image2pipe","-framerate",str(FPS),"-i","-","-c:v","libx264","-pix_fmt","yuv420p","-preset","medium","-crf","17",out],stdin=subprocess.PIPE)
    for i in range(n+1):
        pg.evaluate(f"JK.seek('{ad}',{i/FPS})"); ff.stdin.write(pg.screenshot(type="png"))
    ff.stdin.close(); ff.wait(); b.close(); print(ad,f,n+1,"frames")
