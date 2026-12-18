# Lighting and cinematic finishing for code-built motion graphics (dark base, one warm accent)

Scope: how to light dark, glowing Remotion pieces (near-black warm background, one orange accent such as #ff4a1c) so they look directed, not flat. The four rules from the Drive "direction" video (phoenix film, summarised in `docs/reference-library.md` lines 110-123) are the starting hypothesis: (1) the eye goes to the brightest spot, so one hot spot per frame with falloff into darkness; (2) cheap videos light everything evenly; (3) one rim light tracing the subject beats flat fill; (4) a glow moves with the subject rather than washing the whole screen.

Source caveat: several useful hosts were unreachable from this container (learnopengl.com, frontendmasters.com, www.schoolofmotion.com all failed DNS through the agent proxy). Findings from those sites come only from search snippets and are marked. The `@remotion/effects` facts below come from the installed package (v4.0.546) at `node_modules/@remotion/effects/dist/` and from remotion.dev, which was reachable.

## 1. Lighting principles (key/fill/rim, ratios, falloff, focal hierarchy, eye path, moving light, warm/cool contrast)

### Takeaway
The four rules hold up, with one correction: brightness is only one of several gaze magnets. Motion contrast is at least as strong in moving images, so the hot spot should sit on the thing that moves (rule 4 is the bridge). Translate cinematography into numbers: a low-key look is about an 8:1 key-to-fill ratio (3 stops). Fill sets how deep you can see into the shadows. A rim separates the subject from the background. Falloff should follow an inverse-square-like curve, not a linear ramp.

### Cited Findings
- **Key-to-fill ratio:** cinematographers express the ratio between key and fill in stops. Low-key lighting typically uses a high ratio such as 8:1, while high-key can approach 1:1. Low-key setups often use only a key light, sometimes controlled with a fill light or a reflector. — [Wikipedia: Low-key lighting](https://www.wikipedia.org/wiki/Low-key_lighting)
- **Ratio conventions differ:** B&H writes the ratio as (K+F):F, so its "2:1" means key and fill are equal (flat). Other sources write key:fill. Check the convention before comparing numbers. — [B&H Explora: Intro to Cinematic Lighting](https://www.bhphotovideo.com/explora/video/buying-guide/cinematic-lighting)
- **What fill does:** fill sets mood by defining how deeply you can see into the shadow areas. — [Canon Europe: cinematic lighting techniques](https://www.canon-europe.com/pro/stories/using-lighting-video/)
- **Rim/back light:** it gives the subject a rim of light that separates it from the background and highlights contours. A rim is a thin outline, unlike a broader "kicker". — [Wikipedia: Three-point lighting](https://www.Wikipedia.com/wiki/Three-point_lighting)
- **Inverse-square falloff:** intensity falls with the square of distance, so doubling the distance gives one quarter of the light. — [Glass: Inverse Square Law](https://glass.photo/photography-terms/inverse-square-law); [PetaPixel primer](https://petapixel.com/2016/06/02/primer-inverse-square-law-light/)
  - **Close light:** a source close to the subject drops the background toward black. One example gives more than five stops of drop within 10 feet behind an actor.
  - **Distant light:** a light far from both subject and background gives even illumination, which is the "cheap, evenly lit" look. — [Tuts+: Understanding the inverse square law](https://photography.tutsplus.com/articles/rules-for-perfect-lighting-understanding-the-inverse-square-law--photo-3483); [Fstoppers](https://fstoppers.com/lighting/improve-your-lighting-technique-simple-principle-673737)
- **Falloff as vignetting:** Adobe frames light fall-off as a source of natural vignetting. — [Adobe blog: light fall-off for natural vignetting](https://blog.adobe.com/en/publish/2022/11/01/light-fall-off-natural-vignetting)
- **What draws gaze in moving images:**
  - **Low-level features:** luminance, chromaticity and edges are among the low-level features that predict where viewers look in static and dynamic scenes. — [Springer, Behavior Research Methods 2022](https://link.springer.com/content/pdf/10.3758/s13428-022-01949-7.pdf)
  - **Saliency models:** they combine intensity, colour, orientation and motion contrast into one "saliency map". — [PMC3273487](https://pmc.ncbi.nlm.nih.gov/articles/PMC3273487)
  - **Motion contrast:** in film, moments of attentional synchrony (everyone looking at the same place) are predicted by motion contrast, and the greater the motion contrast against a static background, the more likely viewers look there. — [Roger Ebert / DIEM project: How we really watch a movie](https://www.rogerebert.com/scanners/how-we-really-watch-a-movie)
  - **Story:** narrative and event structure also steer attention beyond low-level features. — [arXiv 2102.13378: Where to look at the movies](https://arxiv.org/abs/2102.13378v1)
  - **Gap:** no source found directly proves that "the brightest region is the most-fixated region". Luminance is one contributor, not the sole driver.
- **Value drives hierarchy (motion design):** School of Motion calls value (brightness) "probably the most important component when it comes to creating contrast". The bigger the value difference between two objects, the stronger the contrast, and low-contrast frames make the key element hard to find. — [School of Motion: design value structure & color theory](https://schoolofmotion.com/blog/design-value-structure-color-theory) (from a search snippet; the page itself was unreachable)
- **Contrast beyond value:** size, shape, colour and detail also create contrast, and contrast in detail creates negative space. — [School of Motion: 4 simple tips to design with contrast and type](https://www.schoolofmotion.com/blog/4-simple-tips-to-design-with-contrast-and-type) (snippet)
- **Warm key, cool shadow:**
  - **Why it works:** orange and blue are complementary, and warm subjects separate from cool backgrounds.
  - **How it's graded:** the usual grade pushes shadows (lift) toward teal and highlights (gain) toward amber. — [Adobe: why use orange & teal grading](https://www.adobe.com/creativecloud/video/hub/features/why-use-orange-teal-grading); [CineD: film color schemes](https://www.cined.com/film-color-schemes-cinematic-color-design/)
  - **Critique:** critics call it overused and a "failure of craft" when forced onto quiet material. — [PremiumBeat: color schemes in filmmaking](https://www.premiumbeat.com/blog/color-schemes-in-filmmaking/)
- **Project precedent:** our deep study of the strongest Drive references found the following. — `docs/reference-library.md` (Deep study, Dec 14, points 2 and 8; phoenix film, lines 110-123)
  - **Gradients:** a gradient, when present, is "shaped light that moves and changes shape per beat… never a flat full-frame wash".
  - **Light as an event:** light wings burst from a pill, a ring ripple floods the screen, a light cone comes from a cursor tip, a glowing wire travels through chips.
  - **The phoenix film's rules:** one hot spot per frame, a rim light in a dark scene, "a single moving glow, never a full-screen wash".

### Inferences
- **Turn the 8:1 ratio into pixel values.** Light adds in linear space, so the ratio applies to linear luminance, not sRGB code values.
  - **Rule of thumb:** with a white (1.0) hot spot, an 8:1 (3-stop) "fill-lit" secondary element sits at linear 0.125, about sRGB **99/255 (#636363 grey equivalent)**. A 4:1 element sits at linear 0.25, about **137/255**.
  - **What that means:** secondary text and UI should read clearly dimmer than the hero. Grey-on-black secondary copy at 35-55% sRGB brightness keeps one clear hot spot. Pure white on every element recreates the "evenly lit" look.
- **Define three light layers per shot, each with its own job:**
  - **Key / hot spot (one only):** the brightest pixels in frame, on the subject, with bloom.
  - **Fill (optional):** a very low, broad lift so shadows are not dead black. For example, a background radial gradient at 3-6% of the accent colour, or the warm base #0d0b09-ish.
  - **Rim:** a thin bright edge on the side of the subject facing the key or a back light.
  - **Everything else:** keep it at 4:1 to 8:1 below the key.
- **Falloff curve.** Do not use a two-stop linear `radial-gradient(color, transparent)`. Its brightness drops linearly and leaves a visible edge (see the easing-gradient findings in section 2). Use an inverse-square-style curve `I(r) = 1 / (1 + (r/r0)^2)`, or a Gaussian `exp(-(r/σ)^2)`, sampled into 8-16 colour stops. With `r0` small, the light hugs the subject and the background dies fast. That is the "close light" look the photography sources describe.
- **Eye path.** Gaze follows motion contrast and brightness, so plan each beat as "the brightest thing is also the moving thing". Move the hot spot along the eye path: sweep a glow across a word as it reveals, or travel a glowing wire from cause to effect, rather than lighting the destination before the motion arrives. Hand the hot spot from beat to beat; never have two.
- **Warm/cool in our palette.** Keep the key warm (the orange accent, with warm-white #fff3e6-ish hot cores). Let shadows and the far background lean very slightly cool (for example a #0b0d12 corner, or a faint cool fill on the side away from the key).
  - **Why:** this gives temperature contrast without adding a second accent hue.
  - **Restraint:** keep the cool side close to neutral (well under 5% saturation). Teal-orange is criticised as overused, and our rule is one accent per piece.

### Gaps
- **Measured ratios:** I found no source with motion-design-specific contrast ratios. The 8:1 figure comes from live-action cinematography, and its pixel translation above is my derivation.
- **Eye tracking on motion graphics:** I found no eye-tracking study specific to motion graphics or kinetic type. The DIEM/saliency findings are about live-action film.

## 2. After Effects techniques and their code equivalents (Glow, Deep Glow, Optical Flares, light wrap, vignette, exposure, bloom threshold, light sweeps, volumetric rays, falloff, blend modes, banding, tone mapping)

### Takeaway
Premium AE glows (Deep Glow) differ from cheap ones because of three things: a luminance threshold, an inverse-square-like falloff, and highlight handling (tone mapping). Code can match all three:
- **Threshold:** limit what blooms (a `threshold` parameter, or blooming only an isolated bright layer).
- **Falloff:** stack several blur radii, or use eased gradient stops, instead of one blur or a linear ramp.
- **Additive light:** composite with `screen` or `plus-lighter`.
- **Clipping:** keep hot cores from hard-clipping into hue shifts.
- **Grain:** add grain to dark gradients so they survive 8-bit H.264.

### Cited Findings
- **Deep Glow (AE plugin):**
  - **Falloff:** the vendor claims a "physically accurate inverse square based falloff" that looks good even in a non-linear colour space.
  - **Exposure:** scales the brightness of the glow source after pixels are thresholded. It boosts what already passes the threshold rather than changing which pixels glow.
  - **Deep Glow 2:** adds Cinematic Tonemapping, RGB radius multipliers, lens dirt, multicolour tint and image-based glow.
  - **Hardware:** it is GPU-based.
  - Sources: [aescripts: Deep Glow](https://aescripts.com/deep-glow/?aff=50); [Deep Glow manual (Scribd)](https://www.scribd.com/document/504674014/Deep-Glow-Manual); [aescripts review](https://aescripts.com/learn/deep-glow-review-physically-accurate-glows-inside-after-effects)
  - **Caveat:** these are vendor and marketing claims, not independently tested.
- **Linear workflow:** a tutorial recommends 16- or 32-bit depth in a linear workspace for more realistic glow falloff. — [Envato Tuts+: realistic glow with Deep Glow](https://cgi.tutsplus.com/how-to-achieve-realistic-glow-in-after-effects-with-deep-glow--cms-30582t) (snippet; it may describe a preset rather than the plugin)
- **Bloom pipeline (game engines and three.js):**
  - **Tone mapping desaturates hot cores:** colours above 1.0 shift toward white while the dimmer surroundings keep their saturation. This is the intended pairing of bloom and tone mapping. — [three.js forum: pmndrs postprocessing tone-mapping guidance](https://discourse.threejs.org/t/pmndrs-post-processing-tone-mapping-guidance/59374.md)
  - **Order matters:** bloom applied after tone mapping spreads less, because the bright pixels are already compressed. — [Day 23 Deep Dive: Tone Mapping (ArtStation)](https://stefangroenewoud.artstation.com/blog/2Ap3z/day-23-deep-dive-tone-mapping)
  - **Coloured auras:** when glow reads a buffer copied before tone mapping, it clips, and coloured auras appear (an ACES issue tied to the Abney effect). — [Godot PR #52476](https://github.com/godotengine/godot/pull/52476)
  - **ACES and warm light:** ACES renders warm light (fire, tungsten, sunshine) over-saturated and shifts hue. "Filmic/Neutral" looks lower highlight saturation for light sources. — [StudioX ACES docs: highlights](https://sharktacos.github.io/OpenColorIO-configs/docs/highlight.html)
  - **Neutral curve:** PlayCanvas documents a Neutral curve that "compresses highlights while keeping hue and saturation shifts minimal". — [PlayCanvas: Tone Mapping & Exposure](https://developer.playcanvas.com/user-manual/graphics/cameras/tone-mapping/)
  - **AgX:** Blender's AgX is cited as preferable to ACES Filmic. — [three.js forum thread above](https://discourse.threejs.org/t/pmndrs-post-processing-tone-mapping-guidance/59374.md)
- **Light wrap (compositing):** it spills a feathered, blurred portion of the background onto the foreground's edges. — [Foundry Nuke LightWrap](https://learn.foundry.com/NUKE/content/reference_guide/draw_nodes/lightwrap.html); [Boris FX Silhouette Light Wrap](https://borisfx.com/documentation/silhouette-2027.0/Silhouette-2027/Nodes-Light%20Wrap.html); [PremiumBeat: what is light wrapping](https://www.premiumbeat.com/blog/what-is-light-wrapping-tips-tutorials)
  - **How it works:** edge proximity comes from blurring the foreground alpha.
  - **Controls:** wrap width, blur, intensity, softness, and a luminance bias so brighter background areas wrap more.
  - **Fixing a harsh wrap:** increase softness or blur, or narrow the width.
- **Blend modes:**
  - **`plus-lighter`:** adds source and destination colours, each multiplied by its alpha, so it is truly additive. Its stated main use is cross-fades that avoid a dip when two layers swap opacity. Supported since Chrome 100. — [Blink intent to ship: plus-lighter](https://groups.google.com/a/chromium.org/g/blink-dev/c/KXAJlJsbBak/m/JisA_CS2AAAJ); [MDN mix-blend-mode](https://developer.mozilla.org/en-US/docs/Web/CSS/mix-blend-mode); [CSS Compositing Level 2](https://drafts.csswg.org/compositing/)
  - **`screen`:** the inverse of multiply, and it always brightens. Use `isolation: isolate` on a parent to contain blending. — [web.dev: Blend modes](https://web.dev/learn/css/blend-modes); [ics.media](https://ics.media/en/entry/7258/)
- **Gradient banding:**
  - **Browser differences:** Chrome dithers gradients, while Firefox and Safari have historically banded on dark gradients. — [Mozilla bug 1943302](https://bugzilla.mozilla.org/show_bug.cgi?id=1943302); [Mozilla bug 1976163](https://bugzilla.mozilla.org/show_bug.cgi?id=1976163); [Chromium issue 41756 thread](https://groups.google.com/a/chromium.org/g/chromium-bugs/c/O89TeGis1c4/m/ErufXa_GjVQJ)
  - **Noise fixes it:** adding a small amount of noise prevents Mach banding. — [W3C public-css-archive 2020-02](https://lists.w3.org/Archives/Public/public-css-archive/2020Feb/0667.html)
  - **Practical guide:** avoid compressing gradients as images, because compression makes stripes more visible. — [eggradients: gradient banding](https://www.eggradients.com/gradient-banding)
  - **Unread source:** Ana Tudor's "Grainy Gradients" covers noise techniques. The host was unreachable, so its content is unread. — [Frontend Masters](https://frontendmasters.com/blog/grainy-gradients/)
- **Eased gradient falloff:**
  - **Too few stops band:** a linear gradient approximating an easing curve needs many stops, because "only 5 color stops would create some serious banding". — [CSS-Tricks: Easing linear gradients](https://css-tricks.com/?p=254412)
  - **Midpoint hints:** native CSS midpoint hints give non-linear easing, but symmetric easing is hard with them. — [Eric Meyer: Color easing isn't always easy](https://meyerweb.com/eric/thoughts/2019/04/25/color-easing-isnt-always-easy/)
  - **Generator:** `postcss-easing-gradients` generates eased stops. — [GitHub: postcss-easing-gradients](https://www.github.com/larsenwork/postcss-easing-gradients)
  - **Not shipped:** per-stop easing was proposed in CSS but not confirmed as shipped. — [W3C archive 2017-05](https://lists.w3.org/Archives/Public/public-css-archive/2017May/0155.html)
- **Our AE text-glow rebuild:** the code version of the AE glow tutorial from the Drive is a white base word plus a copy behind it. — `docs/reference-library.md`, "AE text glow, rebuilt in code"
  - **The copy:** blurred at 3 radii (for example 6/18/48 px) and tinted with the accent.
  - **The sweep:** masked by a moving slanted strip (a linear-gradient mask).
  - **Blending:** composited with `mix-blend-mode: screen`, so the glow travels along the word.

### Inferences
- **AE to code map** (code is frame-driven: every parameter is a function of `useCurrentFrame()`, with no CSS transitions):

  | AE tool | Code equivalent |
  |---|---|
  | Glow / Deep Glow | `glow({threshold, radius, intensity, color})` from `@remotion/effects/glow` on an `<HtmlInCanvas>`. Or the 3-radius blurred-copy stack (6/18/48 px, opacity ~0.9/0.5/0.25, `mix-blend-mode: plus-lighter` or `screen`). The radii stack approximates inverse-square falloff: a narrow, bright core plus a wide, dim skirt. |
  | Deep Glow threshold + exposure | Raise `threshold` so only the hot core blooms, then raise `intensity`. In CSS, bloom only an isolated duplicate of the hot element, never the whole frame. |
  | Light sweep on text (CC Light Sweep) | `shine({progress, angle, coreSigma, haloSigma, coreIntensity, haloIntensity})`, or a slanted `linear-gradient` mask on a glow copy, with `progress` interpolated per frame using easeInOut. |
  | Optical Flares / lens crosshair | A small cross of two thin blurred lines plus a soft radial core, screen-blended at the hot spot and moving with it. Optionally `starburst` for rays (but see Gaps). |
  | Volumetric rays / CC Light Rays | `lightTrail({direction, distance, decay, threshold, samples})` on the bright source. Point `direction` away from the light source, or radial rays via `zoom-blur`. |
  | Exposure / flash | `exposure({stops})` ramped up 1-2 stops for a light-swell beat, then back down. |
  | Vignette | `vignette({amount, radius, feather, roundness, center})`. **Animate `center` to the hot spot's UV** so the darkness falls away from the subject (see section 3). |
  | Curves / Levels | `curves` or `levels` for a gentle toe (lift blacks to ~0.02 so they are not crushed) and a shoulder (compress highlights). |
  | Light wrap | For a subject in front of a bright glow: duplicate the glow layer, blur it, and clip it to the subject with an edge mask (subject alpha minus eroded alpha, from an SVG `feMorphology erode` plus `feComposite operator="out"`), screen-blended at 20-40%. |
  | Chromatic aberration | `chromaticAberration({amount: 1-3, angle})` on fast moves and glitch beats only, never constantly. |

- **Rim light in code** (pick by element type):
  - **Text (CSS):** `background: linear-gradient(<angle from light to text>, accent 0%, white 18%, #8a8a8a 45%, #3a3a3a 100%)` with `background-clip: text`. The angle is computed per frame from the light's position, so the lit edge tracks a moving light.
  - **Shapes and cards:** an `inset` box-shadow offset toward the light, for example `inset ${dx}px ${dy}px 0 0 rgba(255,140,80,.9)` plus a softer blurred inset. Here `(dx, dy)` is the unit vector toward the light times 1-2 px. Add a matching 1 px border whose `conic-gradient` peaks at the light's angle.
  - **SVG / filters:** `feMorphology erode` then `feComposite operator="out"` gives the edge band. `feOffset` toward the light, `feGaussianBlur stdDeviation≈1-2`, then `feFlood` plus `feComposite in` with the accent colour gives a tinted rim. `@remotion/effects` also ships `bevel-alpha` and `outline`, which may help.
- **Falloff helper (TS) for a hot spot.** Generate the stops instead of writing two-stop gradients:
  `const stops = Array.from({length: 14}, (_, i) => { const t = i / 13; const a = 1 / (1 + (t * k) ** 2) - 1 / (1 + k * k); return `rgba(255,74,28,${(a * peak).toFixed(4)}) ${(t * 100).toFixed(1)}%`; })`
  - **Usage:** apply as `radial-gradient(circle at ${x}px ${y}px, ${stops})`, with x and y following the subject each frame.
  - **Tuning:** `k` of about 4-8 sets how fast the light dies. Subtracting the end value makes the curve reach exactly 0, so there is no visible edge.
- **Additive stacking.** Use `plus-lighter` for light layers, because it is physically additive. `screen` self-limits and looks softer.
  - **Clipping risk:** `plus-lighter` clips per channel. Orange plus orange clips red first, and the colour drifts toward yellow and then white.
  - **When that's fine:** it is acceptable, even desirable, at the very core of a hot spot, where it mimics tone mapping desaturating to white.
  - **When it isn't:** it is not acceptable across large areas. Keep glow `peak` ≤ 0.6 for wide layers.
- **Banding defence (two layers):**
  1. A full-frame grain overlay (our `FilmLook`) at roughly 3-6% opacity, re-seeded each frame. Static grain reads as a dirty screen.
  2. In custom canvas or shader code, add ±0.5/255 noise before writing 8-bit output.
  - **Why both:** even if headless Chrome dithers the gradient, the H.264 4:2:0 8-bit encode can re-band smooth dark gradients. Grain gives the encoder texture to keep (inference; verify on the exported MP4, not on PNG stills).
- **Tone mapping in practice.** We have no HDR buffer in DOM compositing, so "tone mapping" means three things:
  - **(a) White-hot cores:** make the very centre of each hot spot warm-white (#fff1e0), not saturated orange. Saturated hues cannot get brighter, but whites can, and this mimics filmic desaturation.
  - **(b) Avoid stacked clipping:** don't pile glow on glow until large regions are at 255.
  - **(c) Optional soft shoulder:** a `curves` effect with points like [[0,0.015],[0.5,0.5],[0.85,0.8],[1,0.92]] when a frame clips.
  - **Orange skew:** the ACES findings suggest warm highlights skew orange and over-saturated, which is the exact failure to avoid with an orange accent.

### Gaps
- **Unread pages:** I could not read Video Copilot's Optical Flares documentation or the School of Motion and Ben Marriott pages (unreachable host or no result). AE-side descriptions of flares and light sweeps come from general knowledge, not a cited source.
- **Starburst:** the `starburst` effect's `.d.ts` shows rays/colors/rotation/smoothness/origin, so it looks like a coloured ray pattern, not a lens flare. The `*-webgpu-shader` file suggests it may be WebGPU-only, and WebGPU-only effects don't work in this container (CLAUDE.md). Untested.
- **Easing math:** LearnOpenGL's bloom chapter (thresholding plus ping-pong Gaussian blur, then additive composite and exposure tone mapping) was unreachable. The bloom ordering above comes from the engine forums instead.

## 3. Remotion implementation (@remotion/effects parameters, canvas/WebGL approaches, performance)

### Takeaway
`@remotion/effects` already covers most of the AE finishing stack (glow, shine, lightTrail, vignette with a movable centre, exposure, curves, chromatic aberration, light leak). The key to "directed" light is threshold plus animation: each parameter is driven per frame so the glow, vignette centre and shine track the subject. Know two shader facts:
- **Clipping:** `glow` composites additively and hard-clips at 1.0.
- **Luma weighting:** the threshold uses Rec.601 luma, so a pure orange accent passes a threshold far less easily than white text does.

### Cited Findings
- **`glow`** (`@remotion/effects/glow`, since v4.0.468) — [remotion.dev/docs/effects/glow](https://www.remotion.dev/docs/effects/glow); installed `node_modules/@remotion/effects/dist/glow/index.d.ts`
  - **Parameters and defaults:**

    | Param | Default | Meaning |
    |---|---|---|
    | `radius` | 20 | Blur radius in px |
    | `intensity` | 1 | Brightness multiplier |
    | `threshold` | 0 | Luminance cutoff from 0 to 1; only brighter pixels contribute |
    | `color` | `'#ffffff'` | Glow colour |
    | `disabled` | false | Skips the effect |

  - **Doc example:** `{radius: 24, intensity: 1.5, threshold: 0.35, color: '#00d8ff'}`.
  - **Where it applies:** canvas-based components (`<HtmlInCanvas>`, `<Video>`, `<Solid>`…).
  - **Backends:** WebGL2, and WebGPU from v4.0.540, chosen by the "preferred effect backend" option.
- **`glow` shader internals** (read from `node_modules/@remotion/effects/dist/esm/glow.mjs`):
  - **Luma:** computed as `dot(rgb, vec3(0.299, 0.587, 0.114))` (Rec.601 weights).
  - **Threshold ramp:** `clamp((luminance - threshold) / (1 - threshold), 0, 1)`.
  - **Composite:** additive, `outColor = source + glow`, then clamped with `min(outColor.rgb, vec3(1.0))`.
- **`lightTrail`** (since v4.0.476) — [remotion.dev/docs/effects/light-trail](https://www.remotion.dev/docs/effects/light-trail)
  - **Parameters and defaults:**

    | Param | Default | Meaning |
    |---|---|---|
    | `direction` | 180 | Trail direction in degrees |
    | `distance` | 80 | Trail length in px |
    | `intensity` | 1 | Brightness multiplier |
    | `decay` | 0.9 | Falloff per sample; closer to 1 gives a longer trail |
    | `threshold` | 0 | Luminance or alpha cutoff |
    | `samples` | 32 | 1-64; more is smoother but costs more GPU |
    | `color` | `'#ffffff'` | Trail colour |

  - **Doc example:** `{direction: 180, distance: 120, intensity: 1.6, decay: 0.9, threshold: 0.2, color: '#ffb000'}`.
  - **Pairing:** pair it with `glow()` and `chromaticAberration()` for speed-logo looks.
  - **Performance:** lowering `samples` reduces GPU cost.
- **Other effect signatures** (read from the installed `.d.ts` files in `node_modules/@remotion/effects/dist/`):
  - **`vignette`:** `amount` 0.5, `radius` 0.65, `feather` 0.35, `roundness` 1, `color` #000, `mode` 'color' | 'alpha', and a `center` uv default of [0.5, 0.5].
  - **`shine`:** `progress` 0.5, `angle` 30°, `haloSigma` 200 px, `coreSigma` 65 px, `haloIntensity` 0.3, `coreIntensity` 0.4.
  - **`chromaticAberration`:** `amount` 8 px, `angle` 0.
  - **`exposure`:** `stops` from −5 to 5.
  - **`lightLeak`:** `seed`, `hueShift` 0-360, `progress` 0-1 (evolve/retract).
  - **`curves`:** up to 32 `points`, plus `channel`, `interpolation` (smooth or linear) and `amount`.
  - **`levels`:** black/white point, gamma, output black/white.
  - **`starburst`:** `rays`, `colors`, `rotation`, `smoothness`, `origin`.
- **Package scope:**
  - **Supported components:** `<Solid>`, `<HtmlInCanvas>`, `<Video>`, `<Img>`, `<CanvasImage>`, `<AnimatedImage>`, `<Gif>`, Rive, and `@remotion/shapes` components.
  - **`effectsOutputSize`:** sets the pixel size used by an effect chain (since v4.0.536).
  - **Custom effects:** `createEffect()` builds your own shader effect with Studio controls. — [remotion.dev/docs/effects/api](https://www.remotion.dev/docs/effects/api)
- **Project rules:**
  - **Vulkan:** effects must render with `--gl=vulkan` in this container (black frames otherwise), which is 2-3× slower, and WebGPU-only effects don't work.
  - **Frame-driven only:** no GSAP or CSS keyframes inside compositions.
  - Source: `/home/user/my-remotion-videos/CLAUDE.md`, Toolkit section and Guardrails.

### Inferences
- **The luma gotcha, worked through for our accent.**
  - **Accent luma:** #ff4a1c has Rec.601 luma ≈ 0.299·1.0 + 0.587·0.290 + 0.114·0.110 ≈ **0.48** (computed on the encoded RGB values the shader reads).
  - **At the doc's threshold of 0.35:** white text contributes 1.0, but the orange accent contributes only (0.48 − 0.35)/0.65 ≈ **0.20**. White blooms about five times more than orange.
  - **At threshold ≥ 0.5:** orange contributes nothing.
  - **Practical rules:**
    - **(a) Glow only the hot spot:** threshold ≈ 0.6-0.75 when the hot spot has a white or warm-white core and the orange elements should stay unbloomed.
    - **(b) Make orange glow:** threshold ≤ 0.3, and put the effect on an isolated `<HtmlInCanvas>` that contains only the subject, so dim UI elsewhere doesn't bloom too.
    - **(c) Glow colour:** set `color` slightly deeper or redder than the accent (for example #ff3a12). The additive composite clamps per channel, so red saturates first and the visible fringe drifts toward yellow.
- **Scope effects to the subject, not the frame.** Wrap only the hero layer in `<HtmlInCanvas effects={[glow(...)]}>`, sized as small as possible via `width`/`height` or `effectsOutputSize`.
  - **Why:** this directly implements rule 4 (the glow moves with the subject). It is also cheaper: GPU cost scales with canvas pixels, radius and samples (an inference from the `samples` note and how blur kernels work).
  - **Exception:** use one full-frame `HtmlInCanvas` only for global finishing (vignette, curves, a very light grain), at the end of the chain.
- **Per-frame tracking recipe:**
  - **Vignette:** compute the subject's centre in px, then `center: [x/width, y/height]`. Ease `amount` up (0.45 to 0.65) on dramatic beats.
  - **Glow:** drive `intensity` with a spring on hit frames (for example 0.8 to 1.8 to 1.0). This is a "light event" that pairs with an SFX hit.
  - **Shine:** drive `progress` 0 to 1 over 18-30 frames with easeInOutCubic as a word lands. Set `angle` to match the scene's key-light direction so the sweep and rim agree.
  - **Light trail:** set `direction` to the opposite of the motion vector, `distance` proportional to speed, and `intensity` → 0 when the subject stops.
- **Suggested chain order on the hero canvas:**
  1. `glow` (thresholded), so later effects act on the bloomed image.
  2. `lightTrail`, only during fast moves.
  3. `chromaticAberration`, only during glitch or whip frames.

  Final full-frame canvas: `vignette`, then `curves` (soft shoulder), then grain (DOM overlay). This mirrors the engine ordering findings: bloom before tone compression (inference applied to our pipeline; untested).
- **Cost control:**
  - **Effect-free renders:** render lighting drafts with DOM gradients (cheap, no Vulkan). Reserve `@remotion/effects` for the final passes.
  - **Bounded effects:** keep `lightTrail.samples` at 16-24 and glow `radius` ≤ 48 at 1080p unless the shot needs more.
  - **Disable when idle:** use `disabled: true` (not unmounting) for frames where an effect is idle, so the effect chain stays stable.
- **Prototype first.** Prototype in `Lab-ToolkitCheck` or a new lab composition, and render stills with `REMOTION_GL=vulkan node scripts/stills.mjs …`.

### Gaps
- **Performance numbers:** none found. The remotion.dev glow page gives no performance guidance, and I found no benchmark of radius or sample cost.
- **Colour space:** unconfirmed whether `glow`'s luminance and blur run on linear or sRGB-encoded values. The code reads `rgb` straight from the texture, which suggests encoded values, but I did not verify the texture format.
- **Untested here:** the `shine`, `starburst` and `light-leak` docs pages were not fetched. Their parameters come from the `.d.ts` files only. `starburst` and `light-leak` ship `*-webgpu-shader` files and may need WebGPU, which this container lacks. Test with Vulkan before relying on them.

## 4. Common lighting mistakes in AI-made videos, and how to measure them

### Takeaway
The recurring failures are:
- even, full-frame illumination (no hierarchy)
- multiple competing hot spots
- glows as static full-screen washes
- every element at pure white
- linear two-stop gradients with visible edges
- dark gradients that band after encoding
- stacked glows that clip to flat white or hue-shift

All of these can be measured on rendered frames: luminance peaks, the ratio between the brightest and second-brightest blobs, the share of clipped pixels, background-to-hero contrast, and histogram gaps in gradient regions.

### Cited Findings
- **Our "cheap" diagnosis:** the Drive phoenix film defines "cheap" as "everything lit the same (a flat grid of identical, evenly lit copies)". It adopts one brightest point per shot with a planned eye path, darkening or defocusing everything that isn't the subject, and rim light over flat fill. — `docs/reference-library.md` lines 115-123
- **Our deep study** found the strongest references never use "a flat full-frame wash"; their gradients are moving, shaped light. — `docs/reference-library.md`, Deep study point 2
- **Hierarchy needs value contrast:** low value contrast makes the key element hard to find. — [School of Motion: value structure](https://schoolofmotion.com/blog/design-value-structure-color-theory) (snippet)
- **Even lighting = distant light:** a light far from both subject and background produces even illumination. That is the physical signature of the flat look. — [Tuts+: inverse square law](https://photography.tutsplus.com/articles/rules-for-perfect-lighting-understanding-the-inverse-square-law--photo-3483)
- **Banding:** dark gradients are the classic banding case, and noise is the standard fix. — [Mozilla bug 1943302](https://bugzilla.mozilla.org/show_bug.cgi?id=1943302); [W3C archive](https://lists.w3.org/Archives/Public/public-css-archive/2020Feb/0667.html)
- **Clipping and hue shifts:** glow computed on clipped data creates coloured auras, and warm highlights over-saturate under some tone curves. — [Godot PR #52476](https://github.com/godotengine/godot/pull/52476); [StudioX ACES docs](https://sharktacos.github.io/OpenColorIO-configs/docs/highlight.html)
- **Light wrap failures:** harsh wrap edges and wrong wrap colour are the common problems. — [PremiumBeat: light wrapping](https://www.premiumbeat.com/blog/what-is-light-wrapping-tips-tutorials)

### Inferences
- **Mistake checklist** (my synthesis from the above plus the project's references):
  1. **Two or more hot spots.** For example, a glowing headline plus a glowing UI card plus a lens flare, all at the same brightness.
  2. **Full-frame glow or gradient wash** that doesn't move with the subject. Light leaks running constantly.
  3. **Every element pure white**, so there is no 4:1 to 8:1 drop between hero and secondary.
  4. **Linear two-stop radial gradients**, which show a visible rim at the transparent edge (a Mach band).
  5. **Glows on everything** via a low or zero threshold on a full-frame canvas.
  6. **Saturated orange cores**, where the centre of the light should go warm-white.
  7. **Vignette fixed at the frame centre** while the subject sits off-centre.
  8. **Rim light that ignores where the light is.** A uniform outline is just a stroke, not a rim.
  9. **Chromatic aberration or bloom left on permanently**, instead of as accents on hits.
  10. **Banding in dark backgrounds** after H.264 encoding.
- **Proposed measurements** (none taken from a cited source; standard image-analysis methods to script in Python/ffmpeg on the exported MP4):
  - **Brightness over time:** `ffmpeg -i out.mp4 -vf signalstats,metadata=print:file=stats.txt -f null -` gives per-frame YAVG/YMAX/YMIN. Flag frames where YAVG is high (a washed-out frame, for example > ~60/255 on a dark piece outside deliberate flash beats).
  - **One hot spot:**
    - **Method:** convert each sampled frame to linear luminance, blur heavily (σ ≈ 2% of the frame width), find local maxima, and compute `second_peak / first_peak`.
    - **Pass:** below ~0.6 (the second spot at least ~0.7 stop dimmer). Two peaks within 10% means competing hot spots.
    - **Track the peak:** record the peak's (x, y) per frame and check that it follows the subject's planned path (glow moves with the subject).
  - **Key-to-fill / hierarchy:** mean linear luminance of the hero mask (the brightest 2% of pixels) divided by the median of the rest of the frame. Target ≥ 8:1 (3 stops) for low-key shots. Below about 4:1 reads flat or evenly lit.
  - **Falloff:** the radial luminance profile around the peak should fall smoothly to the background within the intended radius. A visible step where the gradient ends shows as a kink in the derivative.
  - **Clipping:** the share of pixels with any channel ≥ 254. Fine below ~0.5% of the frame (hot cores only). Above ~2% means stacked glows are blowing out. Also check hue drift inside clipped regions (orange turning yellow).
  - **Banding:** in dark, smooth regions (low local variance), take a histogram of luma code values. Long runs of single values separated by gaps of ≥ 2 levels, or step edges in a 1-D profile, indicate banding. Measure on the encoded MP4, because PNG stills can look clean. The project's existing `remotion-motion` skill already covers banding and background checks; reuse it.
  - **Visual check:** a contact sheet at 0.5 s steps converted to greyscale with heavy blur (a "squint test"). Each tile should show one clear bright blob. This matches the project's Visual Frame Check guardrail.

### Gaps
- **No published AI-lighting taxonomy:** I found no source that catalogues lighting mistakes specific to AI-generated motion graphics. The checklist is a synthesis.
- **No published thresholds:** the numeric pass/fail limits (0.6 peak ratio, 8:1, 0.5%/2% clipping, YAVG ~60) are proposed starting points and need calibrating against our approved films (V5, V7) and the reference videos.
- **Gaze vs brightness:** no source confirms that measuring "one brightest region" predicts viewer gaze in motion graphics. Saliency research says motion contrast matters as much or more, so a saliency check could also score motion (frame differencing) and require that the motion peak and the luminance peak coincide.
