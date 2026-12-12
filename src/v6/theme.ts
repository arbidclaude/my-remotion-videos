/* ================================================================== */
/* V6 "Built Different": palette, beat grid, shot table, counter moves */
/* and caption copy. One source of truth: scenes, captions, the HUD    */
/* counter and the SFX cues are all written in beats from here.        */
/*                                                                      */
/* Music: Mixkit "Epical Drums 04" (Grigoriy Nuzhny, orchestral        */
/* hybrid), 125.00 BPM, fitted grid in src/v6/beat_data.json; measurement record in docs/v6-design-spec.md. Video    */
/* beat 0 = music beat 52 (24.986 s, a downbeat), so the three biggest */
/* drum hits of the track land on the three slams: b4 counter lock     */
/* (music 26.91 s), b72 gears assemble (59.55 s, the strongest hit),   */
/* b88 "Just genius." (67.23 s).                                        */
/* ================================================================== */
export const FPS = 30;
export const BEAT = 0.4799897; // seconds per beat (fitted, residual max 12.8 ms)
export const MUSIC_START = 24.98638; // music-file time at video 0
export const OUTPUT_AUDIO_OFFSET_SEC = 0; // measured on the render: 0 samples (docs/v6-design-spec.md, section 11)
export const beatT = (n: number) => OUTPUT_AUDIO_OFFSET_SEC + n * BEAT; // beat -> seconds
export const beatF = (n: number) => Math.round(beatT(n) * FPS); // beat -> frame
export const V6_BEATS = 96;
export const V6_DURATION = beatT(V6_BEATS); // 46.08 s
export const V6_FRAMES = Math.round(V6_DURATION * FPS); // 1382

/** Champagne Gold palette (docs/reference-library.md) on dark stone, plus the two colours the
 *  Lycurgus Cup chapter is about (jade and ruby), rust and ice. */
export const C = {
  stone: "#140E09",
  ink: "#2E1A05",
  bronze: "#5C3311",
  copper: "#A66B2E",
  gold: "#D1A450",
  goldHi: "#E8BE69",
  pale: "#F2D7A4",
  cream: "#FFF5E1",
  jade: "#3F7A52",
  jadeHi: "#8CC79A",
  ruby: "#A8281D",
  rubyHi: "#F2643F",
  rust: "#8E3A14",
  rustHi: "#C4622A",
  ice: "#DCEBE6",
  heat: "#E0773A",
};

/** Shots in beats (downbeats): the hook is the start of the concrete chapter. */
export const SHOTS = {
  concrete: { from: 0, to: 28 },
  pillar: { from: 28, to: 40 },
  icehouse: { from: 40, to: 52 },
  cup: { from: 52, to: 64 },
  mechanism: { from: 64, to: 80 },
  ending: { from: 80, to: 96 },
} as const;
export const BOUNDARIES = [28, 40, 52, 64, 80];

/* ---------------- the time-travel year counter ---------------- */
export type Era = "AD" | "BC";
export type YearState = { y: number; era: Era; circa: boolean };
export type SpinMove = { kind: "spin"; start: number; firstLock: number; to: YearState; dir: 1 | -1 };
export type OdoMove = { kind: "odo"; start: number; end: number; to: YearState };
export const YEAR0: YearState = { y: 2026, era: "AD", circa: false };
/** Digit locks: thousands, hundreds, tens, units at firstLock + 0, 0.5, 1, 1.5 beats (8th notes). */
export const MOVES: (SpinMove | OdoMove)[] = [
  { kind: "spin", start: 0.9, firstLock: 2.5, to: { y: 50, era: "BC", circa: true }, dir: -1 },
  { kind: "spin", start: 27.25, firstLock: 29.25, to: { y: 400, era: "AD", circa: true }, dir: 1 },
  { kind: "odo", start: 32, end: 37, to: { y: 2026, era: "AD", circa: false } },
  { kind: "spin", start: 39.25, firstLock: 41.25, to: { y: 400, era: "BC", circa: true }, dir: -1 },
  { kind: "spin", start: 51.25, firstLock: 53.25, to: { y: 350, era: "AD", circa: true }, dir: 1 },
  { kind: "spin", start: 63.25, firstLock: 65.25, to: { y: 100, era: "BC", circa: true }, dir: -1 },
  { kind: "spin", start: 79.25, firstLock: 81.25, to: { y: 2026, era: "AD", circa: false }, dir: 1 },
];
/** Big counter (hook) -> HUD label and back (title-demote-to-label: one 20f inOut-cubic tween). */
export const DEMOTE_AT = 6.6; // beats; the hook year locks at b4 and stands for > 18f first
export const PROMOTE_AT = 94.5; // back to the big centred counter for a seamless loop

/** Chapter tags under the HUD counter. */
export const TAGS: { at: number; out: number; text: string }[] = [
  { at: 7.4, out: 26.9, text: "01 · ROMAN SEA CONCRETE" },
  { at: 28.6, out: 38.9, text: "02 · THE IRON PILLAR OF DELHI" },
  { at: 40.6, out: 50.9, text: "03 · PERSIAN ICE HOUSE (YAKHCHAL)" },
  { at: 52.6, out: 62.9, text: "04 · THE LYCURGUS CUP" },
  { at: 64.6, out: 78.9, text: "05 · THE ANTIKYTHERA MECHANISM" },
  { at: 82.9, out: 94.4, text: "TODAY" },
];

/* ---------------- captions (blur-slide), in beats ---------------- */
/** `*word*` = serif-italic gold accent. `phrases` = beat for each word group (optional). */
export type Cap = { at: number; out: number; lines: string[]; phrases?: { from: number; at: number }[] };
export const CAPS: Cap[] = [
  { at: 4.5, out: 8.25, lines: ["This concrete is", "*2,000* years old."] },
  { at: 8.5, out: 11.75, lines: ["Seawater made it *stronger.*"] },
  { at: 12, out: 17.5, lines: ["Modern concrete in the sea", "needs repairs within *decades.*"] },
  { at: 18, out: 26.6, lines: ["Roman concrete grows", "*crystals* in seawater."] },
  { at: 30, out: 33.75, lines: ["*1,600* years in the open air."] },
  { at: 34, out: 38.6, lines: ["Barely any *rust.*"] },
  {
    at: 42,
    out: 46.75,
    lines: ["Ice.", "In the desert.", "In *summer.*"],
    phrases: [
      { from: 0, at: 42 },
      { from: 1, at: 43 },
      { from: 4, at: 44 },
    ],
  },
  { at: 47, out: 50.6, lines: ["No *fridge.*"] },
  { at: 54, out: 58.75, lines: ["Glass that changes *colour.*"] },
  { at: 59, out: 62.6, lines: ["Made with *nanoparticles,*", "over 1,600 years ago."] },
  { at: 66, out: 73.5, lines: ["A 2,000-year-old *computer.*"] },
  { at: 74, out: 78.6, lines: ["Nothing like it for", "over *1,000* years."] },
];
