import base64, os, json
D=os.path.dirname(os.path.abspath(__file__)); F="/home/claude/feebook-tutor/public/fonts"
def face(fam,w,f,ur=None):
    b=base64.b64encode(open(f"{F}/{f}","rb").read()).decode()
    return f'@font-face{{font-family:"{fam}";font-weight:{w};font-display:block;src:url(data:font/woff2;base64,{b}) format("woff2");{f"unicode-range:{ur};" if ur else ""}}}'
fonts="\n".join([face("Zen Maru Gothic",700,"zen-maru-latin-700.woff2"),face("Zen Maru Gothic",900,"zen-maru-latin-900.woff2"),
  face("Zen Kaku Gothic New",500,"zen-kaku-latin-500.woff2"),face("Zen Kaku Gothic New",700,"zen-kaku-latin-700.woff2"),
  face("Noto Sans Kannada",700,"noto-kannada-700.woff2"),face("Noto Sans Devanagari",700,"noto-devanagari-700.woff2"),face("Noto Sans Devanagari",500,"noto-devanagari-400.woff2"),face("Noto Sans Devanagari",900,"noto-devanagari-700.woff2")])
TICK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 L10 17.5 L19 7" fill="none" stroke="#141826" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
TICKW=TICK.replace("#141826","#ffffff")
X='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7 L17 17 M17 7 L7 17" fill="none" stroke="#c0392b" stroke-width="3.6" stroke-linecap="round"/></svg>'
SEARCH='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="#141826" stroke-width="2.8"/><path d="M15.5 15.5 L21 21" stroke="#141826" stroke-width="2.8" stroke-linecap="round"/></svg>'
QR=open(f"{D}/qr.svg").read().replace('<svg ','<svg aria-hidden="true" ')
T=json.load(open(f"{D}/timing.json"))
for ad in T:
    for s in T[ad]["scenes"]:
        for l in s["lines"]: l.pop("wav",None); l.pop("text",None)
h=open(f"{D}/template.html").read().replace("/*__FONTS__*/",fonts).replace("__TICKW__",TICKW).replace("__TICK__",TICK).replace("__X__",X).replace("__SEARCH__",SEARCH).replace("__QR__",QR).replace("__TIMING__",json.dumps(T,separators=(",",":")))
os.makedirs(f"{D}/out",exist_ok=True)
open(f"{D}/out/jukora-ads.html","w").write(h); print("built",len(h)//1024,"KB")
