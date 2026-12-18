"""Measured motion + lighting QA for a rendered film (doesn't trust stills).

Usage: python3 -I scripts/qa/motion_check.py out/Film.mp4 [--csv out.csv]

Motion: frames are shrunk to 90x160 and blurred so film grain averages out, then the mean
absolute difference between consecutive frames (sampled at 10 fps) is measured. Stretches where
it stays under MOTION_FLOOR count as "still". Mid-film stills over STILL_MAX seconds are flagged;
the final hold is reported separately.

Lighting (2 fps, blurred so text strokes don't count as light): the hottest region is everything
at >= 60% of the frame's peak in linear light. Reports how many separate hot spots there are, how
much of the frame they cover, and the key-to-scene ratio (peak vs median, in stops). Dark pieces
should show 1 hot spot, a small hot area and a high ratio; "flat" frames have a large hot area or
a low ratio. Light-mode frames (median luma > 150) are skipped for the lighting check.
"""
import argparse
import subprocess
import sys

import numpy as np
from scipy import ndimage

W, H = 90, 160
MOTION_FPS, LIGHT_FPS = 10, 2
MOTION_FLOOR = 0.25   # mean |diff| (0-255) below this = nothing visibly moving; grain alone measures ~0.15-0.17 (V7)
STILL_MAX = 2.5       # seconds of stillness allowed mid-film
HOT_FRAC = 0.6        # hot region = linear luminance >= 60% of peak
FLAT_AREA = 0.12      # hot area above 12% of the frame = lit evenly
MIN_STOPS = 3.0       # key at least 3 stops (8:1) over the median


def frames(path, fps, sigma):
    cmd = ["ffmpeg", "-nostdin", "-v", "error", "-i", path, "-vf",
           f"fps={fps},scale={W}:{H}:flags=area,format=gray", "-f", "rawvideo", "-"]
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    n = W * H
    while True:
        b = p.stdout.read(n)
        if len(b) < n:
            break
        f = np.frombuffer(b, np.uint8).reshape(H, W).astype(np.float32)
        yield ndimage.gaussian_filter(f, sigma) if sigma else f
    p.wait()


def to_linear(v):
    v = v / 255.0
    return np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)


def motion(path):
    prev, diffs = None, []
    for f in frames(path, MOTION_FPS, 1.5):
        if prev is not None:
            diffs.append(float(np.abs(f - prev).mean()))
        prev = f
    d = np.array(diffs)
    still = d < MOTION_FLOOR
    runs, start = [], None
    for i, s in enumerate(list(still) + [False]):
        if s and start is None:
            start = i
        elif not s and start is not None:
            runs.append((start / MOTION_FPS, (i - start) / MOTION_FPS))
            start = None
    total = len(d) / MOTION_FPS
    return d, runs, total


def lighting(path):
    rows = []
    for i, f in enumerate(frames(path, LIGHT_FPS, 2.0)):
        t = i / LIGHT_FPS
        med = float(np.median(f))
        if med > 150:
            rows.append((t, "light-mode", 0, 0.0, 0.0, med))
            continue
        lin = to_linear(f)
        peak = float(lin.max())
        if peak < to_linear(np.array(60.0)):
            rows.append((t, "dark", 0, 0.0, 0.0, med))
            continue
        hot = lin >= HOT_FRAC * peak
        lab, n = ndimage.label(hot)
        sizes = ndimage.sum(hot, lab, range(1, n + 1)) if n else []
        spots = int(sum(1 for s in sizes if s >= 0.002 * W * H))
        area = float(hot.mean())
        stops = float(np.log2(peak / max(float(np.median(lin)), 1e-4)))
        verdict = "ok"
        if area > FLAT_AREA or stops < MIN_STOPS:
            verdict = "FLAT"
        elif spots > 2:
            verdict = "SPLIT"
        rows.append((t, verdict, spots, area, stops, med))
    return rows


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--csv")
    a = ap.parse_args()

    d, runs, total = motion(a.video)
    print(f"== Motion ({a.video}, {total:.1f}s) ==")
    print(f"   median frame change {np.median(d):.2f}, floor {MOTION_FLOOR}")
    bad = 0
    for s, ln in runs:
        end_hold = s + ln >= total - 0.15
        if end_hold:
            print(f"   final hold {ln:.1f}s from {s:.1f}s")
        elif ln > STILL_MAX:
            bad += 1
            print(f"   STILL {ln:.1f}s from {s:.1f}s  (over {STILL_MAX}s)")
    if not bad:
        print(f"   no mid-film still stretch over {STILL_MAX}s")

    rows = lighting(a.video)
    print("== Lighting (dark frames only) ==")
    judged = [r for r in rows if r[1] in ("ok", "FLAT", "SPLIT")]
    for t, v, spots, area, stops, med in rows:
        if v in ("FLAT", "SPLIT"):
            print(f"   {v:5s} {t:5.1f}s  spots {spots}  hot area {area*100:4.1f}%  key {stops:4.1f} stops")
    if judged:
        ok = sum(1 for r in judged if r[1] == "ok")
        print(f"   {ok}/{len(judged)} dark frames have one clear key "
              f"(median hot area {np.median([r[3] for r in judged])*100:.1f}%, "
              f"median key {np.median([r[4] for r in judged]):.1f} stops)")
    skipped = sum(1 for r in rows if r[1] == "light-mode")
    if skipped:
        print(f"   {skipped} light-mode frames skipped (not judged)")
    if a.csv:
        with open(a.csv, "w") as fh:
            fh.write("t,verdict,spots,hot_area,key_stops,median_luma\n")
            for r in rows:
                fh.write(",".join(str(x) for x in r) + "\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
