/* ================================================================== */
/* V5 "How Claude works": shared colours, beat grid and measurements.  */
/* Music: Mixkit "Brainiac" (Alejandro Magaña), 118 BPM. The track     */
/* starts at 10.231 s, a downbeat, so video beat k sits at k * P and   */
/* the track's louder section (its bar 8) lands on video bar 3, the    */
/* moment we fall inside Claude.                                        */
/* ================================================================== */
export const P = 0.50855; // one beat
export const BAR = 4 * P; // one bar = 2.0342 s
export const beat = (k: number) => k * P;
export const bar = (k: number) => k * BAR;
export const V5_DURATION = 37.65;

export const C = {
  white: "#FFFFFF",
  app: "#FAF9F5", // chat background
  ink: "#1F1E1B",
  inkSoft: "#77726A",
  border: "#E3DED4",
  bubble: "#EFEBE3",
  orange: "#D97757", // the Claude-style accent
  orangeHi: "#F0A27A",
  // inside Claude: dark warm room + the Burnt Copper palette
  dark: "#15100C",
  cream: "#F5EBDD",
  c0: "#3B1F0E",
  c1: "#6A2E14",
  c2: "#A14E22",
  c3: "#D2693C",
  c4: "#E8A067",
  c5: "#FCE9D8",
};

/** Story beats (seconds). */
export const T = {
  lineIn: 0.1,
  boxOpen: 0.55,
  typeAt: 1.15,
  cps: 18,
  pullBack: 3.4,
  click: bar(2), // 4.068
  thinking: 4.55,
  zoomIn: beat(10), // 5.086
  inside: 5.98, // the spark's core fills the screen; the iris opens
  tokens: bar(3), // 6.103
  numbers: bar(5),
  meaning: bar(7),
  attention: bar(9),
  dive: bar(10),
  training: bar(11),
  trained: bar(12),
  predict: bar(13),
  irisClose: 30.22,
  zoomOut: 30.58,
  reply: 31.25,
  notMagic: bar(17), // 34.58
  maths: beat(70), // 35.6
  toWhite: bar(18), // 36.62
};

/** Inter Variable 450 @ 60px widths (measured), for the typed prompt. */
export const PROMPT = ["can", "you", "help", "me", "with", "my", "maths", "homework?"];
export const PROMPT_W60 = [102.9, 103.1, 120.3, 86.8, 117.7, 84.9, 171.6, 326.3];
export const PROMPT_SP60 = 15.8;

/** Inter 600 @ 54px widths (measured), for the token blocks. */
export const TOKENS = [
  { w: "can", id: "4283", bg: "c3" },
  { w: "you", id: "499", bg: "c2" },
  { w: "help", id: "1520", bg: "c4" },
  { w: "me", id: "502", bg: "c2" },
  { w: "with", id: "449", bg: "c3" },
  { w: "my", id: "856", bg: "c2" },
  { w: "math", id: "10368", bg: "c4" },
  { w: "s", id: "82", bg: "c3" },
  { w: "homework", id: "25416", bg: "c4" },
  { w: "?", id: "30", bg: "c2" },
] as const;
export const TOKEN_W54 = [92.8, 93.5, 108.5, 78.4, 107.4, 77.3, 127.5, 28.6, 267.5, 28.3];
