"""Build the V3 (On Repeat) music bed from Mixkit "Sounds Good" (120 BPM, beat grid 0.02 + 0.5k s).

usage: python3 -I scripts/audio/v3_bed.py public/audio/sounds-good.mp3 public/audio/v3-bed.wav

Video timeline (video = music + 0.48 in the two normal sections, so every beat lands on 0.5 + 0.5k):
  0.00-0.48   silence (record whips in)
  0.48-16.10  music 0.00-15.62, normal (needle drop at 0.50)
  16.10-16.55 tape stop: playback rate 1 -> 0 (the record stops as we fall into the grooves)
  16.55-22.55 the breakdown slowed to 0.82x and muffled (low-pass): sick, heavy
  22.55-24.48 silence ("But...")
  24.48-46.50 music 24.00-46.02, normal: the drop hits exactly on the comeback (24.50)
"""
import subprocess
import sys

import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
src_path, out_path = sys.argv[1], sys.argv[2]
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src_path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
src = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)
DUR = 46.5
out = np.zeros((int(DUR * SR), 2))


def place(video_t, audio):
    a = int(video_t * SR)
    e = min(len(audio), len(out) - a)
    out[a : a + e] += audio[:e]


def resample_rate(start_s, rate_fn, n_out):
    """read src from start_s with a time-varying playback rate (cumulative phase), linear interpolation"""
    rates = rate_fn(np.arange(n_out) / SR)
    pos = start_s * SR + np.concatenate([[0.0], np.cumsum(rates[:-1])])
    i = np.clip(pos.astype(int), 0, len(src) - 2)
    f = (pos - i)[:, None]
    return src[i] * (1 - f) + src[i + 1] * f


def fade(x, fin, fout):
    n = len(x)
    g = np.ones(n)
    a, b = int(fin * SR), int(fout * SR)
    if a:
        g[:a] = np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    if b:
        g[-b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2
    return x * g[:, None]


# 1) intro groove
seg = src[int(0.0 * SR) : int(15.62 * SR)].copy()
place(0.48, fade(seg, 0.0, 0.0))
# 2) tape stop: rate falls from 1 to 0 over 0.45 s (quadratic ease)
n = int(0.45 * SR)
ts = resample_rate(15.62, lambda t: np.clip(1 - (t / 0.45), 0, 1) ** 1.6, n)
place(16.10, fade(ts, 0.0, 0.08))
# 3) the breakdown, slowed + muffled
n = int(6.0 * SR)
sick = resample_rate(16.02, lambda t: np.full_like(t, 0.82), n)
sos = butter(4, 900, btype="low", fs=SR, output="sos")
sick = sosfilt(sos, sick, axis=0) * 10 ** (-3 / 20)
place(16.55, fade(sick, 0.35, 0.45))
# 4) silence, then 5) the comeback on the drop
seg = src[int(24.0 * SR) : int(46.02 * SR)].copy()
place(24.48, fade(seg, 0.0, 0.0))

pk = np.max(np.abs(out))
out = out / pk * 0.95
pcm = (np.clip(out, -1, 1) * 32767).astype("<i2").tobytes()
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", out_path], input=pcm, check=True)
print("wrote", out_path, f"{DUR}s")
