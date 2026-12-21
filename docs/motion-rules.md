# Motion and lighting rulebook

The single place for craft rules. Sources: the Dec 18 research (`research_notes/Motion graphics with Claude guides/`),
the Drive video "Most Claude animations look cheap", the Cliptalk craft notes (`docs/reference-notes/cliptalk/`) and
our own reviews. CLAUDE.md guardrails win on conflict; Saad's preferences live in `docs/project-history.md`; what each
reference does (to borrow from) lives in `docs/reference-library.md`, including the 10 deep-study lessons
(objects turn into the next object, material grounds, light as an event, mirrored open/close).

## Direction (before any code)
- **A concept, not a template.** Test: would this frame be wrong for a competitor? If not, it's generic.
- **Numbers, not adjectives.** The brief lists goal, time, look (hex tokens, fonts, sizes), motion (eases,
  durations), shots, a BANNED list, and QA. The BANNED list grows after every render review.
- **Frame 0 is the thumbnail.** First words readable by 0.3 s, hook lands within 2 s, something new every 2–4 s.
- **Fonts on purpose.** Inter, JetBrains Mono and Instrument Serif are the "AI default" set: fine when chosen
  for a reason, but pick per brand rather than by habit.
- Report anything not checked as "not checked", never as passed.

## Motion
- One entrance ease (ease-out-expo `0.16,1,0.3,1`) and one move ease per film; exits 40–50% of the entrance,
  easing in. Arrive slow, leave fast.
- Springs by damping ratio: ~1.0 text/UI, ~0.8 cards, ~0.5 playful objects (Remotion's default is ~0.5, too
  bouncy for text). Rules of thumb, not measured truths.
- Staggers: characters 20–40 ms, words 60–120 ms, list items/cards 40–120 ms; a whole group over ~0.6 s feels slow.
  Start the next move when the last is 30–50% done.
- Holds: 0.5 s + 0.3 s per word; last line ≥ 2 s; a logo/end card holds 1.2–2 s. A one-word slam that repeats
  something already said may flash.
- A landed title holds **dead still**. Any slow push goes on the camera/background, never on the landed text.
- Swaps in place: the old text is gone before the new one is readable (no half-faded overlap).
- Anticipation and follow-through: wind up before big moves; parts keep moving after the body stops.
- **Fast moves (the "dash" recipe):** wind-up (lean back a few frames), squash into the move and stretch along it,
  a whoosh out and a skid/stop sound on landing, 2–4 fading afterimages, speed streaks plus a small dust/particle
  kick at the start, and the camera leading slightly in the direction of travel. Without these, a fast move
  "slides on ice". Use on cursors, cards, logos, anything that dashes.
- Zooms, push-ins and scale-ins use `interpolate(..., { output: 'perceptual-scale' })` (Remotion 4.0.546) so
  they feel even instead of rushing at the end.
- 3–5 transition types per film, each caused by something on screen (zoom through a button, iris from a click,
  object becomes the world, palette flip). Cut on the fastest frame of a move. Otherwise a hard cut on the beat.
- Text being read moves at most ~3 px per frame; settled text is never under ~28 px at 1080 wide.

## Fast moves (from the "make a dash feel fast" reference, Dec 21)
A fast move needs all of these, not just a short duration:
1. **Wind-up:** lean back for a few frames before going.
2. **Squash and stretch:** squash into the move, stretch along the direction of travel, settle back on stop.
3. **Sound:** a whoosh going out and a skid/impact when it stops.
4. **Afterimages:** 3-5 ghost copies along the path that fade fast (sample earlier times, lower opacity).
5. **Speed lines and dust:** a few streaks along the path, a small kick of particles at the start/stop.
6. **Camera leads:** the camera moves slightly ahead in the direction of travel, then settles.
Use for whips, punches and hero-object moves; never on text being read.

## Lighting (dark pieces)
- **One hot spot per frame, and it is the thing that moves** (motion draws the eye even more than brightness).
  Everything else falls off into darkness; secondary elements sit ~3 stops below (sRGB ~100/255 next to a white core).
- **Never light a group evenly** (a cloud of thoughts, a stack of cards, a grid of copies). Pick the active one;
  dim and defocus the rest.
- **Falloff follows inverse-square**, not a 2-stop radial gradient (visible edge): build ~14 stops on
  `1/(1+(r/r0)^2)` and move the glow with the subject each frame. No full-screen washes.
- **Rim light over flat fill**: text = gradient clipped to the glyphs, angled from the light; cards = inner
  shadow offset toward the light; SVG = edge-extract filter tinted warm.
- Warm key, shadows only slightly cool (the teal-orange grade is overused).
- `@remotion/effects` (Vulkan only): `glow` adds then clips, so orange glow on orange drifts yellow. Our orange
  scores ~0.48 luminance: threshold 0.6–0.75 blooms only a warm-white core; ≤ 0.3 on a subject-only canvas makes
  the orange itself glow. `vignette` has a movable `center` (track the subject); `shine` = the AE light sweep.
  `starburst` and `lightLeak` ship WebGPU-only shaders: test before relying on them.
- Fight banding: grain/dither over gradients; avoid wide smooth gradients at low luma.

## Sound
- Every move that matters gets a real recorded sound. First strong transient lands 1 frame after its picture,
  3–6 dB over the music; 2–3 alternate takes for any repeated sound. Compute beats from their index, never by
  adding a rounded beat. (Loudness and sourcing rules: CLAUDE.md.)

## Measured QA: `scripts/qa/motion_check.py`
`python3 -I scripts/qa/motion_check.py out/Film.mp4 [--csv f.csv]`
- **Motion:** frames shrunk to 90×160 and blurred so film grain averages out; flags mid-film stretches over 2.5 s
  where nothing visibly moves. Calibration: grain alone measures ~0.15–0.17, the floor is 0.25.
  On Dec 18 it found nothing in V7, and a 3.0 s still in V6 at 9.8 s.
- **Lighting (dark frames only, light-mode frames skipped):** counts separate hot spots (≥ 60% of peak, linear
  light), hot-area share and key-to-median ratio in stops. `FLAT` = hot area > 12% or key < 3 stops;
  `SPLIT` = more than 2 hot spots. Calibration on V7: 40/53 dark frames ok (median hot area 1.0%, key 4.4 stops);
  it flagged the thought cloud (6.5–11 s, SPLIT) and the evenly lit plan cards (19.5–22 s, FLAT), which match
  what review by eye found. Treat flags as "look at this frame", not automatic failures: a deliberate
  multi-light moment can be fine.
- Still do the visual checks from CLAUDE.md: contact sheet every 0.5 s, also at phone size (360 px wide), and 8 fps
  strips of fast moves.
- To try next (not yet tested here): `<HtmlInCanvasMotionBlur>` from `@remotion/motion-blur` as a replacement for
  our hand-rolled subframe blur, rendered with Vulkan.
