"""Write src/v6/timeline.json (V6 "Built Different") from a cue list pinned to BEATS, not seconds.

Every cue is [beat, sample, gainDb, pan, maxDur?, align] where align says which point of the
sample lands on the beat: "on" = its measured onset, "hit" = its main transient/peak (whooshes,
the trailer impact), "end" = risers (mix.py ends "riser" samples on the cue time by itself).
The offsets were measured from the files (50 ms / 5 ms envelopes, see docs/project-history.md).

    python3 -I scripts/audio/v6_cues.py && python3 -I scripts/audio/mix.py src/v6/timeline.json public/audio/mix-v6.wav public/audio/mix-v6-nobgm.wav
"""
import json

BEAT = 0.4799897
FPS = 30

# sample -> seconds from file start to the point we align ("on" onset / "hit" main transient)
ATTACK = {
    "clock-knob-spin": {"on": 0.105},
    "tick-click": {"on": 0.004},  # one click cut from Mixkit "Clock ticker single" (fetch-assets.sh)
    "gear-lock-metallic": {"on": 0.04, "hit": 0.20},
    "bass-hit-short": {"on": 0.065},
    "impact-epic-trailer": {"on": 0.17, "hit": 0.70},
    "whoosh-swirl": {"hit": 1.97},
    "light-aura": {"on": 0.45},
    "sparkle-wand": {"on": 0.06},
    "water-splash": {"on": 0.205, "hit": 0.41},
    "sand-swish": {"on": 0.03},
    "air-woosh-deep": {"hit": 0.49},
    "clockwork-mechanism": {"on": 0.015},
    "wine-glass-clink": {"on": 0.01},
    "ice-into-glass": {"on": 0.015},
    "rain-splashing": {"on": 0.135},
    "gentle-sea-wave": {"on": 0.28},
    "writing-on-stone": {"on": 0.15},
    "ticking-counter": {"on": 0.07},
    "wind-swoosh-cinematic": {"hit": 0.434},
    "chime-crystal": {"on": 0.10},
    "sparkle-touch": {"hit": 0.474},
    "air-woosh-quick": {"hit": 0.239},
    "transition-soft": {"hit": 0.454},
    "cc0/riser.ogg": {},
}


def lock_frame(beat):
    """the odometer's digit lock frames are beatF(...) (rounded), so ticks follow the frame"""
    return round(beat * BEAT * FPS) / FPS


CUES = []


BOOST = 7  # review: effects sat 10-30 dB under the music; the master still normalises to -16 LUFS


def cue(beat, name, gain, pan=0.0, max_dur=None, align="on", at_seconds=None):
    gain = gain + BOOST
    t = at_seconds if at_seconds is not None else beat * BEAT
    off = 0.0 if align == "end" else ATTACK[name][align]
    c = [round(t - off, 4), "@" + name, gain, pan]
    if max_dur:
        c.append(max_dur)
    CUES.append(c)


def spin(start, first_lock, final_gain=-22, base=-24, hook=False):
    """counter spin: a knob-spin rattle as the reels start, one tick per digit lock (8th notes)"""
    cue(start, "clock-knob-spin", -20 if hook else -23, 0.0)
    for i in range(4 if not hook else 3):
        b = first_lock + 0.5 * i
        g = (base - i) if i < 3 else final_gain
        cue(b, "tick-click", g + (4 if hook else 0), (-0.15, 0.15)[i % 2], at_seconds=lock_frame(b))


# ---------------- hook + 01 Roman sea concrete ----------------
spin(0.9, 2.5, hook=True)
cue(4, "bass-hit-short", -8)  # slam 1: the year locks on 50 BC
cue(4, "gear-lock-metallic", -12, align="hit")
cue(6.6, "writing-on-stone", -24, -0.2)  # the harbour starts drawing
cue(7, "gentle-sea-wave", -24, -0.5, 4.8)
cue(8, "water-splash", -17, -0.45, align="hit")  # wave hits the wall
cue(10.4, "gentle-sea-wave", -26, -0.5, 4.8)
cue(12, "water-splash", -19, -0.45, align="hit")
cue(16.2, "air-woosh-quick", -20, 0.1, align="hit")  # the loupe focuses
cue(17.25, "chime-crystal", -18, 0.15)  # crystals start growing
cue(20, "water-splash", -24, -0.45, align="hit")
cue(22.25, "sparkle-touch", -20, 0.15, align="hit")  # the crack is sealed
cue(24, "water-splash", -24, -0.45, align="hit")

# ---------------- seams: whoosh peaks on the dark frame, the counter spins ----------------
for b, start, first in [(28, 27.25, 29.25), (40, 39.25, 41.25), (52, 51.25, 53.25), (64, 63.25, 65.25), (80, 79.25, 81.25)]:
    cue(b, "whoosh-swirl", -16, 0.0, align="hit")
    spin(start, first)

# ---------------- 02 Iron Pillar ----------------
cue(28.05, "writing-on-stone", -25, 0.15)
cue(31.5, "rain-splashing", -16, 0.0, 3.0)  # rain for 1,600 years
cue(32, "ticking-counter", -24, 0.25, 2.45)  # the year counter runs 400 -> 2026
cue(37, "tick-click", -19, 0.2, at_seconds=lock_frame(37))

# ---------------- 03 Persian ice house ----------------
cue(42, "ice-into-glass", -14, 0.0)  # "Ice."
cue(43, "sand-swish", -17, -0.3)  # "In the desert."
cue(44.4, "wind-swoosh-cinematic", -17, 0.35, align="hit")  # "In summer." heat

# ---------------- 04 Lycurgus Cup ----------------
cue(53.6, "wine-glass-clink", -15, 0.0)
cue(55.2, "light-aura", -19, -0.2, 3.6)  # the light moves behind the glass
cue(60.1, "air-woosh-deep", -18, 0.0, align="hit")  # push into the glass
cue(60.9, "sparkle-touch", -22, 0.2, align="hit")  # nanoparticles

# ---------------- 05 Antikythera ----------------
cue(64.05, "writing-on-stone", -25, 0.0)
cue(67.4, "clockwork-mechanism", -13, 0.0)  # layers burst apart
cue(72, "gear-lock-metallic", -8, 0.0, align="hit")  # slam 2: snaps together on the biggest hit
cue(72, "bass-hit-short", -10, 0.0)
cue(72.5, "ticking-counter", -24, 0.15, 2.8)  # the gears run
cue(75.5, "sparkle-touch", -20, 0.3, align="hit")  # eclipse predicted

# ---------------- ending ----------------
cue(80.15, "air-woosh-quick", -22, 0.0, align="hit")  # the five fly in
cue(88, "cc0/riser.ogg", -17, 0.0, align="end")
cue(88, "impact-epic-trailer", -6, 0.0, align="hit")  # slam 3: "Just genius."
cue(88, "bass-hit-short", -8, 0.0)  # its low thump lands on the frame (the trailer body peaks 0.3 s later)
cue(88.6, "sparkle-wand", -18, 0.0)
for i in range(5):  # chips 1-5 light up, quieter each time
    b = 90.5 + 0.5 * i
    cue(b, "tick-click", -21 - i, (-0.4, -0.2, 0.0, 0.2, 0.4)[i])
cue(94.8, "transition-soft", -22, 0.0, align="hit")  # back to the big counter (loop)

CUES.sort(key=lambda c: c[0])
tl = {
    "duration": round(96 * BEAT, 3),
    "music": {
        "file": "public/audio/epical-drums-04.mp3",
        "segments": [[0, 24.98638, 71.4]],
        "fadeIn": 0.02,
        "fadeOut": 1.0,
        "gain_db": -3,
        "xfade": 0.05,
    },
    "sfx": CUES,
    "duck": ["@impact-epic-trailer", "@gear-lock-metallic", "@bass-hit-short"],
}
json.dump(tl, open("src/v6/timeline.json", "w"), indent=1)
print(len(CUES), "cues")
