"""Write src/v7/timeline.json (V7 "Think it through") from the same beat grid as src/v7/theme.ts.

Every cue is placed so the sample's measured attack lands on the visual hit.
Keep CLICK/BPM/T in sync with theme.ts, then run:
  python3 -I scripts/audio/v7_timeline.py && python3 -I scripts/audio/mix.py src/v7/timeline.json public/audio/mix-v7.wav
"""
import json

BPM = 123.65
BEAT = 60 / BPM
CLICK = 4.1
DUR = 28.0
DROP_IN_TRACK = 15.43  # Deep Urban: the kick enters here


def b(n):
    return CLICK + n * BEAT


T = dict(
    typeA=0.12, typeEnd=3.2, pull=3.3, click=CLICK, thread=b(10), threadEnd=b(13.5),
    straighten=b(15.5) - 0.45, cardsWorld=b(15.5) + 0.25, peel=b(16) + 0.02,
    tick=[b(18), b(20), b(22), b(24), b(26)], pullAll=b(26.6), followType=b(27.4),
    followSend=b(30), select=b(32.5), retype=b(32.5) + 0.38, chart=b(37.5), fold=b(39.5), spark=b(41.5), word=b(43.5),
)

# measured attack (s) of each sample: time from file start to the hit
ATT = {
    "keyboard-typing": 0.18, "ui-select-click": 0.0, "light-sweep-magic": 1.41, "air-woosh-deep": 0.19,
    "wind-swoosh-short": 0.10, "shimmer-sparkle-sweep": 0.87, "sparkle-touch": 0.45, "transition-soft": 0.43,
    "glass-plate-slide": 0.07, "tick-click": 0.015, "air-woosh-quick": 0.09, "switch-tap": 0.0,
    "ui-popup-dry": 0.04, "whoosh-swirl": 1.67, "impact-deep-whoosh": 0.36, "light-aura": 0.74,
    "stardust-swish": 0.54, "sweep-short": 0.34,
}


def bez_ease(x, x1=0.65, y1=0.0, x2=0.35, y2=1.0):
    # cubic-bezier ease (same as easeInOut in lib.ts), solved for t by bisection
    lo, hi = 0.0, 1.0
    for _ in range(60):
        m = (lo + hi) / 2
        bx = 3 * (1 - m) ** 2 * m * x1 + 3 * (1 - m) * m * m * x2 + m ** 3
        lo, hi = (m, hi) if bx < x else (lo, m)
    m = (lo + hi) / 2
    return 3 * (1 - m) ** 2 * m * y1 + 3 * (1 - m) * m * m * y2 + m ** 3


def head_time(u):
    # time at which the thread head reaches spline parameter u
    a, c = T["thread"], T["threadEnd"]
    lo, hi = a, c
    for _ in range(60):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if bez_ease((m - a) / (c - a)) < u else (lo, m)
    return lo


cues = []


def cue(hit, name, gain, pan=0.0, maxd=None):
    t = max(0.0, hit - ATT[name])
    c = [round(t, 3), "@" + name, gain, pan]
    if maxd:
        c.append(maxd)
    cues.append(c)


# 1. the prompt is typed in macro (two passes of the 2.4 s loop)
cue(T["typeA"] + 0.18, "keyboard-typing", -17, -0.05)
cue(T["typeA"] + 2.4, "keyboard-typing", -18, -0.05, 0.72)
# 2. send: the click lands on the drop, light sweeps the box, the thoughts burst out
cue(CLICK, "ui-select-click", -9, 0.15)
cue(CLICK + 0.2, "light-sweep-magic", -17, 0.2)
cue(CLICK + 0.5, "air-woosh-deep", -10)  # the camera punches through the box
for i, (t, pan) in enumerate([(CLICK + 1.25, -0.45), (CLICK + 2.35, 0.45), (CLICK + 3.4, -0.35)]):
    cue(t, "wind-swoosh-short", -20 - i, pan)
# 3. the thread: a shimmer as it enters, a touch of light on each useful thought
cue(T["thread"] + 0.3, "shimmer-sparkle-sweep", -19)
for k, pan in enumerate([-0.3, 0.25, -0.25, 0.3, -0.15]):
    cue(head_time((k + 1) / 6), "sparkle-touch", -21, pan, 0.9)
# 4. the thread straightens into the spine, the cards swing out
cue(T["cardsWorld"], "transition-soft", -15)
cue(T["peel"] + 0.05, "glass-plate-slide", -17, 0.2)
for k, tk in enumerate(T["tick"]):
    cue(tk - 0.3, "air-woosh-quick", -24, -0.2 if k % 2 else 0.2)
    cue(tk, "tick-click", -9, -0.25)
# 5. the follow-up and the live edit
cue(T["pullAll"] + 0.15, "air-woosh-quick", -18)
cue(T["followType"] + 0.18, "keyboard-typing", -19, 0.1, 0.75)
cue(T["followSend"], "ui-select-click", -11, 0.15)
cue(T["followSend"] + 0.3, "stardust-swish", -19, -0.2, 1.2)  # pulse up the spine
cue(T["followSend"] + 0.45, "sparkle-touch", -19, -0.1, 0.9)  # Day 1 lights up
cue(T["select"], "switch-tap", -15, 0.1)
cue(T["retype"] + 0.18, "keyboard-typing", -21, 0.0, 0.8)
cue(T["chart"] - 0.2, "air-woosh-quick", -19, 0.2)
cue(T["chart"], "ui-popup-dry", -15, 0.3)
# 6. the fold, the last point of light, the logo
cue(T["fold"] + 0.15, "sweep-short", -16)
cue(T["spark"] - 0.02, "transition-soft", -15)
cue(T["spark"], "impact-deep-whoosh", -9)
cue(T["spark"] + 0.3, "light-aura", -17)
cue(T["word"] + 0.25, "shimmer-sparkle-sweep", -22, 0.1)

cues.sort(key=lambda c: c[0])
tl = {
    "duration": DUR,
    "music": {
        "file": "public/audio/deep-urban.mp3",
        "segments": [[0, round(DROP_IN_TRACK - CLICK, 4), round(DROP_IN_TRACK - CLICK + DUR + 0.2, 4)]],
        "fadeIn": 0.3,
        "fadeOut": 1.6,
        "gain_db": -3,
        "xfade": 0.05,
    },
    "duck": ["@impact-deep-whoosh"],
    "sfx": cues,
}
json.dump(tl, open("src/v7/timeline.json", "w"), indent=1)
print(len(cues), "cues; spark", round(T["spark"], 3), "word", round(T["word"], 3))
