# V6 "Built Different": design spec

Composition `V6-BuiltDifferent` (`src/v6/`), 1080×1920, 30 fps, 46.08 s (1,382 frames, 96 beats).
Built with the video-shotcraft skill in **co-creation mode**. Saad approved the full plan (chapters,
copy, look, sound) in chat with "Built it!", so stages 0–3 are recorded here rather than re-asked.

## 1. Brief

- **What:** a faceless, vertical Instagram Reel. Five ancient inventions that beat modern technology
  at one specific thing each, told as a time-travel trip from 2026 and back.
- **Honest framing (agreed):** not "ancient tech was more advanced overall", but "ancient engineers
  solved problems we still struggle with". Every claim is sourced (section 9).
- **Audience:** general Instagram viewers. Goal: watch time, saves and comments ("Which one shocked
  you most? 1–5").
- **Constraints:** on-screen text only (no voiceover); keep key content out of Instagram's right-hand
  icon rail (x > 985) and bottom caption zone (y > 1500); no emojis; facts must be accurate.

## 2. Requirement to execution

| Requirement | Execution |
|---|---|
| Hook in the first seconds | 2026 AD shows on frame 0; the odometer rewinds to 50 BC and locks on the first big drum hit (1.92 s); the hook line follows at 2.2 s. |
| One idea carrying the film | The time-travel year counter: big at the start, then a HUD label that rolls to each invention's date, and back to 2026 at the end. |
| Five inventions, each clear | One chapter each, one protagonist action each (crack seals, rain vs rust, heat vs ice, light behind glass, gears assemble). |
| Readable on a phone | Captions 66 px Inter 700 (accent word in Instrument Serif italic, gold); labels 30 px JetBrains Mono; tags 30 px. |
| Engagement | Ending group shot of the five with numbered chips 1–5 that light up, "Which one shocked you most?" and "COMMENT 1–5". |
| Loop | Last frame = frame 0 (the big "2026 AD"): measured mean pixel difference 0.94/255 (film grain only). |
| Two versions | `bgm` input prop: with music (`mix-v6.wav`) and SFX only (`mix-v6-nobgm.wav`, same SFX level), same timeline. |

## 3. Visual direction (tokens)

- **Palette:** Champagne Gold (`#2E1A05 #5C3311 #A66B2E #D1A450 #F2D7A4 #FFF5E1`) on dark warm stone
  (`#140E09`, dithered PNG `public/fx/v6-stone.png` from `scripts/v6_stone.py`, so no 8-bit banding).
  Only the cup chapter adds jade and ruby (it is about colour); rust, heat and ice use muted accents.
- **Material:** gold blueprint line art with a soft glow (drop-shadow 4 px), faint copper grid, film grain (screen, 5%).
- **Type:** Inter 700/800 (captions, counter), Instrument Serif italic (one accent word per line), JetBrains Mono (labels, tags).
- **Motion personality** (energy: medium-high, tone: serious-curious): draw-on 30f `bezier(0.4,0,0.3,1)`,
  captions blur-slide 20f out-cubic, mechanical locks with out-back overshoot, holds ≥ 1 s on key facts,
  slow pushes (2–3.5%) so no hold is frozen.
- **Styleframe:** skipped, as the stage allows when a strict reference exists. The palette came from
  Saad's palette reference video, the look was approved in the plan, and it was checked with Remotion stills
  before the full build.
- **Budgets:** light effects ≤ 2 (cup backlight, "genius." halation); frame-level slams ≤ 3, ≥ 16 beats apart
  (b4 counter lock, b72 gears assemble, b88 "Just genius.").
- **Recorded deviation (P4):** the blueprint draw-on appears in every chapter. It is the film's base drawing
  language (like ink on paper), not a repeated protagonist move; each chapter's protagonist action differs.

## 4. Chapter to shot-card map

| Chapter | Card · variant | Demo source read |
|---|---|---|
| Counter (all) | `odometer-digit-roll` | `demos/data/odometer-digit-roll/OdometerDigitRoll.tsx` |
| Counter big → HUD → big | `title-demote-to-label` · A | card parameters (20f inOut cubic) |
| Every drawing | `wall-reveal-moves` · `wireframe-draw-on` | `demos/ui-entrance/wall-reveal-moves/WireframeDrawOn.tsx` |
| Captions | `blur-slide` | `demos/typography/blur-slide/BlurSlide.tsx` |
| Chapter seams | `shot-transitions` · B dark tunnel | `demos/transition/shot-transitions/DarkTunnelTransition.tsx` |
| 04 cup backlight | `light-play-moves` · `spotlight-sweep` | `demos/effects/light-play-moves/SpotlightSweepReveal.tsx` |
| 05 gears | `space-camera-moves` · `exploded-view` | `demos/camera/space-camera-moves/ExplodedView.tsx` |
| Ending "Just genius." | `light-play-moves` · `halation-bloom` | `demos/effects/light-play-moves/HalationBloom.tsx` |
| Ending group shot | aesthetic rule Q8 (outro group photo) | card rule, no demo copied |

Adaptations: vertical frame and blueprint drawings instead of UI screenshots (no product UI is replicated,
so hand-drawn art is allowed under Q1); the dark-tunnel push is along Z (forward) because the story is
"travelling through time"; exploded-view runs flat-draw → tilt → burst → hover → reverse assembly so the
gears "assemble" on the beat.

## 5. Storyboard

| # | Time (s) | Beats | Shot | Key motion |
|---|---|---|---|---|
| 1 | 0–2.7 | 0–5.6 | Big counter 2026 AD rewinds to c. 0050 BC | odometer spin from b0.9; digits lock on 8th notes; slam 1 at b4 |
| 2 | 2.2–13.4 | 4.5–28 | 01 Roman sea concrete: harbour wall draws, waves hit on downbeats | counter demotes to HUD (b5.4); "This concrete is 2,000 years old." → "Seawater made it stronger." → "Modern concrete in the sea needs repairs within decades." |
| 3 | 7.7–12.5 | 16–26 | Loupe on the wall: crack, crystals grow across it and seal it | "Roman concrete grows crystals in seawater."; label AL-TOBERMORITE CRYSTALS |
| 4 | 13.4–19.2 | 28–40 | 02 Iron Pillar: pillar draws, 7.2 m; rain; ordinary iron rusts away while the counter runs 400 → 2026 | "1,600 years in the open air." → "Barely any rust."; protective-layer label |
| 5 | 19.2–25.0 | 40–52 | 03 Yakhchal: dome cutaway, ice pit | "Ice." (ice drops) / "In the desert." (dunes) / "In summer." (sun, 40°C) on three beats → "No fridge."; 0°C inside |
| 6 | 25.0–30.7 | 52–64 | 04 Lycurgus Cup: jade when lit from the front, the light moves behind, ruby; push into the glass | "Glass that changes colour." → "Made with nanotechnology, 1,600 years ago."; label gold + silver particles 50–100 nm |
| 7 | 30.7–38.4 | 64–80 | 05 Antikythera: blueprint, tilt, layers burst, hover, snap together, gears run, eclipse | "A 2,000-year-old computer." → slam 2 at b72 → "Nothing like it for over 1,000 years."; labels 30+ bronze gears, predicts eclipses |
| 8 | 38.4–46.1 | 80–96 | Back to 2026: the five fly in (group shot), numbered | "No electricity. No chips." → "Just genius." (slam 3 at b88, halation) → "Which one shocked you most?" + chips 1–5 light up → counter returns to the centre (loop) |

All seams are dark-tunnel pushes on downbeats b28, b40, b52, b64, b80 (old scene pushes out 12f, motes
streak through the dark field, new scene arrives from scale 0.6 + blur 12 in 11f) with the counter spin.

## 6. Timeline in beats

`src/v6/theme.ts` is the single source of truth: `SHOTS`, `MOVES` (counter), `TAGS`, `CAPS` are all in
beats; `beatT(n) = n × 0.4799897 s`, `beatF(n) = round(beatT(n) × 30)`. SFX cues are generated from beats
by `scripts/audio/v6_cues.py` (no raw frame numbers), aligned on each sample's measured onset or main hit.

## 7. Music

Mixkit "Epical Drums 04" (Grigoriy Nuzhny, orchestral hybrid), free licence, fetched by
`scripts/audio/fetch-assets.sh`. Fitted grid 125.003 BPM (librosa beat track + least-squares line fit, residual
max 12.8 ms, mean 3.5 ms; 0.5×/1×/2× candidates compared in `src/v6/beat_data.json`). The edit starts at
music beat 52 (24.986 s, a downbeat) so the slams sit on strong downbeat hits: b4 → 26.91 s, b72 → 59.55 s
(the track's strongest hit, after a two-bar breakdown under the exploded view), b88 → 67.23 s. Effects are
gained so the SFX-only stem sits about 4.5 LU under the full mix, and the slams duck the music
(`duck` list in the timeline); master −16 LUFS, true peak < −4 dBTP.

## 8. Sound (real recordings only)

Odometer: knob-spin rattle at each spin start, one tick per digit lock (quieter each tick), a bass hit +
metal lock on the hook lock. Seams: a swirl whoosh peaking on the dark frame. 01: stone-writing scratch
while drawing, sea wave bed, splashes on the downbeats the waves hit, crystal chime, sparkle when sealed.
02: rain for the time-lapse, ticking counter, final tick. 03: ice into glass ("Ice."), sand swish
("In the desert."), wind swoosh ("In summer."). 04: wine-glass clink, light aura swell as the light moves
behind, deep woosh into the glass, sparkle on the particles. 05: clockwork burst, metal lock + bass hit on
the assembly, ticking as the gears run, sparkle on the eclipse. Ending: soft woosh as the five fly in,
riser → trailer impact ("Just genius.") → sparkle wand, five chip ticks descending, soft transition for the loop.
Sources: `public/sfx/ATTRIBUTION.md` (Mixkit SFX free licence) and `public/sfx/cc0/CREDITS.md` (riser, CC0).

## 9. Facts and sources

| Claim on screen | Source |
|---|---|
| Roman marine concrete: volcanic ash + lime + seawater; seawater grows Al-tobermorite and phillipsite crystals that reinforce it; harbours ~2,000 years old | M. D. Jackson et al., "Phillipsite and Al-tobermorite mineral cements produced through low-temperature water-rock reactions in Roman marine concrete", *American Mineralogist* 102 (2017) |
| Cracks fill with new crystals (self-healing) | L. M. Seymour, A. Masic et al., "Hot mixing: Mechanistic insights into the durability of ancient Roman concrete", *Science Advances* 9 (2023) |
| Modern concrete in seawater needs repairs within decades | University of Utah press release on Jackson et al. (2017): modern marine concrete structures "crumble within decades" |
| Iron Pillar of Delhi: c. 400 AD, 7.2 m tall, barely rusted in the open air; a thin protective film forms (phosphorus-rich iron) | R. Balasubramaniam, "On the corrosion resistance of the Delhi iron pillar", *Corrosion Science* 42 (2000) 2103–2129 (built under Chandragupta II, AD 375–414; "withstood corrosion for the last 1600 years"; phosphate passive film) |
| Yakhchal: Persian ice houses from c. 400 BC; winter ice kept through desert summers; dome walls ~2 m thick at the base | H. Jørgensen, "Yaḵčāl", *Encyclopaedia Iranica* (2012); B. Hosseini & A. Namazian, *METU JFA* 29:2 (2012) (Meybod dome ~2.4 m thick at the base; practice dated before c. 400 BCE); H. Pochee & O. Wilton, PLEA 2017 (~2 m walls) |
| Lycurgus Cup: 4th century AD; jade green lit from the front, red lit from behind; gold-silver nanoparticles ~50–100 nm | British Museum, object 1958,1202.1 (4th century; green and red); D. Barber & I. Freestone, *Archaeometry* 32 (1990) (silver-gold particles ~50–100 nm); I. Freestone et al., "The Lycurgus Cup — A Roman nanotechnology", *Gold Bulletin* 40 (2007) |
| Antikythera mechanism: c. 100 BC (2nd–1st century BC); 30 surviving bronze gears; predicted eclipses; nothing comparable for over 1,000 years | T. Freeth et al., *Nature* 444 (2006) ("constructed around the end of the second century BC"; predicted lunar and solar eclipses; "technically more complex than any known device for at least a millennium afterwards"); T. Freeth et al., *Scientific Reports* 11 (2021) (30 surviving bronze gearwheels) |

Diagrams are simplified illustrations (crystal shapes, gear counts in the drawing, thermometer readings). On the real mechanism the eclipse glyphs sit on the back Saros dial; the film shows the same event on the front dial, as the Moon pointer meeting the Sun pointer.

## 10. Copy changes from the approved plan (and why)

| Plan | Film | Why |
|---|---|---|
| "It's getting stronger." | "Seawater made it stronger." | The studies show seawater reactions strengthened it; "still getting stronger" overstates it. |
| "Roman harbours have lasted 2,000 years." | dropped | It repeated the hook's "2,000 years old" (rule F2: no repeated information). |
| "Seawater grows crystals inside it." | "Roman concrete grows crystals in seawater." | After the "modern concrete" line, "it" was ambiguous. |
| "Modern concrete in seawater needs repairs…" | "Modern concrete in the sea needs repairs…" | Fits the line width (899 px → under the 880 px safe width). |
| "Made with nanotechnology, 1,600 years ago." | "Made with nanoparticles, over 1,600 years ago." | The Romans did not engineer it knowingly, and c. 350 AD is about 1,680 years ago (review). |
| Loupe label "Al-tobermorite crystals" | "New crystals fill the cracks" | Crack sealing is shown by the 2023 lime-clast study (calcite); Al-tobermorite is the seawater-grown reinforcement. |
| 03 "No electricity." | "No fridge." | The ending says "No electricity. No chips."; a repeated tagline is cut (rule F2). |
| Counter years | 50 BC, 400 AD, 400 BC, 350 AD, 100 BC (each with "c.") | Dates rounded honestly to each invention's century. |

## 11. Measurement record (sound-design §4.6, music-beat-sync §5)

- **Render pipeline:** Remotion 4.0.546, pre-mixed 48 kHz WAV (`mix.py`) → AAC 320 kb/s in MP4, delivery re-encode with audio copied.
- **Output audio offset:** 0 samples (normalised cross-correlation of the rendered track against `mix-v6.wav`, correlation 1.000), so `OUTPUT_AUDIO_OFFSET_SEC = 0`. Measured Dec 11 on `out/qa/v6-r2.mp4` and confirmed by the independent review on the final render.
- **Beat re-test on the rendered audio:** 125.007 BPM; the five seams and three slams fall within 0.8 frames of the measured beats.
- **Sample attack offsets** (start of file to the aligned point), measured with 5 ms envelopes: `tick-click` 0.004 s (a single click cut from Mixkit #1061, whose original file is an 11-click burst); `impact-epic-trailer` transient 0.70 s (its low body peaks about 0.30 s later, so a `bass-hit-short` lands on the frame too); whoosh peaks (`whoosh-swirl` 1.97 s, `air-woosh-quick` 0.239 s, `air-woosh-deep` 0.49 s); the rest are in `scripts/audio/v6_cues.py` (`ATTACK`).
- **Independent review (Dec 12):** fixed after it: the hard-edged nanoparticle wash, stepped blur on the push into the glass and the "Just genius." crash zoom (10 → 24 and 8 → 16 samples), text sizes (labels and tags 32 px, closing prompt 58 px, "COMMENT 1–5" 40 px, larger chips), a longer closing hold, the hook year standing still 29f before it moves, single-click ticks, louder effects with ducking, the "0°C" label clear of the arrows, the pillar clear of the tag, the gear label moved out of 3D, and the copy changes in section 10. Not changed: projected shadows in the exploded view and an orbit on the mechanism (Q7); the odometer card's 45f post-lock stillness (29f, so the hook keeps moving).
