// V7 "Think it through": Claude concept ad. 1080x1920, 60 fps.
// All times are in seconds. Big hits sit on the music's beat grid, counted from the send click.

export const FPS7 = 60;
export const DUR7 = 28.0;
export const FRAMES7 = Math.round(DUR7 * FPS7);

export const C = {
  bg: "#0B0908",
  orange: "#D97757",
  orangeHi: "#F4A887",
  peach: "#FFD9C4",
  cream: "#F4EDE4",
  creamDim: "rgba(244,237,228,0.62)",
};

// 123 BPM (Deep Urban / Hazy After Hours). The music is placed so its drop lands on CLICK.
export const BPM = 123.65; // Deep Urban, fitted grid (kick enters at 15.43 s in the track)
export const BEAT = 60 / BPM;
export const CLICK = 4.1;
export const b = (n: number) => CLICK + n * BEAT;

export const T = {
  typeA: 0.12,
  typeEnd: 3.2,
  medium: 0.95, // macro hands over to a readable medium framing
  mediumEnd: 1.75,
  pull: 3.3,
  pullEnd: 3.8,
  cursorIn: 3.35,
  click: CLICK,
  burst: CLICK + 0.06,
  thread: b(10), // 8.98
  threadEnd: b(13.5),
  straighten: b(15.5) - 0.45,
  cardsWorld: b(15.5) + 0.25, // camera handoff to the plan
  peel: b(16) + 0.02, // cards swing out right after the hand-off
  tick: [b(18), b(20), b(22), b(24), b(26)],
  pullAll: b(26.6),
  followType: b(27.4),
  followSend: b(30),
  dayPush: b(30) + 0.55, // after the pulse reaches Day 1
  select: b(32.5),
  retype: b(32.5) + 0.38,
  chart: b(37.5),
  fold: b(39.5),
  spark: b(41.5),
  word: b(43.5),
  end: DUR7,
};

// perspective (px). A point at the camera target with camera distance d = P is drawn at scale 1.
export const P = 1600;

// measured offline (Inter Variable 440, 54 px, -0.015em): prefix widths for the caret
export const PROMPT_LINES = ["My science fair project is due in", "5 days and I haven’t started.", "Help?"];
export const PROMPT_X: number[][] = [
  [0, 47.2, 73.4, 86.1, 106.3, 129.5, 143.6, 166.8, 193, 216.2, 239.3, 252, 269.2, 292.3, 306.5, 323.7, 336.4, 362.6, 379.8, 405.9, 420.1, 443.3, 466.5, 480.6, 493.3, 507.5, 527.7, 540.4, 566.6, 592.8, 616, 628.6, 642.8, 669],
  [0, 26.2, 38.9, 65.1, 88.2, 114.4, 134.6, 147.3, 170.5, 196.7, 222.9, 235.5, 252.7, 265.4, 291.6, 314.8, 341, 364.1, 390.3, 407.5, 420.7, 433.4, 453.6, 467.8, 490.9, 508.1, 522.3, 545.5, 571.6, 584.3],
  [0, 38.2, 61.4, 75.5, 101.7, 124.9],
];
export const FOLLOW = "make it about plants";
export const FOLLOW_X = [0, 35.1, 54.8, 77.1, 96.9, 107.7, 119.8, 131.9, 142.7, 162.4, 184.7, 207, 229.3, 241.4, 252.2, 274.5, 286.6, 306.3, 328.7, 340.8, 358];

export const DAYS = ["Pick a testable question", "Gather materials", "Run the experiment", "Chart the results", "Build the board"];
export const DAY1_NEW = "Do plants grow faster with music?";
