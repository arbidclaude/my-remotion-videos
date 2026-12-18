# CLAUDE.md

Remotion project (`src/Root.tsx`, `src/Composition.tsx`). Static assets live in `public/`.

## Reference videos: `public/reference/`

Screen recordings of Instagram Reels used as **style inspiration** for new compositions.
All are vertical phone captures (720×1640, ~24 fps) with Instagram UI on top. Ignore the UI
(Reels header, like/comment rail, caption, comment bar). Only the content on the monitor or laptop screen is the reference.

| File | Length | Storyboard |
|---|---|---|
| `ref-long.mp4` | 95.6 s | `storyboard-long.jpg` (48 tiles, 10 rows) |
| `ref-short.mp4` | 16.9 s | `storyboard-short.jpg` (9 tiles) |
| `ref-short-2.mp4` | 13.8 s | `storyboard-short-2.jpg` (7 tiles) |

Storyboards: 1 frame every 2 s, 5 columns, 480 px tiles, timestamp burned in at the top left.
`storyboard-long.jpg` is 2416×10976. To view it, crop it into 2-row chunks first, for example:
`ffmpeg -i storyboard-long.jpg -vf "crop=2416:2194:0:$((i*2194))" chunk-$i.jpg`.

Regenerate a storyboard:
```bash
ffmpeg -i ref-X.mp4 -vf "fps=1/2,scale=480:-2,drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='%{pts\:hms}':x=10:y=10:fontsize=28:fontcolor=yellow:box=1:boxcolor=black@0.7,tile=5xROWS:padding=4" -frames:v 1 storyboard-X.jpg
```

### ref-long.mp4: "Claude just killed it" (Claude replaces After Effects explainer, ~95 s)
- **Look:** dark charcoal background with a faint **perspective grid floor/wall** and a single **orange-red accent** (#ff4a1c-ish). Cinematic glow, bloom, light streaks and lens-flare crosshairs. Film grain and vignette.
- **Typography:** kinetic text, one phrase at a time. Small white sans lines ("you can create…", "without even opening") with **key words coloured orange**. Huge heavy extruded or bevelled words for punches ("After Effects?", "CLAUDE OPUS 5.5", "THIS", "CRAZY", "PRETTY INSANE" in a white-to-orange gradient). Monospace "prompt" text that types on with RGB-split or glitch ("Create a 15-second cinematic motion graphics sequence…").
- **UI motifs:** HUD panels, node diagrams (CLAUDE → .tsx → output.mp4), bezier easing-curve graphs, keyframe timelines, code panels with a "MOTION" preview card, film-strip frames ("frame by frame"), a red strikethrough over After Effects.
- **Contrast breaks:** full-screen **orange flashes** with giant black words (THIS / CRAZY), and paper-white **"FORM 2-B" / "FORM 9" questionnaire** inserts with a red hand-drawn line and a "NO KEYFRAMES" stamp.
- **Demos:** a dictionary card for "pro·ce·dur·al" in serif. A circle morphs to a square to an orange shape, with a prompt list ("Make this transition smoother", "Change the colour", "Slow this section down"). A dense keyframe-dot field. An "idea → working…" arc.
- **Pacing:** a new phrase every ~1–2 s, with fast whip, blur and glitch transitions between beats. It ends on "PRETTY INSANE", then fades to a dark screen with a single orange dot.

### ref-short.mp4: "This only took Claude 20 minutes" (product promo, ~17 s)
- **Look:** dark to **neon/lime green** (#8fe84a). Big chevron arrows sweep in from the sides with a green glow.
- **Beats:** "Be the **best** at what you do" (one green word with a cursor dot). Then big stat cards "95% ACCURACY", "99% SMARTER", "98% EFFICIENT" (huge outlined numerals, italic caps label). Then a light-mode leaderboard "Climb to the top" (green pill rows: You +1,000 EZ, Sam +500, Sarah +300) counting up. Then a white screen with a pill avatar ("Jimmy").
- **Pacing:** about 2 s per beat, with punchy scale-in and number count-ups. It switches between dark and light mode.

### ref-short-2.mp4: "5.5 is ridiculous at motion" (motion-designer reel, ~14 s)
- **Look:** **saturated orange** (#ff5a1f) full-bleed backgrounds, alternating with black and electric blue. Big bold condensed "CLAUDE." with a serif-italic "motion designer" subtitle. Tiny monospace HUD labels in the corners.
- **Beats:** title card, then a 3D extruded block wave with a glass sphere, then serif "on purpose" with an underline, then a black-and-white flow-field particle streak, then a blue "Render queue" UI dialog, then an orange starburst blob morph, then a dark "• Claude / motion designer / EVERY FRAME, ON PURPOSE." end card.
- **Pacing:** hard cuts about every 2 s, one strong visual idea per shot, Swiss/editorial layout.

### Common takeaways
- 9:16 vertical, but the content sits in a ~16:9 "screen", so a 16:9 composition also works.
- One accent colour per piece (orange, lime green), on a dark base, with occasional light-mode inserts for contrast.
- Kinetic typography carries the story. Emphasise 1–2 words per line with the accent colour.
- Beats last 1.5–2.5 s, with glitch, whip and blur transitions and big full-screen word slams for emphasis.

## Premium client re-edits (OPLA 2026 "Beyond the Grades")

Two vertical films were rebuilt from scratch in Remotion from client cuts (`public/input/v1.mp4` and `v2.mp4`, which are git-ignored because they're over 50MB):

| Composition | File | Length | Concept |
|---|---|---|---|
| `V1-YourDot` | `src/v1/V1.tsx` | 50.7 s | One continuous camera move. Dot → wave → layered waves → dot → code braces → phone UI → dot → pathway nodes → 3D starfield + 8,000+ counter → dot → full stop of "Grades." |
| `V2-GetThe60` | `src/v2/V2.tsx` | 54.0 s | Game HUD intro, then one continuous score chart. A custom projection tracks the line head through 8 chapters, then pulls back to reveal the full V-curve and 59/60. |

- **Shared toolkit** (`src/premium/`):
  - `lib.ts`: easing curves and `smoothKeys` (monotone-cubic camera keys).
  - `components.tsx`: `Kinetic` (word-by-word blur reveal with an accent light sweep), `Decode` (scramble text), `FilmLook` (grain + vignette), `Flash`, `Orb`.
  - `fonts.ts`: Inter and JetBrains Mono, loaded from `public/fonts`.
- **Look (current):** warm white paper (`PAPER #FBF7F0`) with ink type (`INK #1C1E24`), set in `src/premium/components.tsx`. `Ambience` adds drifting dust/bokeh and slow warm light leaks, `FilmLook` adds multiply paper grain and a warm vignette, and `Sparkles` is limited to 2 key moments per film. Headlines use a masked line reveal (lines wipe up from a hidden baseline with an easeOutExpo stagger and a light blur).
- **Music (current):** Mixkit free-licence tracks picked by the client (fetched, not committed): "Staring at the Night Sky" (V1) and "Finding Myself" (V2), in `public/audio/` with `ATTRIBUTION.md`. The splices are in `timeline.json` and use 0.8 s equal-power crossfades. The music `gain_db` is balanced per track before the −16 LUFS master.
- **Skill-driven upgrades:** V1 "8,000+" is a particle formation (`Formation`: glyphs sampled from canvas, burst → swirl gather → glint → implode, streak alpha falls with length; from motion-particles). V2 counts 0→59 on a critically damped curve with fixed digit slots and 0/30/60 axis ticks (from motion-charts). Both titles use a per-character masked reveal (`Kinetic chars`; from kinetic-typography).
- **Audio timelines:** `src/vN/timeline.json` holds the music edit (`[videoStart, musicStart, musicEnd]`) and the SFX cues `[t, name, gainDb, pan, maxDur?]`. A name starting with `@` is a real recorded sample from `public/sfx/` (Mixkit free licence, see `public/sfx/ATTRIBUTION.md`); any other name is synthesised in `mix.py` (`bloom`, `swell`, `riser`, `count`, `chip`…).
- **Mixing:** `python3 -I scripts/audio/mix.py src/v1/timeline.json public/audio/mix-v1.wav`. It ducks the music under blooms and normalises to −16 LUFS (true peak below −4 dBTP). Re-run it after changing any cue.
- **Sound pass (sound-effects skill):** every SFX is a real recording, with nothing synthesised: CC0 files in `public/sfx/cc0/` (committed, credits in `CREDITS.md`) plus Mixkit files.
  - **Mixkit files:** the Mixkit music, the Mixkit SFX and the mixed WAVs are git-ignored, because the Mixkit licence forbids redistributing the files. Run `scripts/audio/fetch-assets.sh` and then `mix.py` before rendering.
  - **Loudness:** the master targets −16 LUFS with true peak below −4 dBFS, measured on the exported MP4.
- **Beat sync:** `python3 -I scripts/audio/beatalign.py src/vN/timeline.json <hit times…> --apply [--plot beatgrid.png]` checks the beat grid against onsets, shifts each music segment and writes a `warp`.
  - **The warp:** a list of `[videoTime, storyTime]` points that moves every big hit onto a beat, with the clock speed kept between 0.8× and 1.25×.
  - **How it's applied:** the compositions read it (`makeWarp` in `lib.ts`), and `mix.py` maps the SFX cue times (written in story time) through it.
  - **Editing timings:** keep writing visual times and cues in story time, then re-run `beatalign.py` (`--apply`) and `mix.py`.
- **Transcribe a reference's voiceover:** `python3 -I scripts/transcribe.py <video> [--words]` (faster-whisper; `--words` gives word start times for captions).
- **Stills for review:** `node scripts/stills.mjs <compId> <outDir> <seconds…>`.
- **Rendering:** pass `--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`, because remotion.media is not reachable from the cloud container.

## V5 "How Claude works" (`src/v5/`)
- **Files:** `theme.ts` holds colours, the beat grid (`P`, `BAR`, `beat()`, `bar()`), the story times `T` and measured text widths. `chat.tsx` is the Claude-style chat, the spark and the camera zoom; `inside.tsx` is the six inside scenes; `V5.tsx` adds the iris between them, motion blur and audio.
- **Timing:** every scene change sits on a bar of Mixkit "Brainiac" (track starts at 10.231 s, a downbeat), so story time = video time, with no warp. Sound cues in `src/v5/timeline.json` are offset by each sample's measured attack, so the hits land within about one frame.
- **Safe zone:** the chat input stops at x = 990 so the send button stays clear of Instagram's right-hand icon column.
- **Look:** the chat and spark are our own drawings in the Claude style, not the official logo or a pixel copy of the app.

## Project memory
Start every new session by reading `docs/project-history.md` (people, preferences, delivered films, open ideas, tooling decisions).

## Motion and lighting rules
Before planning or reviewing a film, read `docs/motion-rules.md`, the single rulebook for direction, motion, lighting and measured QA (`python3 -I scripts/qa/motion_check.py out/Film.mp4`).

## Full reference library
Every Drive reference (39 files), with what to borrow, the 10 colour palettes and the code version of the AE glow: see `docs/reference-library.md`. Read it before planning any new video.

## Toolkit (installed and verified)
- **`@remotion/effects`** (After Effects-style WebGL effects): glow, shine, light leak, light trail, starburst, film burn, LUT/curves/levels, vignette, chromatic aberration, shatter, pixel dissolve, scanlines, TV signal off, zoom/lens/progressive blur, wave, turbulent displace, bevel, long shadows, iris/radial wipes, page turn…
  - Import each from its own path: `import { glow } from "@remotion/effects/glow"`, then wrap content in `<HtmlInCanvas width height effects={[glow({...})]}>` (from `remotion`).
  - **Render with the Vulkan GL backend**, or the effects output black frames in this container: `npx remotion render … --gl=vulkan`, and `REMOTION_GL=vulkan node scripts/stills.mjs …`. It is 2–3× slower, so use it only for compositions that use effects. WebGPU-only effects don't work here.
- **`@remotion/transitions`** (`TransitionSeries`, wipe/slide/fade/flip/clock-wipe, custom shader transitions) and **`@remotion/noise`** (`noise2D/3D` for organic drift instead of robotic motion).
- **Variable fonts** (`src/premium/fonts.ts`): `SANS_VAR` = Inter Variable (`'wght' 100–900`), `FLEX` = Roboto Flex (`'wght' 100–1000`, `'wdth' 25–151`, plus GRAD/XTRA/YOPQ axes). Animate with `fontVariationSettings`. Weight/width morphs are the signature kinetic-type move.
- **`Lab-ToolkitCheck`** (`src/lab/ToolkitCheck.tsx`): a 4 s smoke test of all of the above. Render its stills with Vulkan after any upgrade to confirm the toolkit still works.
- **`cinetic` skill** (launch films, kinetic type, logo reveals): a director's method, a Remotion kit and a library of finished moves (`frames.mjs library`), plus a frame-measuring `check`. Films are separate projects under `films/<name>/`. See the project note at the top of its SKILL.md (browser path, −16 LUFS, our rules win).
- **Remocn components** (940 MIT Remotion components from remocn.dev: type effects, transitions, UI scenes, templates):
  - **Install:** `node scripts/remocn-add.mjs <name> [...]`. The shadcn CLI can't run here (ui.shadcn.com is blocked), so this script fetches each component and its `@remocn/*` dependencies into `src/components/remocn/` and `src/lib/remocn/`.
  - **Find:** search the catalogue at `https://remocn.dev/llms-components.txt` or `https://remocn.dev/r/registry.json`.
  - **Fonts:** components read their font from `--font-geist-sans`, so wrap them in `style={{ ["--font-geist-sans" as string]: SANS }}`. They often paint their own background; override it to match the film.
  - **Imports:** they import through `@/` → `src/` (alias in `tsconfig.json`, `remotion.config.ts` and `scripts/stills.mjs`). Smoke test: `Lab-RemocnCheck`.
  - **Overlap:** cinetic is the default director; use Remocn as a parts bin when a needed move is missing.
- **`remotion-motion` skill**: finish quality on dark pieces (banding-free glows, BT.709, background checks). Our audio rules override its own.
- Not installed on purpose: real-footage tools (`@remotion/captions`, whisper, jump-cut skills) until we edit real footage; HyperFrames (a second engine); duplicate motion skills.

## Remotion Video Skill Combos
- **High-Impact Kinetic Typography + Real SFX**
  - Invoke: `remotion-best-practices` + `kinetic-typography` + `motion-launch-videos` + `sound-effects`
  - Purpose: Pairs per-letter kinetic reveals with launch-sting pacing and real audio recordings instead of synthesized beeps.
  - Note: `motion-launch-videos` builds standalone HTML-canvas films. Borrow its **pacing and beat structure only**; build the video in Remotion.
- **Smooth Editorial / SaaS Promo (With Critic Loop)**
  - Invoke: `remotion-best-practices` + `business-motion-film` + `haidrrrry-remotion-motion-graphics` + `sound-effects`
  - Purpose: Uses `haidrrrry`'s spring/easing discipline and `business-motion-film`'s built-in visual critic loop to polish transitions.
- **Data & Particle Storytelling**
  - Invoke: `remotion-best-practices` + `motion-particles` + `motion-charts` + `cinematic-camera`
  - Purpose: Combines dust/particle reveals with clean data counters while keeping colors grounded via `cinematic-camera`.
  - Note: `cinematic-camera`'s no-neon/no-glow restraint applies to calm or editorial pieces. Deliberately glowing, high-energy pieces may use glow (via `@remotion/effects`, checked with `remotion-motion`).

## Remotion Video Guardrails
- **Frame-Driven Motion Only:** Always animate using Remotion's `useCurrentFrame()`, `spring()`, and `interpolate()`. Never use GSAP (`gsap.to`) or CSS transitions/keyframes inside Remotion compositions, as they desync during headless MP4 rendering.
- **No Flat Linear Easing:** Avoid flat linear fades; use spring physics, staggered entrances, and snappier exits.
- **Two-Pass Audio Sync:** Lock and visually inspect the animation timing first, then run the `sound-effects` pass so SFX cues align strictly to finalized frame timestamps.
- **Visual Frame Check Before Done:** Before finishing any video task, review a contact sheet at one frame every 0.5 s, plus 8 fps strips of every fast move and transition, and full-resolution frames of anything suspicious, to catch text clipping, overlapping layers, off-center layouts, stepped blur and banding.
