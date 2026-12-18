# Written guides: how creators make premium motion graphics with Claude (2026)

Scope: written guides, blog posts, X articles (read via threadnavigator mirrors), docs and GitHub READMEs, Jan–Dec 2026. Most of the material dates from after the Remotion Agent Skills launch (Jan 20, 2026) and the Claude Opus 5.5 launch (Sep 22, 2026). cliptalk.pro was not re-read.
Project tags used below: **[HAVE]** = our repo already does this (per CLAUDE.md / docs), **[NEW]** = not in our pipeline yet, **[PARTIAL]** = we do part of it.
Source caveat: several sources (Arqam/dev.to, Nervegna, vanja.io) openly re-state the same core cheat sheet (Florence/@flxrnc, Movez, HyperFrames `motion.md`). Repeated numbers therefore don't count as independent confirmation. HyperFrames' rules say they were "measured frame by frame from the official HyperFrames launch films". The others are practitioner opinion.

## 1. What step-by-step workflows do the most-shared creators use (prompt structure, planning docs, style references, iteration loops)?

### Takeaway
The viral "one prompt" films are mostly marketing. The repeatable method is a gated pipeline: lock the format and concept, extract a reference's grammar into a style guide, write a numeric brief (every adjective replaced by a number) plus a shot list on a beat grid, approve stills, then animate, then critic loops (preferably by a reviewer agent that didn't build the work), then the sound pass, then the final render. "The prompt is 10% of the video, the other 90% is the harness."

### Cited Findings
**The "one prompt" myth**
- Thariq (Claude Code team): "the post: 'Claude one-shot this' the prompt: 10k characters with good takes plus skills, examples and API keys". Movez says the "prompt is 10% of the video. The other 90% is the harness." (Oct 4, 2026) — [Movez Substack](https://movez.substack.com/p/how-to-build-motion-design-studio)
- The most-viewed Opus 5.5 music video (Donald, "Claude Pop", 2.1M+ views) came from about 9,500 characters of dictated brief and a 12-hour autonomous run. The "Pip" robot film used a 19,000-character brief. A watercolour short took 163 model calls and about 6¾ h — [Movez](https://movez.substack.com/p/how-to-build-motion-design-studio)
- Remotion published the full multi-prompt history behind its own launch video. One widely shared January report said the one-prompt result was "extremely bland, untasteful, stock-looking" and took "2-3 days of work" — [vanja.io, Nov 14 2026](https://vanja.io/motion-graphics-claude-code/)
- Cost: a clean 26-s launch film was priced at about $1.18. A 12-hour unguided run cost $2,175 "and it wasn't better" — [Adarsh Subham, Medium, Oct 6 2026](https://medium.com/@adarsh.subham55/i-made-13-motion-films-with-claude-in-10-days-heres-why-most-ai-videos-still-look-mid-87e2dc10b570)

**Gated pipelines**
- Movez's "director's brief" skeleton has 9 parts: film in one line, references, tools & keys, character bible / identity lock, beat sheet (hook in 2 s, payoff every 3–5 s), on-screen text plan, workflow gates, critique loop and deliverables. The gates are "Plan → rig → stills → animatic → full pass → polish → audio → render. Don't skip gates." The animatic is rendered at 960×540 with placeholder audio "Fix pacing before polish." — [Movez](https://movez.substack.com/p/how-to-build-motion-design-studio)
- Adarsh's order is "reference → storyboard options → stills → approve → then motion". Before any storyboard, write the metaphor, the hook (0–2 s, "Never 'Introducing…'"), the hit (about 25–35% in, on the music drop) and the payoff. His test is "would this frame be wrong for a competitor? If yes, you have a concept." He asks the model for 3 concepts and scores them — [Adarsh](https://medium.com/@adarsh.subham55/i-made-13-motion-films-with-claude-in-10-days-heres-why-most-ai-videos-still-look-mid-87e2dc10b570)
- Format skeletons (Adarsh):
  - Launch film, 15–30 s: tension → hit → proof → relief.
  - UI-morph loop, 10–20 s.
  - Explainer, 45–75 s: pain → promise → 3 steps → proof → brand.
  - 9-second vertical: hook → demo → logo lockup at about 6.5 s.
  - Source: [Adarsh](https://medium.com/@adarsh.subham55/i-made-13-motion-films-with-claude-in-10-days-heres-why-most-ai-videos-still-look-mid-87e2dc10b570)
- seeco's default product-film shot line: 0–2 s HOOK, 2–5 PROBLEM (shown, not told), 5–9 REVEAL (through a real interaction), 9–13 PROOF (one screen or one number), 13–16 CLOSE (readable logo + CTA). "Every beat needs an entry state, an exit state and a reason." — [Arqam Waheed, dev.to, Oct 26 2026](https://dev.to/arqamwd/how-i-make-motion-videos-with-claude-opus-55-the-full-setup-prompts-and-numbers-2g09)

**Brief templates**
- Arqam's fill-every-line brief (built on Florence's structure): GOAL / OUTPUT / TIME (s × fps = frames) / LOOK (hex, ONE accent, face/weight/size/tracking) / MOTION (beziers, damping ratios, durations in frames) / SHOTS (frame ranges, one hero move per shot, handoff type, "default to the cut") / CAMERA / IDENTITY LOCK / ASSETS ("if missing, stop and ask") / BANNED / QA (stills at frames […], contact sheet, my OK, then full render). He writes GOAL first, then TIME — [Arqam](https://dev.to/arqamwd/how-i-make-motion-videos-with-claude-opus-55-the-full-setup-prompts-and-numbers-2g09)
- Florence's "10 pebbles" for a directed motion prompt: SUBJECT, TIME, PALETTE (exact hex), TYPE (e.g. "Archivo 800, 96 px, -0.04 em"), SHOTS, EASING (a curve, not an adjective), HOLDS, BANS, QA, LOOP. "Change the nouns, keep the numbers." (Dec 7, 2026) — [Florence, Fable 5.2 Motion Playbook](https://threadnavigator.com/thread/2120207374250049675/)
- In Florence's controlled test (Nov 2, 2026), the same model and the same earbuds shot were prompted two ways. The vague 3-adjective prompt returned "dark navy space, a glowing halo ring, bloom, particles, spinning buds and a made-up tagline". The directed 448-word prompt needed 15 follow-ups over 4 review rounds — [Florence, Opus 5.5 Motion Lab](https://threadnavigator.com/thread/2105311836190978392/)

**References and real assets**
- To analyse a reference, extract frames with ffmpeg (every 0.5 s, or a 1 fps contact sheet). Then write `docs/style_guide.md` (palette hex, type family/weight/tracking, shot lengths, transition types, camera moves, grain, how text enters and exits) and `docs/shotlist.md`. "Take the grammar of the reference, never its content." Wait for OK before code — [Movez](https://movez.substack.com/p/how-to-build-motion-design-studio); [Adarsh](https://medium.com/@adarsh.subham55/i-made-13-motion-films-with-claude-in-10-days-heres-why-most-ai-videos-still-look-mid-87e2dc10b570)
- "Naming a style beats describing one." Grouped by look, the most-viewed films of the September wave were: cinematic grain + timecode (~17M views), gold wireframe/blueprint documentary (~14M), UI morph on white (900K+, the most-bookmarked) and soft glass (~187K) — [Adarsh](https://medium.com/@adarsh.subham55/i-made-13-motion-films-with-claude-in-10-days-heres-why-most-ai-videos-still-look-mid-87e2dc10b570)
- Use real assets. Tony Dinh's TypingMind reel replaced a $1,000+ agency video with 3 extra lines: the URL, "use actual product screenshot, logo, assets" and "must have music". Keep one session per brand, so the renderer and audio pipeline get reused — [Movez](https://movez.substack.com/p/how-to-build-motion-design-studio)
- Facts from the raw source: an AI web-fetch summary invented "4.5 million generations a day, 30+ models" and the wrong brand colour (cyan instead of lime). "Never trust a summary for numbers, names or colours." — [Adarsh](https://medium.com/@adarsh.subham55/i-made-13-motion-films-with-claude-in-10-days-heres-why-most-ai-videos-still-look-mid-87e2dc10b570)

**Iteration practice**
- Scene table first (Scene | On-screen text | Motion | Length | Notes). Ask for one change at a time, use a single transition type for simple pieces, and ask for a start-frame table per scene. "Mark anything you did not check as 'not checked'. Do not report it as passed." (Oct 18, 2026) — [junetapa](https://junetapa.com/en/blog/dev/posts/ai-tools/claude-code-remotion-ai-motion-graphics.html)
- Review frames, not videos. "Say what you see, not how to fix it", as short bullet lists. Run a director review in a fresh subagent "that never saw the build". For long films, write one shared plan, then build scenes in parallel subagents (Oct 15, 2026) — [interpt](https://interpt.co/blog/claude-code-motion-graphics/)
- Engram (Oct 17, 2026):
  - Ask for 3 look references, then an HTML storyboard (one pencil sketch per scene with its line) before animating.
  - Give notes "with the second it happens" ("At 0:04, slower in, faster out").
  - Save the finished format as a reusable skill.
  - Source: [Engram](https://engram.media/guides/motion-skills)
- John Heibel's PDoom repo: Opus wrote `ANIMATION_GUIDE.md` to brief parallel subagents (9 chapters in `src/ch/`) and wrote `STORYBOARD.md` after the first generation — [Movez](https://movez.substack.com/p/how-to-build-motion-design-studio)

**Effort, scope and prompt style**
- Effort. Movez: the viral one-shots ran on xhigh or max, with medium for small fixes. Florence on Fable 5.2: "run High, not Max". In Simon Willison's test, Max returned no image after running out of thinking tokens. Artificial Analysis index scores: High 62, Xhigh 62, Max 65, at $9.08 / $14.83 / $26.54 per task. "Iterate on Medium, build on High." — [Movez](https://movez.substack.com/p/how-to-build-motion-design-studio); [Florence Fable playbook](https://threadnavigator.com/thread/2120207374250049675/). *(Conflict: Movez's advice is for Opus 5.5 and Florence's is for Fable 5.2, so they may not transfer to each other.)*
- "Finishing work" block: done = full MP4 renders + every QA check passes with its number + NOTES.md. A failed render or a timeout counts as an ordinary obstacle. "Don't stop to ask if you should continue." An ownership sentence ("This film is yours… Approved without asking: rendering drafts, writing QA scripts…") made the model clean up repeated code in about half of tries — [Florence Fable playbook](https://threadnavigator.com/thread/2120207374250049675/)
- Fewer, better rules: Fable 5.2 "follows style rules closely". Old "never" lines pile up and backfire. Write limits as numbers ("at most 2 render processes"). In Mollick's Portals project, a 204-section, 87,500-word rulebook cut output from 30+ to about 12 worlds a day. Keep shared rules under 40 lines — [Florence Fable playbook](https://threadnavigator.com/thread/2120207374250049675/)
- Matt Shumer: Fable "lacks a 'taste for removal'" and adds labels and subheaders nobody asked for. Lock the style with examples before the full build — [Florence Fable playbook](https://threadnavigator.com/thread/2120207374250049675/)

### Inferences
- [HAVE] We already have most of the gates: plan-first approval (project-history), reference library + storyboards, beat grid (V5 `theme.ts`), contact-sheet QA, independent review (V6/V7 tasks). [NEW] items worth adopting:
  - (a) An explicit *concept test* ("wrong for a competitor?") and the metaphor/hook/hit/payoff quartet in the plan doc.
  - (b) A *960×540 animatic* gate before polish.
  - (c) A "finishing work / not checked ≠ passed" clause in our QA reporting.
  - (d) A `motion tokens` file (eases, durations, staggers) shared across a film. Our `src/premium/lib.ts` partly does this [PARTIAL].
- The 25–35% "hit" position matters for our 45–55 s films: the drop/flip should land around 12–18 s, not at the end.

### Gaps
- Sahil's Dec 2026 Medium guide ("pick the music first, librosa, give Claude ears") couldn't be read in full: sahilships.medium.com is blocked in this sandbox and Exa returned only the TL;DR. Charlie Hills' "5 fixes" (Oct 12, 2026) is paywalled. The visible summary is: real data, one font, one icon pack, Lottie files, MP4 export.
- I found no rigorous A/B evidence that gated pipelines beat one-shots, beyond single-creator anecdotes and Florence's single controlled pair.

## 2. What specific technical tricks do guides recommend for Remotion (spring configs, interpolate easing, motion blur, 3D/CSS perspective, noise, @remotion/effects, transitions)?

### Takeaway
The Remotion-specific advice reduces to a few rules:
- Drive everything from `useCurrentFrame()`.
- Use `Easing.bezier(0.16,1,0.3,1)` / `Easing.spring({damping:200})` inside `interpolate`.
- Use the new `output:'perceptual-scale'` for any scale or zoom.
- Use `<HtmlInCanvasMotionBlur>` (180° shutter, 8 samples) on fast moves.
- Use `@remotion/three` with `<ThreeCanvas>` and no `useFrame()` for 3D.
- Use `@remotion/gsap` to port GSAP timelines deterministically. This is forbidden by our guardrails, so treat it as a concept only.

Spring numbers are best expressed as a damping ratio.

### Cited Findings
**Remotion APIs**
- Remotion's official skill `timing.md`:
  - Drive motion with `interpolate()` over explicit frame ranges, clamped.
  - `Easing.spring({ damping: 200 })` = "smooth push with no bounce". `Easing.bezier(0.16, 1, 0.3, 1)` matches CSS cubic-bezier.
  - Multiple easings take an array of n−1 items.
  - Keep `interpolate()` inline in `style` and prefer the individual `scale`/`translate`/`rotate` CSS properties, so Studio can edit them.
  - `posterize: 3` samples every third frame, for a stepped look.
  - Source: [remotion-dev/skills timing.md](https://raw.githubusercontent.com/remotion-dev/skills/main/skills/remotion-best-practices/remotion-markup/timing.md)
- `interpolate(..., { output: 'perceptual-scale' })` makes the visible area change linearly ("at halfway this returns Math.sqrt(0.5)"). It handles zero and negative (mirrored) scales and is recommended for scale and camera zoom. Merged July 15, 2026 (PR #8994) — [Remotion interpolate docs](https://www.remotion.dev/docs/interpolate/); [PR #8994](https://github.com/remotion-dev/remotion/pull/8994). The GSAP equivalent concept is `ExpoScaleEase` — [GSAP docs](https://gsap.com/docs/v3/Eases/ExpoScaleEase/)
- `<HtmlInCanvasMotionBlur>` (`@remotion/motion-blur`, since v4.0.529):
  - Averages time-offset snapshots: `shutterAngle` default 180 (half a frame centred on the current frame), `samples` default 8 (max 64).
  - `disabled` can be keyframed (v4.0.530). `disabledInPreview` (v4.0.545).
  - Call `useCurrentFrame()` in a child, not in the wrapper. Pass the composition width/height.
  - With `<Video>`, all samples share the media frame.
  - Source: [Remotion docs](https://www.remotion.dev/docs/motion-blur/html-in-canvas-motion-blur.md)
- vanja.io's Remotion "motion mode":
  - `@remotion/gsap` (since 4.0.517) "builds a paused GSAP timeline and seeks it to the current frame".
  - 3D via `@remotion/three` with the rules "wrap 3D in `<ThreeCanvas>`, and never use `useFrame()`".
  - Transitions, light leaks, Lottie and Rive have official packages.
  - A `useBeats()` hook returning `beat(n)`, `bar(n)`, `mark('drop')`, with a 2.5D camera rig, grain and seam transitions.
  - Source: [vanja.io](https://vanja.io/motion-graphics-claude-code/)
- OpenReplay's common failures: everything animating at once (missing `<Sequence from>` offsets), wrong length (fps not stated, so set `durationInFrames` explicitly), robotic motion (linear interpolate, so switch to `spring()` or `easing`). Stagger via `from={60 + i*30}` so each sequence's `useCurrentFrame()` resets (Jun 4, 2026) — [OpenReplay blog](https://blog.openreplay.com/making-videos-claude-code-remotion/)
- Keep motion conventions (brand colour, preferred spring damping, type scale, default durations) in CLAUDE.md. "Agents are mediocre at inventing motion-design taste but excellent at executing taste you can articulate." (Apr 2, 2026) — [Mejba Ahmed](https://www.mejba.me/blog/claude-code-remotion-youtube-motion-graphics)

**Springs**
- Damping ratio = damping / (2·√(stiffness·mass)): 1.0 never bounces, 0.7–0.85 reads premium, 0.4–0.6 playful, under 0.3 cartoon. "Remotion's default spring (mass 1, damping 10, stiffness 100) works out to 0.5." Position and size may bounce. Opacity and colour never do (Material 3 rule) — [Nervegna, Oct 21 2026](https://nervegna.substack.com/p/how-to-build-a-motion-design-studio); [HyperFrames motion.md](https://github.com/heygen-com/hyperframes/blob/main/skills/hyperframes/references/motion.md)
- Florence's mapping by job: 1.0 for UI, text, "anything people read"; 0.8 (one small bounce) for products, cards, logos; 0.5 (two bounces) for characters, mascots, comedy — [Florence Fable playbook](https://threadnavigator.com/thread/2120207374250049675/)
- seeco: "one spring personality per kind of object". Small UI snaps, panels settle, the camera glides, headlines land hard and hold, mascots bounce on purpose. "If everything overshoots, nothing feels precise." — [Arqam](https://dev.to/arqamwd/how-i-make-motion-videos-with-claude-opus-55-the-full-setup-prompts-and-numbers-2g09)
- Retargeting springs: when a value changes target several times (cursor, container width), don't restart. Sum one closed-form spring per change (`track(t, keys)`) so motion stays continuous and any frame is renderable alone. Tab indicator trick: leading edge on a stiffer spring (k 320, d 30) than the trailing edge (k 140, d 22), so it stretches. Text inside a morphing box enters 0.08 s after the morph starts and leaves 0.1 s before the next one — [Movez](https://movez.substack.com/p/how-to-build-motion-design-studio)

**Motion blur and sharpness**
- Subframe motion blur for raw HTML: 4 subframes over half a frame (180° shutter), blended with `ffmpeg tmix`. It costs 4× render time, so use it for finals only. Static content stays sharp — [Arqam](https://dev.to/arqamwd/how-i-make-motion-videos-with-claude-opus-55-the-full-setup-prompts-and-numbers-2g09). Florence's 3D films used 16–32 subframes on a 0.45 shutter — [Florence Fable playbook](https://threadnavigator.com/thread/2120207374250049675/)
- Blur magnitude target: a fast move (0.3–0.6 s) peaks at 6–12 px of blur on text-sized elements and 15–20 px full-frame, horizontal-only on horizontal moves — [HyperFrames motion.md](https://github.com/heygen-com/hyperframes/blob/main/skills/hyperframes/references/motion.md)
- Florence: cap motion blur on the hero's face so it reads, and make focus follow the subject's real depth every frame — [Florence Fable playbook](https://threadnavigator.com/thread/2120207374250049675/)
- Sharpness rules:
  - Draw text/UI on its own layer *after* depth-of-field or blur.
  - ≥1 texel per output pixel at the closest framing (capture UI at 2–3× for push-ins).
  - Grain ≤0.02, chromatic aberration about 0.0025.
  - PNG frames to the encoder, CRF ≤18.
  - Never put `will-change` on anything the camera scales.
  - Snap resting text to whole pixels.
  - Source: [Arqam](https://dev.to/arqamwd/how-i-make-motion-videos-with-claude-opus-55-the-full-setup-prompts-and-numbers-2g09)

**Determinism, banding and render speed**
- Determinism: seeded noise only (mulberry32), never `Math.random`, no carried state. "Every spring is a closed-form function of t … no integration across frames." Seek check: frame 300 rendered cold must equal frame 300 rendered after 299 — [Florence Fable playbook](https://threadnavigator.com/thread/2120207374250049675/); [Movez](https://movez.substack.com/p/how-to-build-motion-design-studio)
- Banding: "Full-screen linear gradients on dark grounds band under H.264; use a radial gradient, a solid fill or a solid plus a local glow". "An accent at 5% opacity disappears in compression: 15–25% for atmosphere" — [HyperFrames look.md](https://github.com/heygen-com/hyperframes/blob/main/skills/hyperframes/references/look.md)
- Headless Chromium uses the CPU (SwiftShader) by default. `--use-angle=vulkan --enable-gpu --ignore-gpu-blocklist` gave about 0.3 s/frame at 1080p with DOF on an RTX 2050 — [Arqam](https://dev.to/arqamwd/how-i-make-motion-videos-with-claude-opus-55-the-full-setup-prompts-and-numbers-2g09)

### Inferences
- [NEW, cheap win] `output: 'perceptual-scale'` exists in our installed Remotion 4.0.546, but nothing in `src/` uses it (grep). Every camera zoom/push-in and scale-in should adopt it.
- [PARTIAL] We do custom subframe motion blur (V1–V4) and have `@remotion/motion-blur` installed in `node_modules`. `<HtmlInCanvasMotionBlur>` (v4.0.529+, so available) could replace hand-rolled sampling, with keyframeable `disabled` to limit cost to fast moves. It needs a Vulkan/GL check in this container before adoption (the docs don't state a GL requirement, but our effects need `--gl=vulkan`).
- [NEW] Specifying springs as damping ratios, plus a per-object "spring personality" table (UI 1.0 / cards 0.8 / mascots 0.5), is a cleaner spec language than raw stiffness/damping.
- [NEW] The summed-springs `track()` retarget pattern is useful for our cursor/selection-box moves (V1/V2 `Cursor`, `SelectBox`). It avoids restarts.
- [HAVE] Frame-driven only, noise via `@remotion/noise`, no GSAP. `@remotion/gsap` would technically be deterministic, but our guardrail bans GSAP, so port the concepts only (ExpoScale → perceptual-scale; `power3.in` exits → `Easing.bezier(0.7,0,0.84,0)`).

### Gaps
- I found no written guide that benchmarks `@remotion/effects` (glow, bloom, light leak) quality or gives recommended parameter values. Guides mostly *ban* glow/bloom by default (see Q3).
- I found no source on whether `HtmlInCanvasMotionBlur` and `HtmlInCanvas` effects stack cleanly in the Vulkan backend. The docs only say nesting needs Chrome ≥157.0.8080.0 (server-side from v4.0.534).
- Which `@react-three/drei` helpers are safe under the no-`useFrame` rule is unverified, per [vanja.io](https://vanja.io/motion-graphics-claude-code/).

## 3. What do guides say separates viral/premium results from cheap ones?

### Takeaway
"Cheap" is the model's defaults:
- centred title on a gradient
- everything fading or sliding up at once
- one ease on everything
- glow, particles, corner labels
- default fonts
- titles that keep breathing after they land

Premium comes from a named look with exact numbers, an idea or metaphor, a strong frame 0, ease-by-role with springs, motion with cause (transitions caused by something on screen, cuts on the fastest frame), dead-still landed titles, real assets and facts, and sound designed with the picture.

### Cited Findings
**Default "tells" to avoid**
- HyperFrames' "defaults that look generated":
  - "breathing, floating or pulsing loops standing in for motion on titles and UI"
  - "titles that keep sliding or scaling after they land"
  - "a slow creeping scale on a title or a slow push late in a scene"
  - "bounce on UI; click rings; every scene entering the same way; every element fading and sliding up"
  - "The same `power2.out` at 0.5 s on everything is the flat default that makes a film feel generated."
  - Source: [HyperFrames motion.md](https://github.com/heygen-com/hyperframes/blob/main/skills/hyperframes/references/motion.md)
- *Conflict:* Florence/Arqam recommend "a slow 2% push" during text holds so the frame isn't dead. Adarsh says "the camera never stops… with a slow push under every hold". HyperFrames calls "a slow push late in a scene" and creeping title scale a generated tell, and says landed titles are "dead still; the motion moves to the next element, the camera or the world behind". A possible reconciliation: the push is on the camera/world, never on the title itself, and never late in a scene — [Arqam](https://dev.to/arqamwd/how-i-make-motion-videos-with-claude-opus-55-the-full-setup-prompts-and-numbers-2g09); [Adarsh](https://medium.com/@adarsh.subham55/i-made-13-motion-films-with-claude-in-10-days-heres-why-most-ai-videos-still-look-mid-87e2dc10b570); [HyperFrames motion.md](https://github.com/heygen-com/hyperframes/blob/main/skills/hyperframes/references/motion.md)
- Ban defaults *by name* (a generic "avoid the AI look" just swaps defaults). The list: centred title on gradient, everything fading in at once, fade-and-slide-up on every element, centred-everything layouts, purple/blue gradients, glow/bloom/neon/lens flares, decorative particle bursts, corner labels and frame borders, spinning turntables, text that moves while being read, dead time. Grow the list after every render — [Arqam](https://dev.to/arqamwd/how-i-make-motion-videos-with-claude-opus-55-the-full-setup-prompts-and-numbers-2g09); [Movez](https://movez.substack.com/p/how-to-build-motion-design-studio)
- Default-font tell: "Inter, Space Grotesk, Instrument Serif, Geist and JetBrains Mono are where generated design lands; use them when the brand does, not by default." "Left alone, the same brief comes out with the same look run after run." — [HyperFrames look.md](https://github.com/heygen-com/hyperframes/blob/main/skills/hyperframes/references/look.md)
- "Brief contagion": hundreds of identical showreel prompts produced reels that "rhyme". Kit Langton called the one-liner look "fully commodified" within a week — [Movez](https://movez.substack.com/p/how-to-build-motion-design-studio); [Adarsh](https://medium.com/@adarsh.subham55/i-made-13-motion-films-with-claude-in-10-days-heres-why-most-ai-videos-still-look-mid-87e2dc10b570)

**What premium work does instead**
- Transitions with a cause: use 3–5 kinds per film, each "caused by something on screen". At most a third of beat seams are hard cuts. "Worlds never crossfade into each other." The measured catalogue (from HyperFrames' own launch films):
  - Zoom through a button: 0.6 s track with blur, then the button scales from 8% to 250% in 0.35 s with a strong ease-in.
  - Object becomes the world: a card grows past the frame in 0.65 s, with surroundings blurring about 15 px.
  - Morph: a container goes 110→880 px in 0.2 s `power3.out` with a horizontal blur of 12→0.
  - Carry across: the result goes 1→0.6 with a 6 px blur peak.
  - Colour flood: about 0.4 s.
  - Whip: 0.13–0.3 s, and the arriving element sharpens in about 0.13 s.
  - Iris from the click point: 0.15 s.
  - Dip cut: darken about 40% for 3 frames before a hard cut.
  - Blur swap: 8 px over 0.13–0.2 s.
  - Source: [HyperFrames motion.md](https://github.com/heygen-com/hyperframes/blob/main/skills/hyperframes/references/motion.md)
- Cut at the fastest frame of a move, with matching direction and speed on both sides. A click into a new screen is a match cut on the click's rebound, and "the new screen comes in slightly large and settles" — [HyperFrames motion.md](https://github.com/heygen-com/hyperframes/blob/main/skills/hyperframes/references/motion.md)
- Title-entrance variety (never fade + slide-up each time):
  - Per-word blur 6 px→0 + opacity over 0.13 s, 0.067 s apart, no translate.
  - Per-word grey→ink 0.07–0.1 s apart.
  - Whole line blur 8 px→0 over 0.13–0.2 s.
  - Per-letter 0.1 s apart for names.
  - Title behind the subject matte.
  - Slot-machine word roll at about 0.1 s per roll.
  - Source: [HyperFrames motion.md](https://github.com/heygen-com/hyperframes/blob/main/skills/hyperframes/references/motion.md)
- Frame 0 is the thumbnail. "Open with the motif already moving and the first word of the hook on screen", and make every beat readable with the sound off — [Adarsh](https://medium.com/@adarsh.subham55/i-made-13-motion-films-with-claude-in-10-days-heres-why-most-ai-videos-still-look-mid-87e2dc10b570)
- Cursor as an actor: it glides on curved paths, dips about 10% on the click, and "every click causes the next change". A "too alive" layer for energetic films only: background scroll, drifting sparks, subtle camera sway, a scale punch on stressed words — [Adarsh](https://medium.com/@adarsh.subham55/i-made-13-motion-films-with-claude-in-10-days-heres-why-most-ai-videos-still-look-mid-87e2dc10b570)
- The UI-morph pattern (@twoclipping, 907K views / 19K bookmarks):
  - One container never cuts and morphs size, radius and fill through 8–12 states, with a cursor driving each change.
  - Text swaps behind a short blur. The last frame equals the first.
  - Spec'd as an XML prompt: `<inputs>/<direction>/<structure>/<build>/<gotchas>/<start>`.
  - Source: [Movez](https://movez.substack.com/p/how-to-build-motion-design-studio)
- Design collisions out instead of fixing them: separate lanes, notes that fall *behind* the keys. For a tiny hero, give a minimum pixel width per shot ("at least 170 px wide at 1080p") and make the agent measure it. "First stills always come out too wide" — [Florence Fable playbook](https://threadnavigator.com/thread/2120207374250049675/)
- The skills test (Oct 11, 2026, 16 skills + no-skill, Opus 5.5, 15-s 1080p promo): all passed the functional checks. 6 of 16 looked "close to the no-skill film (deep teal water, waves, white centred type)". Remotion's official skills ran in 4.5 min with a near-default look and 34% held frames. No-skill took 4.4 min. "A skill earns its place with a look, a workflow, or footage to edit." — [awesome-claude-video-skills](http://github.com/zhuyansen/awesome-claude-video-skills); [RESULTS.md](https://github.com/zhuyansen/agent-skills-hub/blob/main/ops/video-runs/RESULTS.md)

### Inferences
- [HAVE] We already follow one accent per piece, 1–2 accent words per line, beat-synced cuts, real recorded SFX, no dot grids, and premium paper/ink looks. [NEW] items:
  - (a) The HyperFrames *transition-with-cause catalogue* (zoom-through-button 8%→250% in 0.35 s, dip cut, iris-from-click, object-becomes-world) as a checklist so a film uses 3–5 distinct caused seams.
  - (b) The "landed title is dead still" audit. Our `Kinetic` light sweep is fine, but any lingering scale or drift on a landed headline should be checked.
  - (c) A per-film BANNED list that grows after each render.
  - (d) The default-font warning. Our toolkit uses Inter and JetBrains Mono (`src/premium/fonts.ts`) and V-films used Instrument Serif, which are exactly the "generated design" faces. Roboto Flex is less flagged. That's a conscious choice to revisit per brand.
- The glow/bloom ban in these guides conflicts with our deliberately glowing reference style (ref-long.mp4). That matches CLAUDE.md's existing nuance: glow is allowed for high-energy pieces if checked for banding.

### Gaps
- View-count attributions (17M, 14M…) come from one creator's own collection and aren't independently verified.
- I found no data comparing retention of the "too alive" layer versus calm editorial pieces.

## 4. Which skills/plugins/repos do these guides recommend, and what do they claim each adds?

### Takeaway
Official Remotion skills and plugin give correct plumbing but a near-default look. HyperFrames' reference files are the most-quoted craft rules. Standalone tools worth knowing are librosa (beats), freezedetect / motion-graph scripts (motion QA), chrome-devtools-mcp / claude-video (agent sees its own output) and motion2code. Independent tests say most skills don't change taste: a skill earns its place only with a look, a workflow or footage.

### Cited Findings
**Official Remotion and Anthropic tools**
- Remotion Agent Skills: `npx remotion skills add` (or `npx skills add remotion-dev/skills`), `/remotion-best-practices`, `-create`, `-markup`, `-studio`, `-render` (incl. OpenTimelineIO export), `-maps`, `-elements` (reusable Element libraries), `-captions`, `-saas`, `-interactivity`, `-docs`, `-license`, `-upgrade`, `-multimedia`. Experimental Skills-over-MCP endpoint `https://remotion.dev/mcp` — [Remotion docs: Agent Skills](https://www.remotion.dev/docs/agents/skills.md)
- Remotion Claude Code plugin: `claude plugin marketplace add remotion-dev/claude-code-plugin && claude plugin install remotion@remotion`, then `/remotion:remotion-create …` (docs updated Dec 17, 2026) — [Remotion docs](https://www.remotion.dev/docs/agents/claude-code-plugin)
- The Remotion skills launch (Jan 20, 2026) drew about 18.9M views — [Ark Media](https://www.arkmedia.io/directory/remotion-remotion-agent-skills); [React Status #459](https://react.statuscode.com/issues/459)
- Claude Motion (Anthropic, claude.ai, not Claude Code): beta Oct 8, 2026, GA Dec 17, 2026 on Team/Enterprise. It animates text/charts/shapes/images as editable code with no video model. Music and SFX are "synthesized from code, without samples"; you can't upload audio. It exports MP4/GIF/MOV — [Claude changelog GA](https://claude.com/changelog/claude-motion-is-now-generally-available); [Help Center](https://support.claude.com/en/articles/17454997-get-started-with-claude-motion)

**Third-party skills and the independent test**
- HyperFrames (HeyGen, Apache-2.0): HTML + GSAP/Lottie/three.js seeked per frame. 9 skills, about 450 registry blocks. Its `motion.md` / `sound.md` / `look.md` are the most precise craft rules found. HeyGen's own single run: HyperFrames 11 min 50 s vs Remotion 12 min 30 s. In the neutral test it took 23.5 min (slowest) — [vanja.io](https://vanja.io/motion-graphics-claude-code/)
- Neutral test recommendations: explainroo (fastest at 2.0 min, own look, with sound), onetake (one continuous shot), Remotion `skills` (reliable, bring your own design), motion-video-kit (fuller illustrated look, 21.8 min). Held-frame % is in RESULTS.md (remotion-dev/skills 34%, hyperframes 38%, explainroo 0%, hypit 0%) — [awesome-claude-video-skills](http://github.com/zhuyansen/awesome-claude-video-skills); [RESULTS.md](https://github.com/zhuyansen/agent-skills-hub/blob/main/ops/video-runs/RESULTS.md)
- *Conflict:* a second tester (Keyframes) found explainroo "made it worse" (7.5 min vs 13.0 for Claude alone, and Claude alone made the better video). Remotion's skills "barely changed Claude's result" — [getkeyframes.com, Nov 2026](https://getkeyframes.com/blogs/guides/claude-video-skills)

**Tools and starter kits**
- Florence's toolbox (checked Nov 10, 2026):
  - Remotion skills + plugin, HyperFrames plugin, and `greensock/gsap-skills`.
  - three.js r187.
  - mcp-for-blender (set DISABLE_TELEMETRY=true) and blender-skills (28 Blender 5.2 skills).
  - motion2code: rebuilds a reference motion in SVG+GSAP and checks frame diffs, loop seam and seek determinism.
  - chrome-devtools-mcp: the agent records its own page.
  - claude-video: a `/watch` command that pulls frames + audio from any video.
  - Mediabunny, librosa, faster-whisper.
  - Source: [Florence Fable playbook](https://threadnavigator.com/thread/2120207374250049675/)
- Movez's setup: Playwright + ffmpeg + librosa. `npx skills add heygen-com/hyperframes`, and `buildwithhanif/claude-animation-skill` for a hand-drawn look. He notes Opus 5.5 left alone prefers a zero-dependency single `index.html` + `seek(t)` + Playwright + ffmpeg, "skipped Remotion and HyperFrames even when available. If you want a framework, say so explicitly." — [Movez](https://movez.substack.com/p/how-to-build-motion-design-studio)
- Starter kits for the raw-HTML route: claude-motion-design ("HTML + Playwright + ffmpeg"), onetake, ClaudeAnimationBase. Blender via MCP is for photoreal plates — [vanja.io](https://vanja.io/motion-graphics-claude-code/)
- earshot: a sound-kit / critique tool used by Arqam that scored his mix "19 out of 21, launch-grade" — [Arqam](https://dev.to/arqamwd/how-i-make-motion-videos-with-claude-opus-55-the-full-setup-prompts-and-numbers-2g09). This is a single-user claim; I didn't verify the tool.

### Inferences
- [HAVE] We already have the Remotion skills, transitions/noise/effects, remocn, cinetic and remotion-motion. Per our "no duplicate skills" rule, the guides argue *against* adding more generic Remotion skill packs (the test shows they don't change taste).
- [NEW, worth evaluating under our tool-vetting rule] (1) Read HyperFrames' `motion.md` / `look.md` / `sound.md` as plain reference text, not as an install. It is Apache-2.0 and engine-neutral. (2) A motion-QA script (freezedetect + frame-diff plot, see Q5), which is a few lines of local code and needs no install. claude-video and motion2code are optional, and we'd need to vet their code first.

### Gaps
- I didn't read explainroo, onetake or motion-video-kit's code, so their claimed looks are unverified.
- earshot's provenance and licence are unknown.

## 5. Any numbers: durations per beat, hold times, staggers, frame rates, type sizes? (plus sound and QA numbers)

### Takeaway
There is a consistent numeric cheat sheet. It is mostly Florence / HyperFrames / Material 3, repeated across guides:
- Ease-out-expo for arrivals, ease-in exits 40–50% shorter, words staggered 60–120 ms, the next move starting at 30–50%.
- Holds of 0.5 s + 0.3 s per word, titles at 4–9% of frame height.
- Something new every 2–4 s, beat = fps×60/BPM computed per index, cut on beat and change layout on bar.
- SFX one frame after picture at +3–6 dB over the bed, −16…−14 LUFS.
- QA via contact sheets plus *measured* motion (freezedetect, frame-diff), not stills alone.

### Cited Findings
**Easing curves (Sitnik easings)**
| Curve | cubic-bezier | Use |
|---|---|---|
| ease-out-expo | 0.16, 1, 0.3, 1 | text and logo reveals |
| ease-out-quint | 0.22, 1, 0.36, 1 | premium entrances |
| ease-in-out-quart | 0.76, 0, 0.24, 1 | moves and camera pushes |
| ease-in-expo | 0.7, 0, 0.84, 0 | fast exits |
| ease-out-back | 0.34, 1.56, 0.64, 1 | playful pop |

- Linear only for rotation, progress and loop phase — [Nervegna](https://nervegna.substack.com/p/how-to-build-a-motion-design-studio)
- Material 3 emphasized curves for UI: enter `cubic-bezier(0.05,0.7,0.1,1)`, exit `cubic-bezier(0.3,0,0.8,0.15)`. Material 3 pairs a 400 ms entrance with a 200 ms exit — [vanja.io](https://vanja.io/motion-graphics-claude-code/); [Nervegna](https://nervegna.substack.com/p/how-to-build-a-motion-design-studio)

**Durations, staggers and hierarchy**
- Durations: UI feedback 100–200 ms, UI moves 200–500 ms, hero reveals 600–900 ms.
- Stagger: letters 1 frame apart, words 60–120 ms, list items 40–80 ms. The next element starts when the previous is 30–50% done.
- At 30 fps a 400 ms move is 12 frames. At 60 fps, 24 frames.
- Sources: [Nervegna](https://nervegna.substack.com/p/how-to-build-a-motion-design-studio); [HyperFrames motion.md](https://github.com/heygen-com/hyperframes/blob/main/skills/hyperframes/references/motion.md)
- Hierarchy: one hero move per shot. Secondary moves travel 50–70% as far and start 100–200 ms later. Ambient motion stays under 5% of hero travel. "Too busy" → "one hero move, everything else 150 ms later at 60% of the travel". "Make it pop" → "scale 1.0 to 1.08 to 1.0 over 6 frames, peak on the beat". "It drags" → "cut each hold by one beat" — [Arqam](https://dev.to/arqamwd/how-i-make-motion-videos-with-claude-opus-55-the-full-setup-prompts-and-numbers-2g09)
- Animation principles (Florence): squash crouch 1.2×0.75, takeoff 0.85×1.28, landing 1.25×0.75 (volume kept). Follow-through: arms lag 4 frames, ties and tails 6 — [Florence Fable playbook](https://threadnavigator.com/thread/2120207374250049675/)

**Holds, rhythm and type size**
- Holds: 0.5 s + 0.3 s per word (a two-word title = 1.1 s). The film's last line holds ≥2 s. A 1–2-word chapter line may hold 0.4 s. Exit with a 0.13–0.25 s blur-out — [HyperFrames motion.md](https://github.com/heygen-com/hyperframes/blob/main/skills/hyperframes/references/motion.md). Text cards should hold ≥1.2 s before leaving — [FreshStack, Oct 14 2026](https://www.freshstack.ai/resources/motion-design-with-claude). For narrated explainers, every line holds about 2 s after it's spoken and nothing appears before the voice names it — [Adarsh](https://medium.com/@adarsh.subham55/i-made-13-motion-films-with-claude-in-10-days-heres-why-most-ai-videos-still-look-mid-87e2dc10b570)
- Rhythm (HyperFrames):
  - Montages cut every 0.13–0.8 s.
  - A UI demo holds one framing for 7–10 s while the UI acts.
  - Shots average 1.8–3 s with motion inside.
  - Hold 0.3–0.75 s before the payoff, which plays at normal speed.
  - A slow background-stage orbit runs at 3–5°/s.
  - Source: [HyperFrames motion.md](https://github.com/heygen-com/hyperframes/blob/main/skills/hyperframes/references/motion.md)
- Pacing: "Something new every 2 to 4 s", and the hook lands in the first 2 s — [Arqam](https://dev.to/arqamwd/how-i-make-motion-videos-with-claude-opus-55-the-full-setup-prompts-and-numbers-2g09). A payoff every 3–5 s, one drop at about 27% of runtime, cuts on bar lines — [Adarsh](https://medium.com/@adarsh.subham55/i-made-13-motion-films-with-claude-in-10-days-heres-why-most-ai-videos-still-look-mid-87e2dc10b570)
- Type: titles at 4–9% of frame height, one or two lines. Quiet lines at 2.5–4% against hero words filling 60–90% of the width. One highlighted accent word that carries meaning — [HyperFrames motion.md](https://github.com/heygen-com/hyperframes/blob/main/skills/hyperframes/references/motion.md)

**Speed limits and camera**
- Speed ceilings: text being read moves ≤ about 3 px/frame. Labelled chips/numbers stay under 20 px/frame in flight (or fade the text in flight and resolve on landing, because blur on small text reads as a double image). Nothing moves faster than about 60–80 px/frame; past that, use a cut or match cut. Nothing sits fully static for more than about 48 frames at 60 fps unless it's a designed freeze — [Nervegna](https://nervegna.substack.com/p/how-to-build-a-motion-design-studio)
- Camera:
  - Camera moves get the softest curves (ease-in-out-quart).
  - 3D field of view 30–50°, with one named move per shot.
  - Parallax speeds of 1.0 / 0.5 / 0.2 for foreground, midground and background.
  - Source: [Nervegna](https://nervegna.substack.com/p/how-to-build-a-motion-design-studio)
  - Florence's lens kit: 35 mm room, 50 mm action, 85 mm face. Energy comes from cuts on the beat, "never from zooms or whip pans". Shake only on impact. "Text fully in frame or fully out" — [Florence Fable playbook](https://threadnavigator.com/thread/2120207374250049675/)
- Accessibility and phone: text at 4.5:1 contrast every frame, ≤3 flashes per second (WCAG). Push key poses 10–30% further than feels right because "the feed shrinks everything" — [Arqam](https://dev.to/arqamwd/how-i-make-motion-videos-with-claude-opus-55-the-full-setup-prompts-and-numbers-2g09)

**Frame rates and beat grid**
- 60 fps for fast moves and UI/text/camera (cinetic insists on 60). 30 fps otherwise — [Nervegna](https://nervegna.substack.com/p/how-to-build-a-motion-design-studio); [vanja.io](https://vanja.io/motion-graphics-claude-code/)
- Beat grid: frames/beat = fps×60/BPM. Compute each beat from its index and round it. Never accumulate a rounded beat (at 128 BPM / 30 fps a beat is 14.0625 frames, and accumulating 14 drifts 2 frames over 32 beats). "Pick a BPM that lands on whole frames" (60 fps: 120→30, 100→36, 90→40, 150→24). Change the layout on the bar, not every beat — [Nervegna](https://nervegna.substack.com/p/how-to-build-a-motion-design-studio)

**Sound**
- Place each SFX's first strong transient (onset strength ≥0.5) one frame after its picture. Don't align the peak, because in a long sound the peak comes late (0.64 s into one explosion, 1.5 s into a sub drop). The exception is a riser, whose peak *is* the hit — [HyperFrames sound.md](https://github.com/heygen-com/hyperframes/blob/main/skills/hyperframes/references/sound.md)
- More sound rules:
  - Each hit sits 3–6 dB over the bed, and a bed with most of its energy under 150 Hz "plays as nothing on a phone speaker".
  - Rotate 2–3 takes of a repeated sound ("the same whoosh on every cut is the most common tell").
  - SFX only with a cause on screen: click = real cursor click, whoosh = cut or a large fast card, soft tick = text arriving, pop = badge/number landing, riser-into-impact once per film.
  - Enter music at its strongest bar and end on a bar line.
  - Music under a voice sits at about 0.14 volume. Mix −16 to −14 LUFS, true peak ≤ −1 dBTP.
  - Source: [HyperFrames sound.md](https://github.com/heygen-com/hyperframes/blob/main/skills/hyperframes/references/sound.md)
- Duck music under a voice *per phrase*: about 4 dB down with quarter-second ramps, back up in the gaps. Master about −14 LUFS (the pro ads measured sat at −8 to −15). Record VO in one take, then split at pauses — [Adarsh](https://medium.com/@adarsh.subham55/i-made-13-motion-films-with-claude-in-10-days-heres-why-most-ai-videos-still-look-mid-87e2dc10b570)
- X export: −14 LUFS, true peak ≤ −2 dBTP *measured after the AAC encode* ("AAC raises the peak"). For loops, render frames 0…N−1, never frame N — [Florence Fable playbook](https://threadnavigator.com/thread/2120207374250049675/)
- Florence fixed sound by *measurement*, not listening. Hits peaked 8–11 ms late (a waveshaper and phase-0 sines), so she put the attack crest on the exact sample. The limiter squashed a hit by 3.4 dB. AAC padding added 16 ms at the loop seam, fixed with a 2 ms raised-cosine fade — [Florence Motion Lab](https://threadnavigator.com/thread/2105311836190978392/)

**QA and review loops**
- Contact sheet: `ffmpeg -i out.mp4 -vf "fps=2,scale=270:-1,tile=6x5" -frames:v 1 contact.png`.
  - Strip of 12 consecutive frames around a fast action (`-ss 4.1 … tile=12x1`).
  - Phone test at 360 px wide (`fps=1,scale=360:-1,tile=5x3`).
  - Loop check via `-stream_loop 1`.
  - Determinism check by hashing two renders.
  - Source: [Movez](https://movez.substack.com/p/how-to-build-motion-design-studio)
- Critic scorecard, 1–10 each, fix the 3 worst with frame numbers, repeat until all are 8+: hook in first 2 s, readability at 360 px wide, motion quality, variety (new thing every 2–4 s), composition, brand accuracy, sound sync. Hunt list: text overlapping during swaps, sliding where it should ease, corner labels/borders, centred-on-gradient, blurry scaled text, dead beats, a stutter at the loop seam. "Be a harsh motion director, not a proud author." — [Movez](https://movez.substack.com/p/how-to-build-motion-design-studio)
- P0/P1/P2 triage. Stop at 8+ or after two passes. "A frame that still fails gets simpler, never more effects." Watch the actual MP4, never only the preview: one animation was perfect in preview and invisible in the render because two animations fought over one element — [Adarsh](https://medium.com/@adarsh.subham55/i-made-13-motion-films-with-claude-in-10-days-heres-why-most-ai-videos-still-look-mid-87e2dc10b570)
- Stills lie. Jonathan Edwards' pipeline passed a build in which about 100 of 160 s of graphics were frozen, across 5 checking sessions. Fixes:
  - `ffmpeg -i film.mp4 -vf freezedetect=n=-60dB:d=0.5 -map 0:v:0 -f null -`.
  - A 10-line numpy frame-diff that flags 30 frames under a mean change of 0.5.
  - Plot frame-to-frame change and expect a bump for every planned move.
  - A seam check and a seek check.
  - Measure the hero's pixel width per shot.
  - "Report each check with its number, not 'looks good'."
  - "Put the clock in a tool: never let the model type a time."
  - "Press play yourself on anything that moves or makes sound."
  - Source: [Florence Fable playbook](https://threadnavigator.com/thread/2120207374250049675/)
- Measure, don't eyeball: Florence caught a glint flooding 178,864 pixels and an anticipation pose one frame late by measuring. Onion skins (frames stacked at low opacity; even spacing = robotic) and position-per-frame plots (sharp corners = dead starts and stops) — [Arqam](https://dev.to/arqamwd/how-i-make-motion-videos-with-claude-opus-55-the-full-setup-prompts-and-numbers-2g09)
- Sharpness gate: crop the closest shot and the end card at 200% at full size. Sharpness score per text box ≥0.50 (≥0.60 for big type) — [Arqam](https://dev.to/arqamwd/how-i-make-motion-videos-with-claude-opus-55-the-full-setup-prompts-and-numbers-2g09)
- Automated spec checks: ffprobe for size/fps/duration, `blackdetect=d=0.5:pix_th=0.10` for blank stretches, plus first- and last-frame PNGs — [junetapa](https://junetapa.com/en/blog/dev/posts/ai-tools/claude-code-remotion-ai-motion-graphics.html)
- FreshStack's verification set:
  - Key-pose match against key art.
  - A "sound-off read": a fresh subagent sees a 2 fps contact sheet of a silent cut and must retell the story.
  - Sync within 1 frame of `timing.json`.
  - A fact-check of every on-screen word against `facts.json`.
  - A "brutal critique" round, fixing the top 3.
  - Source: [FreshStack](https://www.freshstack.ai/resources/motion-design-with-claude)
- Render habits: never start a master render on a cut you haven't watched as a preview. One render at a time. Have Claude poll a long render every 20 min. Instagram export: 30 fps H.264 with faststart — [interpt](https://interpt.co/blog/claude-code-motion-graphics/)

### Inferences
- [HAVE] Beat grid on bars (V5), real SFX offset by each sample's measured attack (matches "first transient one frame after the picture"), −16 LUFS with TP < −4 dBTP (stricter than the guides' −1/−2), contact sheets at 0.5 s + 8 fps strips, and independent review.
- [NEW] items:
  1. *Measured motion QA*: freezedetect + a frame-diff "motion graph" + a seek-determinism check, added to `scripts/` (none exist now: grep found no freezedetect/blackdetect/ebur128 in `scripts/`).
  2. A *phone-size 360 px contact sheet* pass and a "sound-off retell" by a fresh subagent.
  3. *Speed ceilings* (≤3 px/frame for text being read, ≤20 px/frame for labelled chips, ~60–80 px/frame max) as a measurable check on fast moves.
  4. *Title-size check*: 4–9% of frame height (77–173 px at 1920 tall).
  5. *SFX take rotation* (2–3 variants of each repeated whoosh/pop).
  6. A *loudness check after the AAC encode* (we measure on the exported MP4 already per CLAUDE.md [HAVE]).
  7. A *hold-time rule* of 0.5 s + 0.3 s/word, with ≥2 s on the last line.
- Our 30 fps delivery is fine for Reels. Guides recommend 60 fps for fast UI/text/camera moves, and it's worth testing on one fast piece. Note Instagram is commonly delivered at 30 fps per interpt.

### Gaps
- No source gave data-backed retention numbers for beat lengths. All timing numbers are practitioner rules or measurements of a few launch films (HyperFrames).
- Type-size guidance specific to 9:16 phone reels (beyond "4–9% of frame height" and "readable at 360 px wide") wasn't found.
- I found no written guide specifically about lighting and "light leaks" in Remotion beyond banding warnings. The coordinator's "lighting guides from the drive video" are outside this written-source scope.
