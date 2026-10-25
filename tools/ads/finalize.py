import json, os, subprocess
D=os.path.dirname(os.path.abspath(__file__)); O=f"{D}/out"; WEB="/home/claude/feebook-tutor/public/ads"; os.makedirs(WEB,exist_ok=True); os.makedirs(f"{O}/final",exist_ok=True)
T=json.load(open(f"{D}/timing.json"))
def ff(*a): subprocess.run(["ffmpeg","-y","-loglevel","error",*a],check=True)
POSTER={"parents":2.9,"tutors":9.0}
def ts(x): h=int(x//3600); m=int(x%3600//60); s=x%60; return f"{h:02d}:{m:02d}:{s:06.3f}"
for ad in ("parents","tutors"):
    wav=f"{O}/{ad}.wav"
    for f,name in (("916","reel-9x16"),("169","16x9"),("45","4x5")):
        ff("-i",f"{O}/{ad}_{f}_video.mp4","-i",wav,"-map","0:v","-map","1:a","-c:v","copy","-c:a","aac","-b:a","192k","-shortest","-movflags","+faststart",f"{O}/final/jukora-ad-{ad}-{name}.mp4")
    ff("-i",f"{O}/{ad}_169_video.mp4","-i",wav,"-map","0:v","-map","1:a","-vf","scale=1280:720:flags=lanczos","-c:v","libx264","-preset","slow","-crf","27","-pix_fmt","yuv420p","-c:a","aac","-b:a","96k","-shortest","-movflags","+faststart",f"{WEB}/jukora-{ad}-169.mp4")
    ff("-i",f"{O}/{ad}_45_video.mp4","-i",wav,"-map","0:v","-map","1:a","-vf","scale=720:900:flags=lanczos","-c:v","libx264","-preset","slow","-crf","27","-pix_fmt","yuv420p","-c:a","aac","-b:a","96k","-shortest","-movflags","+faststart",f"{WEB}/jukora-{ad}-45.mp4")
    ff("-ss",str(POSTER[ad]),"-i",f"{O}/{ad}_169_video.mp4","-frames:v","1","-vf","scale=1280:720","-q:v","5",f"{WEB}/jukora-{ad}-169.jpg")
    ff("-ss",str(POSTER[ad]),"-i",f"{O}/{ad}_45_video.mp4","-frames:v","1","-vf","scale=720:900","-q:v","5",f"{WEB}/jukora-{ad}-45.jpg")
    ff("-i",wav,"-c:a","aac","-b:a","128k",f"{O}/jukora-ad-{ad}.m4a")
    cues=["WEBVTT",""]
    for s in T[ad]["scenes"]:
        for l in s["lines"]:
            cues+= [f"{ts(l['start'])} --> {ts(l['start']+l['dur']+0.25)}", l["text"].replace("Jukora dot in","jukora.in"), ""]
    open(f"{WEB}/jukora-{ad}.vtt","w").write("\n".join(cues))
    print(ad,"done")
