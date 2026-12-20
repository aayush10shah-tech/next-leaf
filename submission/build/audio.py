"""Music, sound effects and the final mix. Everything is synthesized here, so there is nothing to license.
Reads work/voice.wav, work/timeline.json and work/events.json; writes work/mix.wav."""
import json
import numpy as np, soundfile as sf
from scipy.signal import butter, fftconvolve, resample_poly, sosfilt
SR = 48000
rng = np.random.default_rng(20)
tl = json.load(open("work/timeline.json")); events = json.load(open("work/events.json"))
N = int((tl["duration"] + 0.6) * SR)
def filt(x, f, kind): return sosfilt(butter(2, f, kind, fs=SR, output="sos"), x)
def tt(d): return np.arange(int(d * SR)) / SR
def put(buf, x, t, g=1.0, pan=0.0):
    i = int(max(0, t) * SR); x = x[: max(0, len(buf) - i)]
    buf[i:i + len(x), 0] += x * g * np.cos((pan + 1) * np.pi / 4) * 1.414
    buf[i:i + len(x), 1] += x * g * np.sin((pan + 1) * np.pi / 4) * 1.414
def fx(kind):
    if kind == "click":
        t = tt(.06); return filt(rng.standard_normal(len(t)), [1500, 5000], "band") * np.exp(-t * 100) * .8
    if kind == "leaf":  # a soft wooden pluck as a leaf appears
        t = tt(.18); return (np.sin(2 * np.pi * 660 * t) * np.exp(-t * 30) + .3 * np.sin(2 * np.pi * 1320 * t) * np.exp(-t * 55)) * np.minimum(1, t * 600) * .5
    if kind == "win":
        t = tt(1.0); return sum(np.where(t > d, np.sin(2 * np.pi * f * (t - d)) * np.exp(-(t - d).clip(0) * 6), 0) for f, d in [(523, 0), (659, .12), (784, .24)]) * .35
    raise ValueError(kind)
sfx = np.zeros((N, 2)); lib = {}
for e in events:
    lib.setdefault(e["kind"], fx(e["kind"])); put(sfx, lib[e["kind"]], e["t"], e["gain"] * (.88 + .24 * rng.random()), float(rng.uniform(-.15, .15)))
# Music: a small marimba pattern over a soft bass, four bars that repeat.
B = 60 / 92
def mid(m): return 440 * 2 ** ((m - 69) / 12)
def marimba(m, d=.9):
    t = tt(d); f = mid(m); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 5.5) + .28 * np.sin(2 * np.pi * 3.93 * f * t) * np.exp(-t * 16)) * np.minimum(1, t * 900)
def bass(m, d):
    t = tt(d); f = mid(m); return (np.sin(2 * np.pi * f * t) + .25 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 1.6) * np.minimum(1, t * 120) * np.minimum(1, (d - t) / .08)
CH = [([60, 64, 67, 72], 36), ([57, 60, 64, 69], 45 - 12), ([53, 57, 60, 65], 41 - 12), ([55, 59, 62, 67], 43 - 12)]
PAT = [(0, 0), (.75, 1), (1.5, 2), (2, 3), (2.75, 2), (3.5, 1)]
music = np.zeros((N, 2)); t0, bar = .9, 0
while t0 < tl["duration"] - 1.5:
    notes, low = CH[bar % 4]
    for b, i in PAT: put(music, marimba(notes[i] + 12), t0 + b * B, .12, (i - 1.5) * .25)
    put(music, bass(low + 12, 1.9 * B), t0, .16); put(music, bass(low + 12, 1.4 * B), t0 + 2.5 * B, .1)
    t0 += 4 * B; bar += 1
n = int(1.2 * SR); t = np.arange(n) / SR
ir = np.stack([filt(rng.standard_normal(n) * np.exp(-t * 5), 5000, "low") for _ in range(2)], 1); ir /= np.sqrt((ir ** 2).sum(0))
music += .22 * np.stack([fftconvolve(music[:, c], ir[:, c])[:N] for c in (0, 1)], 1)
music /= np.abs(music).max()
v, vs = sf.read("work/voice.wav"); v = filt(resample_poly(v, SR, vs), 80, "high"); v = np.pad(v, (0, max(0, N - len(v))))[:N]
env = fftconvolve(np.abs(v), np.hanning(int(.35 * SR)) / np.hanning(int(.35 * SR)).sum(), "same"); duck = 1 - .55 * np.clip(env / .05, 0, 1)
fade = np.minimum(1, np.arange(N)[::-1] / (1.4 * SR))
mix = v[:, None] * .95 + music * .105 * (duck * fade)[:, None] + sfx * .34 * (1 - .35 * np.clip(env / .05, 0, 1))[:, None]
mix /= max(1, np.abs(mix).max() / .97)
sf.write("work/mix.wav", mix, SR); print("mix", round(N / SR, 1), "s, peak", round(float(np.abs(mix).max()), 2))
