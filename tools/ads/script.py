"""Ad scripts + voiceover generation. Writes vo/<ad>_<scene>_<line>.wav and timing.json.

Each scene: bg, min duration, lead (seconds before the first line), and lines.
A line has the voiceover text and the on-screen element id it reveals (or None).
"""
import json, os, sys
import numpy as np
import soundfile as sf

D = os.path.dirname(os.path.abspath(__file__))
TTS = os.environ.get("KOKORO_DIR", "tts")  # folder with kokoro-v1.0.onnx and voices-v1.0.bin
GAP = 0.18   # pause between lines
TAIL = 0.55  # hold after the last line before the next scene

ADS = {
    "parents": {
        "voice": "af_heart", "speed": 1.1,
        "scenes": [
            {"id": "p1", "min": 4.6, "lead": 0.35, "lines": [
                ("p1l0", "Is your child just a roll number?"),
                ("p1s0", "In a batch of sixty, nobody notices when they fall behind."),
            ]},
            {"id": "p2", "min": 4.6, "lead": 0.55, "lines": [
                ("p2l0", "Switch to a tutor who teaches five kids, not sixty."),
                ("p2s0", "Right in your neighbourhood."),
            ]},
            {"id": "p3", "min": 4.8, "lead": 0.45, "lines": [
                ("p3l0", "See which tutors families from your child's school already trust."),
                ("p3s0", "Real records. Not ads."),
            ]},
            {"id": "p4", "min": 3.6, "lead": 0.4, "lines": [
                ("p4l0", "Gaps get spotted early,"),
                ("p4l1", "and fixed before exams."),
            ]},
            {"id": "p5", "min": 5.4, "lead": 0.45, "tail": 1.6, "lines": [
                ("p5l0", "Exams don't wait."),
                ("p5l1", "Find your child's tutor today."),
                ("p5btn", "Free, at Jukora dot in."),
            ]},
        ],
    },
    "tutors": {
        "voice": "af_bella", "speed": 1.12,
        "scenes": [
            {"id": "t1", "min": 4.4, "lead": 0.35, "lines": [
                ("t1l0", "You're a great teacher."),
                ("t1s0", "So why are you still waiting on word of mouth, and chasing fees?"),
            ]},
            {"id": "t2", "min": 5.0, "lead": 0.5, "lines": [
                ("t2l0", "Jukora gives you a free page that parents near you can find."),
                ("t2s0", "Show up for your area and your students' schools. Enquiries come straight to WhatsApp."),
            ]},
            {"id": "t3", "min": 4.4, "lead": 0.45, "lines": [
                ("t3l0", "Your fee records become proof parents trust,"),
                ("t3s0", "like how long students stay with you."),
            ]},
            {"id": "t4", "min": 5.0, "lead": 0.45, "lines": [
                ("t4l0", "Track every due."),
                ("t4s0", "One-tap WhatsApp reminders with a UPI link, and receipts. In English, Kannada or Hindi."),
            ]},
            {"id": "t5", "min": 3.8, "lead": 0.4, "lines": [
                ("t5l0", "Share your QR poster, and watch your batch grow."),
            ]},
            {"id": "t6", "min": 5.4, "lead": 0.45, "tail": 1.6, "lines": [
                ("t6l0", "More students."),
                ("t6l1", "Zero chasing."),
                ("t6btn", "Free. No commission. Jukora dot in."),
            ]},
        ],
    },
}

# Kokoro says "JOO-kora"; we want "joo-KOR-ah".
JUKORA_FROM, JUKORA_TO = "dʒˈuːkɔːɹə", "dʒuːkˈɔːɹə"


def main():
    from kokoro_onnx import Kokoro
    k = Kokoro(f"{TTS}/kokoro-v1.0.onnx", f"{TTS}/voices-v1.0.bin")
    os.makedirs(f"{D}/vo", exist_ok=True)
    timing = {}
    for ad, spec in ADS.items():
        t = 0.0
        scenes = []
        for si, sc in enumerate(spec["scenes"]):
            start = t
            cur = start + sc["lead"]
            lines = []
            for li, (el, text) in enumerate(sc["lines"]):
                ph = k.tokenizer.phonemize(text, "en-us").replace(JUKORA_FROM, JUKORA_TO)
                audio, sr = k.create(ph, voice=spec["voice"], speed=spec["speed"], lang="en-us", is_phonemes=True)
                audio = np.asarray(audio, dtype=np.float32)
                # trim silence at both ends so timings are tight
                nz = np.where(np.abs(audio) > 0.01)[0]
                if len(nz):
                    audio = audio[max(0, nz[0] - int(0.02 * sr)): nz[-1] + int(0.06 * sr)]
                path = f"vo/{ad}_{si}_{li}.wav"
                sf.write(f"{D}/{path}", audio, sr)
                dur = len(audio) / sr
                lines.append({"el": el, "text": text, "start": round(cur, 3), "dur": round(dur, 3), "wav": path})
                cur += dur + GAP
            end_of_voice = cur - GAP
            dur = max(sc["min"], end_of_voice - start + sc.get("tail", TAIL))
            scenes.append({"id": sc["id"], "start": round(start, 3), "dur": round(dur, 3), "lines": lines})
            t = start + dur
        timing[ad] = {"scenes": scenes, "total": round(t, 3), "voice": spec["voice"]}
        print(ad, "total", round(t, 2), "s", [round(s["dur"], 2) for s in scenes])
    json.dump(timing, open(f"{D}/timing.json", "w"), indent=1)


if __name__ == "__main__":
    main()
