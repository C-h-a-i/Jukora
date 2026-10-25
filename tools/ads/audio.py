"""Original music + sound effects + voiceover mix for each ad.

Usage: python3 audio.py <ad> <cues.json>   -> out/<ad>.wav
Everything is synthesised here (no samples), so there are no licensing questions.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly, lfilter

SR = 48000
D = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(7)


def t_arr(dur):
    return np.arange(int(dur * SR)) / SR


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def onepole_lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    return lfilter([1 - a], [1, -a], x)


def hp(x, fc):
    return x - onepole_lp(x, fc)


def add(buf, sig, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= buf.shape[0] or i + len(sig) <= 0:
        return
    if i < 0:
        sig = sig[-i:]
        i = 0
    n = min(len(sig), buf.shape[0] - i)
    l = gain * np.cos((pan + 1) * np.pi / 4)
    r = gain * np.sin((pan + 1) * np.pi / 4)
    buf[i:i + n, 0] += sig[:n] * l * 1.414
    buf[i:i + n, 1] += sig[:n] * r * 1.414


# ---------------- instruments ----------------
def kick():
    t = t_arr(0.32)
    f = 48 + 95 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 9) + 0.15 * rng.standard_normal(len(t)) * np.exp(-t * 120)


def snare():
    t = t_arr(0.22)
    n = hp(rng.standard_normal(len(t)), 1800) * np.exp(-t * 18)
    tone = np.sin(2 * np.pi * 200 * t) * np.exp(-t * 30)
    return 0.55 * n + 0.45 * tone


def clap():
    t = t_arr(0.18)
    n = hp(rng.standard_normal(len(t)), 1200)
    env = np.exp(-t * 25) + 0.6 * np.exp(-np.maximum(t - 0.012, 0) * 40) * (t > 0.012) + 0.4 * np.exp(-np.maximum(t - 0.024, 0) * 40) * (t > 0.024)
    return n * env * 0.6


def hat(open_=False):
    t = t_arr(0.25 if open_ else 0.05)
    n = hp(hp(rng.standard_normal(len(t)), 7000), 7000)
    return n * np.exp(-t * (14 if open_ else 90)) * 0.5


def bass(note, dur):
    t = t_arr(dur)
    f = midi(note)
    x = sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 7))
    x = onepole_lp(x, 900)
    return x * np.minimum(1, t / 0.005) * np.exp(-t * 5)


def stab(notes, dur=0.22):
    t = t_arr(dur)
    x = np.zeros(len(t))
    for n in notes:
        f = midi(n)
        x += sum(np.sin(2 * np.pi * f * k * t) / k for k in (1, 3, 5)) + 0.3 * np.sin(2 * np.pi * f * 2 * t)
    x = onepole_lp(x, 2600)
    return x / len(notes) * np.minimum(1, t / 0.004) * np.exp(-t * 14)


def marimba(note, dur=0.35):
    t = t_arr(dur)
    f = midi(note)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 9) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 30)
    return x * np.minimum(1, t / 0.002)


def pad(notes, dur):
    t = t_arr(dur)
    x = np.zeros(len(t))
    for n in notes:
        f = midi(n)
        for det in (-0.12, 0.12):
            x += np.sin(2 * np.pi * f * (1 + det / 100) * t)
    env = np.minimum(1, t / 0.25) * np.minimum(1, (dur - t) / 0.3)
    return onepole_lp(x, 1500) / (2 * len(notes)) * env


# ---------------- sound effects ----------------
def sfx(kind):
    if kind in ("whoosh", "swish"):
        dur = 0.5 if kind == "whoosh" else 0.32
        t = t_arr(dur)
        n = rng.standard_normal(len(t))
        out = np.zeros(len(t))
        seg = 256
        for i in range(0, len(t), seg):  # sweep the filter upward
            fc = 300 + 5000 * (i / len(t)) ** 1.5
            out[i:i + seg] = onepole_lp(n[i:i + seg], fc)
        env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.5
        return hp(out, 200) * env * (0.9 if kind == "whoosh" else 0.6)
    if kind == "stamp":
        t = t_arr(0.45)
        f = 42 + 60 * np.exp(-t * 30)
        body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 10)
        click = onepole_lp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 60)
        return 1.2 * body + 0.6 * click
    if kind == "pop":
        t = t_arr(0.09)
        f = 500 + 900 * (t / 0.09)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 35) * 0.5
    if kind == "pops":
        out = np.zeros(int(0.9 * SR))
        for i in range(12):
            p = sfx("pop") * (0.5 + 0.5 * rng.random())
            j = int((i * 0.07 + rng.random() * 0.02) * SR)
            out[j:j + len(p)] += p[: len(out) - j]
        return out * 0.7
    if kind == "shrink":
        t = t_arr(0.9)
        f = 900 * np.exp(-t * 1.6)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / 0.03) * np.exp(-t * 2) * 0.35
    if kind in ("tick", "ding"):
        t = t_arr(0.6)
        base = 1320 if kind == "tick" else 1760
        x = np.sin(2 * np.pi * base * t) + 0.5 * np.sin(2 * np.pi * base * 1.5 * t) * np.exp(-t * 8)
        return x * np.exp(-t * 7) * 0.35
    if kind == "sparkle":
        out = np.zeros(int(1.0 * SR))
        for i, n in enumerate([84, 88, 91, 96, 100]):
            m = marimba(n, 0.5) * 0.35
            j = int(i * 0.06 * SR)
            out[j:j + len(m)] += m[: len(out) - j]
        return out
    if kind == "tap":
        t = t_arr(0.05)
        return onepole_lp(rng.standard_normal(len(t)), 4000) * np.exp(-t * 120) * 0.6
    if kind in ("chime", "msg"):
        out = np.zeros(int(0.8 * SR))
        notes = [81, 88] if kind == "chime" else [76, 83]
        for i, n in enumerate(notes):
            m = marimba(n, 0.6) * 0.45
            j = int(i * 0.11 * SR)
            out[j:j + len(m)] += m[: len(out) - j]
        return out
    if kind == "end":
        t = t_arr(1.4)
        boom = np.sin(2 * np.pi * np.cumsum(40 + 30 * np.exp(-t * 8)) / SR) * np.exp(-t * 3)
        return boom * 0.6
    if kind == "ring":
        t = t_arr(0.9)
        trill = (np.sin(2 * np.pi * 22 * t) > 0)
        x = np.where(trill, np.sin(2 * np.pi * 1400 * t), np.sin(2 * np.pi * 1750 * t))
        return x * (t < 0.75) * 0.18
    if kind == "coins":
        out = np.zeros(int(1.3 * SR))
        for i in range(3):
            c = sfx("coin")
            j = int(i * 0.17 * SR)
            out[j:j + len(c)] += c[: len(out) - j] * (0.8 - i * 0.2)
        return out
    if kind == "coin":
        t = t_arr(0.5)
        x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, d in ((2100, 9), (3150, 12), (4400, 16)))
        x2 = np.zeros(len(t))
        j = int(0.07 * SR)
        x2[j:] = x[: len(t) - j]
        return (x + x2) * 0.12
    if kind == "type":
        out = np.zeros(int(1.4 * SR))
        for i in range(16):
            c = sfx("tap") * (0.4 + 0.3 * rng.random())
            j = int((i * 0.08 + rng.random() * 0.02) * SR)
            out[j:j + len(c)] += c[: len(out) - j]
        return out
    return np.zeros(10)


# ---------------- music ----------------
def music(total, end_start):
    bpm = 104
    beat = 60 / bpm
    buf = np.zeros((int((total + 1) * SR), 2))
    # F, C, Dm, Bb (I–V–vi–IV in F major)
    chords = [(53, [65, 69, 72]), (48, [64, 67, 72]), (50, [62, 65, 69]), (46, [62, 65, 70])]
    arp = [0, 1, 2, 1, 2, 0, 1, 2]
    bar = 0
    t = 0.0
    k, s, c, h, ho = kick(), snare(), clap(), hat(), hat(True)
    while t < total:
        root, triad = chords[bar % 4]
        add(buf, pad([n - 12 for n in triad], beat * 4 + 0.3), t, 0.22)
        for b in range(4):
            tb = t + b * beat
            if tb >= total:
                break
            add(buf, k, tb, 0.85)
            if b in (1, 3):
                add(buf, s, tb, 0.42)
                add(buf, c, tb, 0.3, 0.1)
            if b == 2 and bar % 2 == 1:
                add(buf, k, tb + beat / 2, 0.55)
            for e in range(2):
                add(buf, h if not (b == 3 and e == 1) else ho, tb + e * beat / 2, 0.22, 0.3)
            # bass: root on the beat, octave on the off-beat
            add(buf, bass(root - 12, beat * 0.45), tb, 0.55)
            add(buf, bass(root, beat * 0.35), tb + beat / 2, 0.38)
            # upbeat stab on the "and"
            add(buf, stab(triad), tb + beat / 2, 0.32, -0.25)
            # marimba hook from bar 2 on
            if bar >= 1:
                for e in range(2):
                    n = triad[arp[(b * 2 + e) % 8]] + 12
                    add(buf, marimba(n), tb + e * beat / 2, 0.16, 0.35)
        t += beat * 4
        bar += 1
    buf = buf[: int(total * SR)]
    # gentle fade-in, and fade out over the last 1.2 s
    n = len(buf)
    fade = np.ones(n)
    fi = int(0.15 * SR)
    fade[:fi] = np.linspace(0, 1, fi)
    fo = int(1.2 * SR)
    fade[-fo:] = np.linspace(1, 0, fo) ** 1.5
    return buf * fade[:, None]


def main():
    ad, cues_path = sys.argv[1], sys.argv[2]
    timing = json.load(open(f"{D}/timing.json"))[ad]
    cues = json.load(open(cues_path))
    total = timing["total"]
    n = int(total * SR)

    # voiceover
    vo = np.zeros((n, 2))
    for sc in timing["scenes"]:
        for ln in sc["lines"]:
            a, sr = sf.read(f"{D}/{ln['wav']}", dtype="float32")
            if a.ndim > 1:
                a = a.mean(axis=1)
            a = resample_poly(a, SR, sr) if sr != SR else a
            a = hp(a, 90)
            add(vo, a, ln["start"], 1.0)
    vo /= max(1e-6, np.abs(vo).max())
    vo *= 0.8

    # music, ducked under the voice
    end_start = timing["scenes"][-1]["start"]
    mus = music(total, end_start)
    env = np.abs(vo[:, 0])
    env = lfilter([1 - np.exp(-1 / (0.03 * SR))], [1, -np.exp(-1 / (0.03 * SR))], env)  # fast attack
    env = np.maximum.accumulate(env[::-1])[::-1] * 0 + env  # keep shape
    rel = np.exp(-1 / (0.35 * SR))
    sm = lfilter([1 - rel], [1, -rel], (env > 0.02).astype(float))
    duck = 1 - 0.62 * np.clip(sm * 1.4, 0, 1)
    mus = mus * duck[:, None] * 0.27

    # sound effects
    fx = np.zeros((n, 2))
    pans = {"coin": 0.3, "coins": 0.3, "ring": 0.4, "tick": -0.2, "pop": 0.0}
    for c in cues:
        g = {"whoosh": 0.5, "swish": 0.4, "stamp": 0.9, "pop": 0.45, "pops": 0.5, "shrink": 0.6, "tick": 0.5, "ding": 0.5, "sparkle": 0.6,
             "tap": 0.6, "chime": 0.7, "msg": 0.7, "end": 0.8, "ring": 0.5, "coins": 0.7, "coin": 0.8, "type": 0.5}.get(c["type"], 0.4)
        add(fx, sfx(c["type"]), c["t"], g, pans.get(c["type"], 0.0))

    mix = vo + mus + fx * 0.45
    r = lambda x: round(20 * np.log10(np.sqrt((x.mean(1) ** 2).mean()) + 1e-9), 1)
    print("  stems rms dB: voice", r(vo), "music", r(mus), "fx", r(fx * 0.45))
    # soft limiter
    peak = np.abs(mix).max()
    mix = np.tanh(mix / peak * 1.25) / np.tanh(1.25) * 0.89
    os.makedirs(f"{D}/out", exist_ok=True)
    sf.write(f"{D}/out/{ad}.wav", mix.astype(np.float32), SR)
    print(ad, "audio", round(len(mix) / SR, 2), "s, cues", len(cues))


if __name__ == "__main__":
    main()
