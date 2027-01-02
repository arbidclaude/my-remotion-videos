# Project history and decisions

Everything a fresh Claude session needs to carry on this project if the original chat is lost.
Read this together with `CLAUDE.md` (how to build and render) and `docs/reference-library.md` (every style reference).

## People and preferences
- **Saad** owns this repo and directs the work. Another student, **Arbid**, has also used the chat. Ask who is speaking if it isn't clear.
- **Plan first:** present how a video will be built (beats, words, timing, look) and **wait for "build it"** before building.
- **References:** when building, use motion-graphics techniques from the Drive references where they fit (see the reference library).
- **Captions and descriptions:** no emojis (they look AI-written). Keep facts accurate and never invent story claims. Only add an AI-use disclosure when a platform or competition requires one.
- **Ignore the Drive folder ";simple video references"** (id 1PinhwAY6NXEe94KI-a0vHV-j1wnmThxF, Saad, Dec 14): it holds references for other, simpler videos. Never study or borrow from it for our films.
- **Quality over speed** (Saad, Dec 18): long renders are fine when they buy real quality (60 fps, real motion blur, lighting passes). Keep that standard.
- **Messages for other chats** (Saad, Dec 25): tell the other chat to start working right away, never "plan first, wait for my build it". In THIS chat, still send Saad the plan first and wait for approval.
- **Games and apps built in other chats:** Saad wants a `.md` message the other chat codes from, plus assets such as sounds. Don't write the code here (Dec 27).
- **Gameplay edits (Minecraft PvP, Dec 31): no added text, name cards or badges.** Saad called thick outlined
  titles, a "player vs player" title and a score card "too AI". Tell the story with the game's own HUD instead:
  a close-up on the hearts and totem slot, speed ramps with motion blur through dead time (not cuts), a wind-up and
  punch-in on the biggest hits, silence after the last totem, slow motion on the kill, end on the game's own VICTORY.
  No afterimages over gameplay (they double the names and hide the aim), no colour filters. Real recorded SFX only.
  Never put his gameplay or gamertag in the public repo.
- **No dot-grid backgrounds** (Saad, Dec 12): they look too AI. Applies to every new project. Use plain, textured or photographic backgrounds instead.
- **Adding tools:** be careful. Check every skill, plugin or package (read its code, test it here) before installing. Prefer official Remotion packages to third-party skills. Avoid duplicate or overlapping skills.
- **Talking-head rules:** the "unslop" rules (one font, no gradient backgrounds, no filters, no fake tracking) are for edits of real footage of Saad talking, not for faceless motion pieces.
- **3D tools (Dec 21):** Sculta (CAD-style GLB generator for agents) checked but not installed: it only builds hard-surface props, and using GLBs would also need `@remotion/three` + three.js (not installed) rendered on this CPU-only container. Revisit if a film needs real 3D props.
- **Talking-head tools:** wait until Saad actually sends footage (`@remotion/captions`, whisper, a jump-cut skill).

## Delivered films (all 1080×1920, 30 fps)
| Composition | For | Concept | Notes |
|---|---|---|---|
| `V1-YourDot` | Saad, OPLA 2026 "Beyond the Grades" | One continuous move, built around a dot: dot → waves → code → phone → pathway → 8,000 learners → the full stop of "Grades." | 50.7 s, seamless loop |
| `V2-GetThe60` | Saad, OPLA 2026 | Game HUD, then one score chart through 8 chapters to 59/60, ending "Now you go get the 60." | 54 s, seamless loop |
| `V3-OnRepeat` | Arbid, OPLA 2026 | Vinyl record: hobbies hijack STUDY, headaches warp the record, comeback, side B "P3 in 3 out of 4 subjects", ending on a gold-record award frame | 54.5 s, Mixkit "Sounds Good" |
| `V4-StudyTips` | Saad, OPLA 2026 | "5 Study Tips Nobody Tells You": AI explains (it doesn't answer), try before checking, spaced review 1/3/7 days, teach it out loud, start earlier | 48.5 s, Mixkit "Sweet September" |
| `V5-HowClaudeWorks` | Saad | A Claude-style chat (white screen, an orange line opens the input, "can you help me with my maths homework?" is typed and sent). Then a zoom through the thinking spark into a dark room inside Claude: tokens, numbers, meaning cloud, attention ring and layer dive, training pages with helpful/honest/harmless, next-word odds. Then back out as the answer streams in, and "Not magic. Maths." | 37.65 s, Mixkit "Brainiac" (118 BPM, starts at 10.231 s so every scene change sits on a bar line) |
| `V6-BuiltDifferent` | Saad | "Built Different": five ancient inventions that beat modern tech at one specific thing (Roman sea concrete, Iron Pillar of Delhi, Persian ice house, Lycurgus Cup, Antikythera mechanism), told as a time-travel odometer from 2026 and back, in gold blueprint line art on dark stone. Ends on "No electricity. No chips. Just genius." and a 1-5 comment prompt. Built with the video-shotcraft skill (co-creation). Spec, storyboard and sources: `docs/v6-design-spec.md` | 46.08 s, Mixkit "Epical Drums 04" (125 BPM, from 24.986 s; slams on the track's three biggest hits). Two versions: with music and SFX-only (`bgm` prop) |

- All four OPLA entries were posted, and that project is finished.
- Final MP4s live on the `videos` branch.
- **Branches:** work up to Dec 11 was merged into `main` ([PR #1](https://github.com/arbidclaude/my-remotion-videos/pull/1)). V5 and V6 live on `claude/adoring-thompson-3ux97m` and are **not in `main` yet**: Saad hasn't answered whether to merge them.
- The critique rounds are logged in `docs/critique-log.md`.


### V7 "Think it through" (Claude concept ad), delivered Dec 14 (videos branch: V7-ThinkItThrough.mp4, 28 s)
- `src/v7/` (theme.ts, V7.tsx, logo.ts, timeline.json), comp `V7-ThinkItThrough`, 1080x1920 at 60 fps, 26 s.
- Independent review applied (readable hook, punch-through on the drop, thread behind thoughts, holds, varied ticks). Saad has not yet picked between the 3 music previews; Hazy After Hours is a quick swap (~121 BPM), Silent Descent needs re-timing.
- Dark warm glass, Claude orange #D97757, official logo paths from svgl (public/brand/). No end line: ends on the logo.
- Beats: macro typing of the prompt, send on the music drop, burst of thoughts flown through, one orange thread lights the useful ones, thread straightens into a spine, 5 day cards (ticked on beats), follow-up "make it about plants" retypes Day 1 and grows a chart on Day 4, cards fold into the spine, last point opens into the spark, wordmark, light ribbon.
- Music: Mixkit "Deep Urban" (#623, 123.65 BPM fitted), placed from 11.33 s so its kick (15.43 s) lands on the send click. Alternatives sent to Saad: Hazy After Hours (#132), Silent Descent (#614).
- Sound: `python3 -I scripts/audio/v7_timeline.py` (cues from the same beat grid, offset by each sample's attack) then `mix.py`.
- `scripts/stills.mjs` now uses the composition's own fps (was hard-coded 30).

## Open idea list (next video, not started)
Saad asked for something "spicy, kinetic and really cool looking", a faceless motion-design piece. The proposed ideas:
1. **OVERCLOCK** (recommended):
   - **Look:** near-black and the Cyber Lime palette (no dot grid, per the Dec 12 rule).
   - **Opening:** a typing cursor blows up into a giant glowing word.
   - **Middle:**
     - words slam in on the beat with a glow sweep and shockwave rings
     - a slot-machine word picker
     - a dashed outline, then a pixel shatter
   - **Ending:** a glossy 3D slam, then a single lime dot.
   - **Length:** about 20 s.
2. **TYPE FIGHT:** a bold sans versus a serif italic, with health bars and a K.O.
3. **PROMPT → WORLD:** each typed word transforms the screen.
4. **GRAVITY:** words with physics.
5. **404 REALITY:** the video pretends to break, then reboots.
6. **BEAT MAP:** a typographic music visualiser.

**Still waiting on Saad's answers:**
- Which idea?
- What words or name go on screen?
- Vertical or horizontal?

## Raylight and the Gemini concept ad (in progress, Dec 12)
- **Raylight** (raylight.app) is Saad's browser motion-design editor, connected as a custom connector (`https://api.raylight.app/mcp`). Claude edits Saad's live editor tab, so the tab must be open. Its preview renders (`render_stills`) timed out once and froze the tab, so only render previews when the tab is responsive. Our Remotion films can't be moved into Raylight automatically.
- **Concept ads:** spec ads for real brands (Gemini, Claude, ChatGPT, Apple-style) are fine with the real name and logo, as the Drive references do. Use clean official logo files (svgl.app), show only real features, and put "Concept ad, not affiliated with ..." in the caption. **No "Concept ad by Saad" on screen.**
- **Gemini ad "One prompt. Every format."** is being built in Raylight project "Raylight 2.0", in the comp **"Gemini Concept"** (a vertical 1080x1920 duplicate of the template; the template comp itself is untouched). About 25 s, 7 shots: hook question ("What if one prompt could make anything?"), the Gemini sparkle opening into a prompt pill, "Plan a 3-day trip to Tokyo" typed and sent, a gradient burst, "One prompt to [plan / map / budget / picture]" with a card for each, a 3D cloud of result cards the camera flies through, then the end card "One prompt. Every format." with the Gemini mark. Black background with soft Gemini-coloured light near content, Gemini blue #4285F4, purple #9B72CB, pink #D96570.
- **Status (Dec 13):** all 7 shots built (24.8 s). The end card uses the official Gemini wordmark from svgl.app, rendered to PNG and uploaded to the project ("gemini-wordmark"). Music is Mixkit "Brainiac" cut from 9.766 s so its bar-4 lift lands as "One prompt to" starts (8.6 s), uploaded as "gemini-bed (Brainiac, Mixkit)", plus 13 Raylight library SFX. Not yet reviewed frame by frame: Raylight's render tools time out from here, so Saad previews it in the editor.
- **Uploading to Raylight:** `media.raylightcontent.com` is allowed (Dec 13). Use upload_media {mime, bytes}, PUT the file with curl, then finish with {assetId}. URL uploads are locked for new Raylight accounts for 7 days, and pasting base64 inline is unreliable.

## Other ideas proposed but not made
- Topic list (Dec 11): 0.999... = 1, speedrun your homework, one word in 10 styles, what happens when you press Send, Earth's history as 24 hours, how fast you're really moving, colour has a sound.
- Saad's personal-story ideas (Proof, Breathe, 5:00 AM, The 60th Mark, Dear Next Year's Me) were dropped: he wanted topics without his story.

## Future project types Saad mentioned
- Kinetic typography pieces.
- Launch and promo videos.
- Edits that look like After Effects.
- Later: edits of real footage of Saad talking.

## Tooling decisions (see CLAUDE.md "Toolkit")
- **Installed and verified:**
  - `@remotion/effects`, which **needs `--gl=vulkan`**, or it renders black
  - `@remotion/transitions` and `@remotion/noise`
  - the Inter Variable and Roboto Flex variable fonts
  - the `remotion-motion` skill (our audio rules override it)
  - the `Lab-ToolkitCheck` smoke test
- **Considered and skipped:**
  - HyperFrames (a second engine) and Open Montage
  - `animation-styles` (illustrated styles; keep in mind for illustrated work)
  - `remotion-cinematic-skill` (unclear licence)
  - extra QA and critique skills, and duplicate motion skills
  - general dev-workflow packs (Superpowers, Spec Kit, SuperClaude, gstack, Task Master)
  - Claude Mem (this file does the job, with no background service)
  - Caveman
- **Added Dec 11:** the `cinetic` skill (launch-film director and Remotion kit with a library of finished moves). Tested with a small film: install, sheet, preview render and `check` all work here.
- **Added Dec 11:** Remocn components. remocn.dev and cdn.remocn.dev are allowed; installed with our own `scripts/remocn-add.mjs` (not the plugin or MCP, to avoid a second competing workflow). Tested: rgb-glitch-text and kinetic-morph-text render.
- **Checked and skipped Dec 10–11:**
  - Taste: websites only, and it adds a Stop hook.
  - Context7: needs blocked hosts and an API key; unblocking remotion.dev did the job instead.
  - motionmaxxing: GSAP/HTML runtime, and its taste rules ban moves Saad likes.
- **Connectors (Dec 12):** Exa (web search) and Raylight are connected. Composio's account has no credits.
- **Later, maybe:** reanimate (clone a reference move frame by frame; needs Bun and blocked downloads) and WhisperX (captions for real footage; its models download from blocked Hugging Face).
- **Already available as plugins:** Humanizer, Frontend Design and the marketing skills (useful for captions and hooks).
- **video-shotcraft plugin (used for V6, Dec 11):** shot-recipe cards with exact demo sources, beat-sync method, a Mixkit SFX library and an independent-review checklist. Notes for this environment:
  - Its SFX are Mixkit files: copy the ones a film uses into `public/sfx/` and add a row with the Mixkit URL to `public/sfx/ATTRIBUTION.md`, so `fetch-assets.sh` can re-download them (they are git-ignored).
  - Its Gallery preview clips and the "workbench" (a localhost:5198 editor) don't work from a cloud session; the workbench could be used later from the desktop app.
  - It asks for a with-music and a no-music version of every film with music: `mix.py` writes the SFX-only mix as an optional third argument, and the composition takes a `bgm` prop (`--props=out/props-nobgm.json`).
- **Heavy-grain dark films (V6):** per-frame grain made the CRF 16 encode 96 MB. Grain now refreshes every 3rd frame at 3.5%, and delivery is a two-pass ~8 Mbps encode with remotion-motion's dark-scene x264 settings (`aq-mode=3:aq-strength=1.0:chroma-qp-offset=-2:deadzone-inter=8:deadzone-intra=6`), checked against the master with `bgcheck.py --ref`.

## Audio rules
- Real recorded SFX only (CC0 in `public/sfx/cc0/`, plus Mixkit fetched by `scripts/audio/fetch-assets.sh`).
- Music from Mixkit. Pixabay blocks bots. Commercial songs (e.g. "Dracula") were ruled out over copyright.
- Master at −16 LUFS, true peak below −4 dBTP. Big moments sit on beats (`beatalign.py`).

## Environment notes
- **Allowed hosts:** cloud environment "my-remotion-videos" allows:
  - Google Drive and Mixkit/Pixabay
  - the Remotion docs and their Algolia search (so the `remotion-docs` skill works)
  - LottieFiles (`lottiefiles.com`, `assets.lottiefiles.com`, `lottie.host`)
  - Unsplash (`unsplash.com`, `images.unsplash.com`)
  - Pexels (`images.pexels.com`, `videos.pexels.com`).
  - Remocn (`remocn.dev`, `cdn.remocn.dev`).
  - **Hugging Face**, for speech-to-text models (`scripts/transcribe.py`): `huggingface.co`, `cas-bridge.xethub.hf.co`, `cas-server.xethub.hf.co`, `us.aws.cdn.hf.co`, `cdn-lfs.hf.co`, `cdn-lfs-us-1.hf.co`.
  - **Brand logos and assets:** `svgl.app`, `api.svgl.app` (logos), `cdn.jsdelivr.net` (assets).
  - **Free media:**
    - `commons.wikimedia.org`, `upload.wikimedia.org` and `api.openverse.org`. Wikimedia and Openverse rate-limit anonymous bursts (429), so space out requests.
    - `coverr.co` (free video).
    - `images-api.nasa.gov`, `images-assets.nasa.gov`. The `www.pexels.com` website itself refuses bots (403), so use direct file links from Saad, or images and videos hosts.
- **Setup script:** the environment has one, so fresh sessions run `npm ci`, `fetch-assets.sh` and `mix.py` for every film automatically. It skips quietly on branches without these files.
- YouTube is blocked, so download videos to Drive first.
- Render with the headless-shell browser path given in CLAUDE.md.

## V7 v2 relight (Dec 18)
`out/V7-ThinkItThrough-v2.mp4` (videos branch). Same story, timing and mix as V7; lighting pass from
`docs/motion-rules.md`: one moving key light in the thought cloud, only the active plan card lit, inverse-square
glows, perceptual scale-ins, softer ribbon under the logo. Checker: the evenly lit cards (19.5-22 s) are fixed;
remaining SPLIT flags are the thread's lit thoughts (deliberate) and the punch-through flight (4.5-6.5 s).

## Cold Perimeter (Saad's IGI / Call of Duty style browser game, Jan 2, 2027)
- Built in another chat. We sent `docs/cold-perimeter-message.md` plus a code file (33 tested find/replace changes) and a before/after picture. Those two stay out of this public repo because they contain his game's code and pictures.
- **How it was tested:** downloaded the artifact, served it locally and stepped it in headless Chromium (`window.CPTEST`, `window.CP`).
- **Lesson:** he wants the handoff files early. Send a usable version first, then keep polishing.
