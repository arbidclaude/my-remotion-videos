# Motion and lighting rules (Dec 18 research)

Distilled from `research_notes/Motion graphics with Claude guides/` (written guides + lighting
research) and the Drive video "Most Claude animations look cheap". Our CLAUDE.md guardrails still win.

## Direction (before any code)
- **A concept, not a template.** Test: would this frame be wrong for a competitor? If not, it's generic.
- **Numbers, not adjectives.** The brief lists goal, time, look (hex tokens, fonts, sizes), motion (eases,
  durations), shots, a BANNED list, and QA. The BANNED list grows after every render review.
- **Frame 0 is the thumbnail**; the hook lands within 2 s; something new every 2–4 s.
- **Fonts on purpose.** Inter, JetBrains Mono and Instrument Serif are the "AI default" set. Fine when chosen
  for a reason, but pick per brand rather than by habit.
- Report anything not checked as "not checked", never as passed.

## Motion
- One entrance ease (ease-out-expo `0.16,1,0.3,1`) and one move ease per film; exits 40–50% of the entrance,
  easing in. Arrive slow, leave fast.
- Springs by damping ratio: ~1.0 text/UI, ~0.8 cards, ~0.5 playful objects (Remotion's default is ~0.5, too bouncy for text).
- Staggers: words 60–120 ms, list items 40–80 ms; start the next move when the last is 30–50% done.
- Holds: 0.5 s + 0.3 s per word; last line ≥ 2 s. A landed title holds **dead still**: any slow push goes on
  the camera/background, never on the landed text.
- Anticipation and follow-through: wind up before big moves; parts keep moving after the body stops.
- Zooms, push-ins and scale-ins use `interpolate(..., { output: 'perceptual-scale' })` (Remotion 4.0.546),
  so they feel even instead of rushing at the end.
- 3–5 transition types per film, each caused by something on screen (zoom through a button, iris from a click,
  object becomes the world). Cut on the fastest frame of a move. Otherwise a hard cut on the beat.
- Text being read moves at most ~3 px per frame.

## Lighting (dark pieces)
- **One hot spot per frame**, and it is the thing that moves (motion attracts the eye even more than brightness).
  Everything else falls off into darkness; secondary elements sit ~3 stops below (sRGB ~100/255 next to a white core).
- Never light a group of copies evenly. Pick the active one; dim/defocus the rest.
- **Falloff follows inverse-square**, not a 2-stop radial gradient (visible edge): build ~14 stops on
  `1/(1+(r/r0)^2)` and move the glow with the subject each frame. No full-screen washes.
- **Rim light over flat fill**: text = gradient clipped to the glyphs angled from the light; cards = inner shadow
  offset toward the light; SVG = edge-extract filter tinted warm.
- Warm key, shadows only slightly cool (the teal-orange grade is overused).
- `@remotion/effects` notes (Vulkan only): `glow` adds then clips, so orange glow on orange drifts yellow.
  Our orange scores ~0.48 luminance: threshold 0.6–0.75 to bloom only a warm-white core; ≤0.3 on a subject-only
  canvas to make orange itself glow. `vignette` has a movable `center` (track the subject); `shine` = AE light sweep.
  `starburst` and `lightLeak` ship WebGPU-only shaders: test before relying on them.
- Fight banding: dither/grain over gradients, avoid wide smooth gradients at low luma.

## Sound
- First strong transient lands 1 frame after its picture, 3–6 dB over the music; 2–3 alternate takes for any
  repeated sound. Compute beats from their index, never by adding a rounded beat.

## QA additions
- `scripts/qa/motion-check.sh out/Film.mp4` measures frozen stretches (ffmpeg freezedetect) and per-second
  brightness (avg, 90th percentile, peak). Dark pieces: p90 far below peak = one hot spot; p90 near peak = flat.
  Thresholds are starting points; calibrate against V5/V7.
- Contact sheet also at phone size (360 px wide), plus a blurred greyscale "squint" sheet: one bright blob per frame.
- To try next (not yet tested here): `<HtmlInCanvasMotionBlur>` from `@remotion/motion-blur` as a replacement
  for our hand-rolled subframe blur, rendered with Vulkan.
