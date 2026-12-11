import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { MONO, SANS, SERIF, SERIF_TEXT } from "../premium/fonts";
import { FilmLook, Kinetic } from "../premium/components";
import { clamp, easeInExpo, easeInOut, easeOut, easeOutBack, easeOutExpo, lerp, mixColor, prog, rand } from "../premium/lib";
import { C, P, T, TOKENS, TOKEN_W54, beat } from "./theme";

const COL: Record<string, string> = { c1: C.c1, c2: C.c2, c3: C.c3, c4: C.c4 };
const DARK_TEXT = "#2A160B";
const CX = 540;
const CY = 1010;

/* ------------------------------------------------------------------ */
/* The room: dark warm ground, slow dot grid, soft centre light          */
/* ------------------------------------------------------------------ */
const Room: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    {/* dithered glow + vignette (scripts/v5_room.py): no 8-bit banding on the dark gradient */}
    <Img src={staticFile("fx/v5-room.png")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }} />
    <AbsoluteFill
      style={{
        backgroundImage: "radial-gradient(circle, rgba(255,214,180,0.10) 1.7px, transparent 2.3px)",
        backgroundSize: "48px 48px",
        backgroundPosition: `${(t * 5) % 48}px ${(t * 9) % 48}px`,
      }}
    />
  </AbsoluteFill>
);

/* ================================================================== */
/* TOKENS + NUMBERS (6.0 - 14.24): the sentence splits into blocks,     */
/* blocks become IDs, IDs become columns of numbers, columns collapse   */
/* into dots.                                                            */
/* ================================================================== */
const PADX = 26;
const BH = 84;
const GAP = 18;
const SP54 = 14.5;
const ROWS = [
  [0, 1, 2, 3],
  [4, 5, 6, 7],
  [8, 9],
];
const ROW_TOP = [820, 922, 1024];
const rowOf = (i: number) => ROWS.findIndex((r) => r.includes(i));
const W = TOKEN_W54;
const idW = (i: number) => TOKENS[i].id.length * 27.6; // JetBrains Mono 46px: 0.6em per glyph
const colX = (i: number) => 153 + 86 * i; // column centres for the number matrix
const HEAD_TOP = 640;
const DOT_Y = 670;

type Geo = { L: number; top: number; h: number; pl: number; pr: number; tw: number; rl: number; rr: number };
const mixGeo = (a: Geo, b: Geo, p: number): Geo => ({
  L: lerp(a.L, b.L, p),
  top: lerp(a.top, b.top, p),
  h: lerp(a.h, b.h, p),
  pl: lerp(a.pl, b.pl, p),
  pr: lerp(a.pr, b.pr, p),
  tw: lerp(a.tw, b.tw, p),
  rl: lerp(a.rl, b.rl, p),
  rr: lerp(a.rr, b.rr, p),
});

// sentence state: plain text, "maths" and "homework?" written without gaps
const SENT = (() => {
  const xs: number[] = [];
  const tops: number[] = [];
  const l1 = [0, 1, 2, 3, 4, 5];
  const w1 = l1.reduce((a, i) => a + W[i], 0) + 5 * SP54;
  let x = CX - w1 / 2;
  for (const i of l1) {
    xs[i] = x;
    tops[i] = 885;
    x += W[i] + SP54;
  }
  const w2 = W[6] + W[7] + SP54 + W[8] + W[9];
  xs[6] = CX - w2 / 2;
  xs[7] = xs[6] + W[6];
  xs[8] = xs[7] + W[7] + SP54;
  xs[9] = xs[8] + W[8];
  for (const i of [6, 7, 8, 9]) tops[i] = 965;
  return { xs, tops };
})();

const layoutRows = (rows: number[][], bw: (i: number) => number, gapAfter: (i: number) => number) => {
  const L: number[] = [];
  rows.forEach((row) => {
    const tot = row.reduce((a, i, k) => a + bw(i) + (k < row.length - 1 ? gapAfter(i) : 0), 0);
    let x = CX - tot / 2;
    for (const i of row) {
      L[i] = x;
      x += bw(i) + gapAfter(i);
    }
  });
  return L;
};
// A: blocks, but "math"+"s" still one joined block
const LA = layoutRows(ROWS, (i) => W[i] + (i === 6 ? PADX : i === 7 ? PADX : 2 * PADX), (i) => (i === 6 ? 0 : GAP));
// B: every token its own block
const LB = layoutRows(ROWS, (i) => W[i] + 2 * PADX, () => GAP);
// I: blocks sized for their ID numbers
const LI = layoutRows(ROWS, (i) => idW(i) + 2 * PADX, () => GAP);

const geoAt = (i: number, t: number): Geo => {
  const r = rowOf(i);
  const S: Geo = { L: SENT.xs[i], top: SENT.tops[i], h: BH, pl: 0, pr: 0, tw: W[i], rl: 18, rr: 18 };
  const A: Geo = { L: LA[i], top: ROW_TOP[r], h: BH, pl: i === 7 ? 0 : PADX, pr: i === 6 ? 0 : PADX, tw: W[i], rl: i === 7 ? 0 : 18, rr: i === 6 ? 0 : 18 };
  const B: Geo = { L: LB[i], top: ROW_TOP[r], h: BH, pl: PADX, pr: PADX, tw: W[i], rl: 18, rr: 18 };
  const I: Geo = { L: LI[i], top: ROW_TOP[r], h: BH, pl: PADX, pr: PADX, tw: idW(i), rl: 18, rr: 18 };
  const H: Geo = { L: colX(i) - 39, top: HEAD_TOP, h: 60, pl: 0, pr: 0, tw: 78, rl: 14, rr: 14 };
  const D: Geo = { L: colX(i) - 10, top: DOT_Y - 10, h: 20, pl: 0, pr: 0, tw: 20, rl: 10, rr: 10 };
  let g = mixGeo(S, A, splitP(i, t));
  g = mixGeo(g, B, cutP(t));
  g = mixGeo(g, I, idP(i, t));
  g = mixGeo(g, H, colP(i, t));
  return mixGeo(g, D, dotP(t));
};
const appearP = (i: number, t: number) => prog(t, 5.98 + i * 0.035, 6.5 + i * 0.035, easeOutExpo);
const splitP = (i: number, t: number) => prog(t, beat(14) + i * 0.025, beat(14) + 0.48 + i * 0.025, easeOutExpo);
const cutP = (t: number) => prog(t, beat(15), beat(15) + 0.35, easeOutExpo);
const idP = (i: number, t: number) => prog(t, T.numbers + 0.05 + i * 0.04, T.numbers + 0.6 + i * 0.04, easeInOut);
const colP = (i: number, t: number) => prog(t, beat(22) + i * 0.03, beat(22) + 0.55 + i * 0.03, easeInOut);
const dotP = (t: number) => prog(t, 13.7, 14.2, easeInOut);

const GLYPHS = "0123456789#%&<>/=+*";
const scramble = (word: string, id: string, p: number, t: number, seed: number) => {
  if (p <= 0.02) return { text: word, mono: false };
  if (p >= 0.98) return { text: id, mono: true };
  const lock = Math.floor(p * (id.length + 1));
  let s = "";
  for (let k = 0; k < id.length; k++) s += k < lock ? id[k] : GLYPHS[Math.floor(rand(seed * 13 + k * 7 + Math.floor(t * 24)) * GLYPHS.length)];
  return { text: s, mono: true };
};

const TokenBlocks: React.FC<{ t: number }> = ({ t }) => {
  if (t < 5.98 || t > 14.3) return null;
  return (
    <>
      {TOKENS.map((tok, i) => {
        const g = geoAt(i, t);
        const a = appearP(i, t);
        const bgA = Math.max(splitP(i, t), cutP(t) * (i === 7 ? 1 : 0)) * (1 - dotP(t)) + dotP(t);
        const bg = COL[tok.bg];
        const onLight = tok.bg === "c4";
        const sc = scramble(tok.w, tok.id, idP(i, t), t, i + 1);
        const fsWord = lerp(54, 46, idP(i, t));
        const fs = lerp(fsWord, 24, colP(i, t)) * (1 - dotP(t));
        const txt = mixColor(C.cream, onLight ? DARK_TEXT : C.cream, bgA);
        const dotGlow = dotP(t);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: g.L,
              top: g.top,
              width: g.tw + g.pl + g.pr,
              height: g.h,
              paddingLeft: g.pl,
              paddingRight: g.pr,
              boxSizing: "border-box",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderTopLeftRadius: g.rl,
              borderBottomLeftRadius: g.rl,
              borderTopRightRadius: g.rr,
              borderBottomRightRadius: g.rr,
              opacity: a,
              transform: `translateY(${(1 - a) * 26}px) scale(${lerp(0.92, 1, a)})`,
              filter: a < 1 ? `blur(${(1 - a) * 8}px)` : undefined,
              boxShadow: dotGlow > 0 ? `0 0 ${26 * dotGlow}px ${6 * dotGlow}px rgba(232,160,103,${0.45 * dotGlow})` : `0 10px 28px rgba(0,0,0,${0.35 * bgA})`,
              fontFamily: sc.mono ? MONO : SANS,
              fontWeight: sc.mono ? 500 : 600,
              fontSize: fs,
              letterSpacing: sc.mono ? 0 : "-0.02em",
              color: txt,
              whiteSpace: "pre",
              overflow: "hidden",
            }}
          >
            <span style={{ opacity: 1 - dotP(t) }}>{sc.text}</span>
            {/* block colour fades in under the text */}
            <span style={{ position: "absolute", inset: 0, zIndex: -1, borderRadius: "inherit", background: dotGlow > 0 ? mixColor(bg, C.c4, dotGlow) : bg, opacity: bgA }} />
          </div>
        );
      })}
    </>
  );
};

const CutFlash: React.FC<{ t: number }> = ({ t }) => {
  const p = prog(t, beat(15) - 0.05, beat(15) + 0.28);
  if (p <= 0 || p >= 1) return null;
  const x = LA[6] + PADX + W[6];
  const k = Math.sin(Math.PI * p);
  return (
    <div style={{ position: "absolute", left: x - 3, top: ROW_TOP[1] - 22, width: 6, height: BH + 44, borderRadius: 3, background: C.c5, opacity: k, transform: `scaleY(${lerp(0.3, 1, p)})`, boxShadow: `0 0 18px 6px rgba(240,162,122,${0.7 * k})` }} />
  );
};

const TokenCount: React.FC<{ t: number }> = ({ t }) => {
  const a = prog(t, beat(16), beat(16) + 0.35, easeOut) * (1 - prog(t, 9.85, 10.2));
  if (a <= 0) return null;
  const n = Math.round(lerp(0, 10, prog(t, beat(16), beat(16) + 0.5, easeOut)));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1150, textAlign: "center", fontFamily: MONO, fontSize: 30, letterSpacing: 6, color: C.c4, opacity: a }}>
      {n} TOKENS
    </div>
  );
};

/* number columns under each token ID */
const ROWS_N = 14;
const numVal = (i: number, j: number) => {
  const v = rand(i * 31.7 + j * 7.3 + 2) * 2 - 1;
  return `${v < 0 ? "-" : "+"}${Math.abs(v).toFixed(2)}`;
};
const NumberColumns: React.FC<{ t: number }> = ({ t }) => {
  if (t < 11.7 || t > 14.25) return null;
  return (
    <>
      {TOKENS.map((tok, i) => {
        const labA = colP(i, t) * (1 - dotP(t));
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: colX(i) - 50, width: 100, top: HEAD_TOP - 42, textAlign: "center", fontFamily: MONO, fontSize: 22, color: C.cream, opacity: 0.62 * labA }}>{tok.w}</div>
            {Array.from({ length: ROWS_N }, (_, j) => {
              const st = beat(23) + i * 0.045 + j * 0.055;
              const r = prog(t, st, st + 0.22, easeOut);
              if (r <= 0) return null;
              const q = prog(t, 13.58 + (ROWS_N - 1 - j) * 0.011, 13.92 + (ROWS_N - 1 - j) * 0.011, easeInExpo);
              const y = 724 + j * 42;
              const pulse = Math.pow(Math.max(0, Math.sin(t * 2.6 + rand(i * 9 + j) * 40)), 14);
              const col = mixColor(C.orangeHi, C.cream, prog(t, st + 0.05, st + 0.6));
              return (
                <div
                  key={j}
                  style={{
                    position: "absolute",
                    left: colX(i) - 43,
                    width: 86,
                    top: y - (y - DOT_Y) * q,
                    textAlign: "center",
                    fontFamily: MONO,
                    fontSize: 21,
                    color: pulse > 0.3 ? mixColor(C.cream, C.orangeHi, pulse) : col,
                    opacity: r * (1 - q) * 0.66 * (1 - j / 22),
                    transform: `translateY(${(1 - r) * -10}px)`,
                  }}
                >
                  {numVal(i, j)}
                </div>
              );
            })}
          </React.Fragment>
        );
      })}
    </>
  );
};

/* ================================================================== */
/* MEANING (14.24 - 18.4): a slowly turning 3D cloud of words.          */
/* ================================================================== */
type V3 = [number, number, number];
const CLUSTER: Record<string, V3> = {
  school: [-190, -150, 40],
  food: [300, 330, -200],
  sport: [-350, 330, 60],
  music: [310, -340, 0],
  nature: [10, 440, -300],
  tech: [-330, -380, -230],
  fn: [230, 70, 180],
};
const CLOUD: [string, string][] = [
  ["study", "school"], ["exam", "school"], ["teacher", "school"], ["revision", "school"], ["notes", "school"], ["quiz", "school"], ["algebra", "school"], ["lesson", "school"],
  ["pizza", "food"], ["pasta", "food"], ["burger", "food"], ["snack", "food"], ["noodles", "food"],
  ["football", "sport"], ["goal", "sport"], ["match", "sport"], ["team", "sport"],
  ["guitar", "music"], ["song", "music"], ["drums", "music"], ["piano", "music"],
  ["river", "nature"], ["tree", "nature"], ["rain", "nature"], ["ocean", "nature"],
  ["phone", "tech"], ["laptop", "tech"], ["screen", "tech"], ["app", "tech"],
  ["cat", "misc"], ["dog", "misc"], ["city", "misc"], ["car", "misc"], ["holiday", "misc"], ["coffee", "misc"], ["dream", "misc"], ["friend", "misc"],
];
// the school words sit on a ring around "homework" (one slot is left for "math"), so nothing overlaps
const SCHOOL_SLOTS = [-150, -105, -60, -15, 35, 140, 185, 230]; // degrees; 85° is math's slot
const cloudPos = (k: number): V3 => {
  const [w, g] = CLOUD[k];
  if (g === "school") {
    const n = CLOUD.slice(0, k).filter((c) => c[1] === "school").length;
    const a = (SCHOOL_SLOTS[n] * Math.PI) / 180;
    const h = CLUSTER.school;
    return [h[0] + Math.cos(a) * 225, h[1] + Math.sin(a) * 175, h[2] + Math.sin(a * 2) * 40];
  }
  if (w === "pizza") return [190, 360, -90];
  if (g === "misc") {
    const u = rand(k * 3.1 + 1) * Math.PI * 2;
    const v = Math.acos(rand(k * 5.3 + 2) * 2 - 1);
    const r = 330 + rand(k * 7.7 + 3) * 90;
    return [r * Math.sin(v) * Math.cos(u), r * Math.cos(v) * 0.9, r * Math.sin(v) * Math.sin(u)];
  }
  const c = CLUSTER[g];
  return [c[0] + (rand(k * 2.3 + 4) - 0.5) * 300, c[1] + (rand(k * 4.1 + 5) - 0.5) * 230, c[2] + (rand(k * 6.7 + 6) - 0.5) * 260];
};
// where our 10 tokens sit in meaning space
const TOK3: V3[] = [
  [250, -40, 290], // can
  [130, 120, 330], // you
  [10, -50, 110], // help
  [340, 50, 130], // me
  [120, -120, 250], // with
  [300, 180, 230], // my
  [-190 + Math.cos((85 * Math.PI) / 180) * 225, -150 + Math.sin((85 * Math.PI) / 180) * 175, 40], // math (on the school ring)
  [180, 210, 70], // s
  [-190, -150, 40], // homework (centre of the school cluster)
  [400, -70, 310], // ?
];
const proj = (p: V3, t: number) => {
  const a = -0.42 + 0.2 * (t - T.meaning);
  const b = 0.22;
  const x1 = p[0] * Math.cos(a) + p[2] * Math.sin(a);
  const z1 = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
  const y1 = p[1] * Math.cos(b) - z1 * Math.sin(b);
  const z2 = p[1] * Math.sin(b) + z1 * Math.cos(b);
  const s = 1300 / (1300 + z2);
  return { x: CX + x1 * s * 1.08, y: CY + y1 * s * 1.08, s };
};

const CloudWords: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.meaning || t > 18.35) return null;
  const hl = prog(t, beat(31), beat(31) + 0.4, easeOut);
  const far = prog(t, beat(33), beat(33) + 0.45, easeOut);
  const out = prog(t, 17.75, 18.25, easeInOut);
  const home = proj(TOK3[8], t);
  const pizzaK = CLOUD.findIndex((c) => c[0] === "pizza");
  const pizza = proj(cloudPos(pizzaK), t);
  const schoolKs = CLOUD.map((c, k) => (c[1] === "school" ? k : -1)).filter((k) => k >= 0);
  const sc = schoolKs.map((k) => proj(cloudPos(k), t));
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 1 - out }}>
        {schoolKs.map((k, n) => {
          const d = prog(t, beat(31) + n * 0.035, beat(31) + 0.4 + n * 0.035, easeOut);
          if (d <= 0) return null;
          const p = sc[n];
          return <line key={k} x1={home.x} y1={home.y} x2={home.x + (p.x - home.x) * d} y2={home.y + (p.y - home.y) * d} stroke={C.c4} strokeWidth={2} strokeOpacity={0.5} />;
        })}
        {far > 0 && <line x1={home.x} y1={home.y} x2={home.x + (pizza.x - home.x) * far} y2={home.y + (pizza.y - home.y) * far} stroke={C.cream} strokeWidth={3} strokeOpacity={0.7} strokeDasharray="12 12" strokeLinecap="round" />}
      </svg>
      {CLOUD.map(([w, g], k) => {
        const p = proj(cloudPos(k), t);
        const st = T.meaning + 0.05 + rand(k * 1.9 + 8) * 0.7;
        const a = prog(t, st, st + 0.5, easeOut);
        if (a <= 0) return null;
        const school = g === "school";
        const isPizza = k === pizzaK;
        const base = 0.4 * clamp(p.s * 1.25 - 0.35);
        const op = a * (1 - out) * (school ? lerp(base, 0.95, hl) : isPizza ? lerp(lerp(base, 0.22, hl), 0.9, far) : lerp(base, 0.22, hl));
        const col = school ? mixColor(C.cream, C.c4, hl) : C.cream;
        return (
          <div key={k} style={{ position: "absolute", left: p.x, top: p.y, opacity: op, transform: "translate(-5px,-50%)", display: "flex", alignItems: "center", gap: 9 * p.s, whiteSpace: "nowrap" }}>
            <div style={{ width: 9 * p.s, height: 9 * p.s, borderRadius: "50%", background: col }} />
            <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: (school ? lerp(34, 40, hl) : isPizza ? lerp(34, 40, far) : 34) * p.s, color: col, letterSpacing: "-0.01em" }}>{w}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: home.x + 40, top: home.y - 290, transform: "translateX(-50%)", fontFamily: MONO, fontSize: 28, letterSpacing: 6, color: C.c4, opacity: prog(t, beat(31) + 0.3, beat(31) + 0.7) * (1 - out) }}>CLOSE</div>
      <div style={{ position: "absolute", left: (home.x + pizza.x) / 2 + 24, top: (home.y + pizza.y) / 2 - 16, fontFamily: MONO, fontSize: 28, letterSpacing: 6, color: C.cream, opacity: 0.85 * prog(t, beat(33) + 0.3, beat(33) + 0.7) * (1 - out) }}>FAR</div>
    </>
  );
};

/* ================================================================== */
/* ATTENTION (17.85 - 22.4): the tokens form a ring, every token links  */
/* to every other, the strongest links glow; then a dive through the    */
/* layers.                                                              */
/* ================================================================== */
const RING_R = 330;
const ringXY = (i: number) => {
  const a = ((-90 + i * 36) * Math.PI) / 180;
  return { x: CX + Math.cos(a) * RING_R, y: CY + Math.sin(a) * RING_R };
};
const STRONG0: Record<string, number> = { "2-8": 1, "6-8": 0.75, "2-3": 0.6, "6-7": 0.55, "0-2": 0.45, "5-8": 0.42, "1-2": 0.35, "4-6": 0.3 };
const strongFor = (k: number): Record<string, number> => {
  if (k === 0) return STRONG0;
  const m: Record<string, number> = {};
  for (let n = 0; n < 6; n++) {
    const a = Math.floor(rand(k * 17 + n * 3) * 10);
    let b = Math.floor(rand(k * 23 + n * 5 + 1) * 10);
    if (b === a) b = (b + 3) % 10;
    m[`${Math.min(a, b)}-${Math.max(a, b)}`] = 0.35 + 0.65 * rand(k * 31 + n);
  }
  return m;
};
const PAIRS: [number, number][] = [];
for (let i = 0; i < 10; i++) for (let j = i + 1; j < 10; j++) PAIRS.push([i, j]);
const chord = (a: { x: number; y: number }, b: { x: number; y: number }, cx: number, cy: number) => {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const qx = cx + (mx - cx) * 0.3;
  const qy = cy + (my - cy) * 0.3;
  return { d: `M${a.x} ${a.y} Q${qx} ${qy} ${b.x} ${b.y}`, q: { x: qx, y: qy } };
};

// dive camera: plane k sits k*D deep, the camera moves forward through them
const D = 600;
const F = 700;
const camZ = (t: number) => 7 * D * prog(t, T.dive, 22.32, easeInOut);
const planeScale = (k: number, t: number) => {
  const den = F + k * D - camZ(t);
  return den <= 1 ? 99 : F / den;
};
const nearFade = (s: number) => 1 - prog(s, 2.0, 3.6);

/** token node position: header dot -> meaning cloud -> attention ring (scaled with plane 0) */
const nodeAt = (i: number, t: number) => {
  const dot = { x: colX(i), y: DOT_Y, s: 1 };
  const cl = proj(TOK3[i], t);
  const p1 = prog(t, T.meaning + i * 0.03, T.meaning + 0.72 + i * 0.03, easeInOut);
  const p2 = prog(t, 17.85 + i * 0.02, 18.45 + i * 0.02, easeInOut);
  const r = ringXY(i);
  const s0 = planeScale(0, t);
  const rx = CX + (r.x - CX) * s0;
  const ry = CY + (r.y - CY) * s0;
  let x = lerp(dot.x, cl.x, p1);
  let y = lerp(dot.y, cl.y, p1);
  x = lerp(x, rx, p2);
  y = lerp(y, ry, p2);
  return { x, y, cloudS: lerp(1, cl.s, p1), ring: p2, s0 };
};

const TokenNodes: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.meaning || t > 22.0) return null;
  const hl = prog(t, beat(31), beat(31) + 0.4, easeOut) * (1 - prog(t, 17.75, 18.2));
  return (
    <>
      {TOKENS.map((tok, i) => {
        const n = nodeAt(i, t);
        const s = lerp(n.cloudS, 1, n.ring) * (n.ring > 0 ? lerp(1, n.s0, n.ring) : 1);
        const op = nearFade(n.s0);
        if (op <= 0) return null;
        const pillW = (W[i] * 34) / 54 + 36;
        const homeHl = (i === 8 || i === 6) && hl > 0;
        const labCol = homeHl ? mixColor(C.cream, C.c5, hl) : C.cream;
        return (
          <div key={i} style={{ position: "absolute", left: n.x, top: n.y, opacity: op, transform: `translate(-50%,-50%) scale(${s})` }}>
            {/* pill body (ring) */}
            <div
              style={{
                position: "absolute",
                left: -lerp(10, pillW / 2, n.ring),
                top: -lerp(10, 29, n.ring),
                width: lerp(20, pillW, n.ring),
                height: lerp(20, 58, n.ring),
                borderRadius: 29,
                background: mixColor(C.c4, C.c1, n.ring),
                border: `1.5px solid ${mixColor(C.c4, C.c3, n.ring)}`,
                boxSizing: "border-box",
                boxShadow: `0 0 ${lerp(22, 14, n.ring) + 14 * hl}px ${lerp(5, 0, n.ring)}px rgba(232,160,103,${lerp(0.5, 0.25, n.ring) + (homeHl ? 0.3 * hl : 0)})`,
              }}
            />
            {/* label: right of the dot in the cloud, centred in the pill on the ring */}
            <div
              style={{
                position: "absolute",
                left: lerp(22, 0, n.ring),
                top: 0,
                transform: `translate(${lerp(0, -50, n.ring)}%, -52%)`,
                fontFamily: SANS,
                fontWeight: 600,
                fontSize: lerp(38, 34, n.ring),
                letterSpacing: "-0.01em",
                color: labCol,
                whiteSpace: "nowrap",
              }}
            >
              {tok.w}
            </div>
          </div>
        );
      })}
    </>
  );
};

const RingLayers: React.FC<{ t: number }> = ({ t }) => {
  if (t < 18.3 || t > 22.45) return null;
  const glowOn = prog(t, beat(39) - 0.2, beat(39) + 0.25, easeOut);
  const planes = [6, 5, 4, 3, 2, 1, 0];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <filter id="glow5" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      {planes.map((k) => {
        const s = planeScale(k, t);
        const show = k === 0 ? 1 : prog(t, T.dive - 0.25 + k * 0.03, T.dive + 0.25 + k * 0.03);
        const farFade = clamp(1.35 - (k * D - camZ(t)) / (4.2 * D));
        const op = show * nearFade(s) * farFade;
        if (op <= 0.003) return null;
        const rot = k * 13;
        const strong = strongFor(k);
        const pts = Array.from({ length: 10 }, (_, i) => {
          if (k === 0) {
            const n = nodeAt(i, t);
            return { x: n.x, y: n.y };
          }
          const r = ringXY(i);
          const a = (rot * Math.PI) / 180;
          const ox = r.x - CX;
          const oy = r.y - CY;
          return { x: CX + (ox * Math.cos(a) - oy * Math.sin(a)) * s, y: CY + (ox * Math.sin(a) + oy * Math.cos(a)) * s };
        });
        const sw = Math.min(s, 2.5);
        return (
          <g key={k} opacity={op}>
            {PAIRS.map(([i, j]) => {
              const key = `${i}-${j}`;
              const w = strong[key] ?? 0;
              const draw = k === 0 ? prog(t, 18.55 + (i + j) * 0.022, 19.05 + (i + j) * 0.022, easeOut) : 1;
              if (draw <= 0) return null;
              const c = chord(pts[i], pts[j], CX, CY);
              const lit = k === 0 ? w * glowOn : w;
              return (
                <React.Fragment key={key}>
                  {lit > 0.01 && <path d={c.d} fill="none" stroke={C.c3} strokeWidth={(10 + 18 * w) * sw} strokeOpacity={0.32 * lit} filter="url(#glow5)" pathLength={1} strokeDasharray={`${draw} 1`} />}
                  <path d={c.d} fill="none" stroke={lit > 0.01 ? mixColor(C.cream, C.c4, clamp(lit * 1.4)) : C.cream} strokeWidth={(1.4 + 5 * lit) * sw} strokeOpacity={0.13 + 0.8 * lit} pathLength={1} strokeDasharray={`${draw} 1`} strokeLinecap="round" />
                </React.Fragment>
              );
            })}
            {k > 0 &&
              pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={9 * sw} fill={C.c4} />)}
            {k > 0 && (
              <text x={CX} y={CY - (RING_R + 70) * s} textAnchor="middle" fill={C.cream} fillOpacity={0.6} fontFamily={MONO} fontSize={24 * sw} letterSpacing={5 * sw}>
                LAYER {k + 1}
              </text>
            )}
          </g>
        );
      })}
      {/* a pulse running along the strongest link: help -> homework */}
      {t > beat(39) && t < T.dive + 0.4 && (() => {
        const a = nodeAt(2, t);
        const b = nodeAt(8, t);
        const c = chord(a, b, CX, CY).q;
        const u = ((t - beat(39)) / 0.55) % 1;
        const x = (1 - u) * (1 - u) * a.x + 2 * (1 - u) * u * c.x + u * u * b.x;
        const y = (1 - u) * (1 - u) * a.y + 2 * (1 - u) * u * c.y + u * u * b.y;
        const o = Math.sin(Math.PI * u) * nearFade(planeScale(0, t));
        return <circle cx={x} cy={y} r={9} fill={C.c5} opacity={o} style={{ filter: "drop-shadow(0 0 10px rgba(240,162,122,0.9))" }} />;
      })()}
      <text x={CX} y={CY - (RING_R + 70) * planeScale(0, t)} textAnchor="middle" fill={C.cream} fillOpacity={0.6 * prog(t, T.dive - 0.2, T.dive + 0.2) * nearFade(planeScale(0, t))} fontFamily={MONO} fontSize={24 * Math.min(planeScale(0, t), 2.5)} letterSpacing={5}>
        LAYER 1
      </text>
    </svg>
  );
};

/* ================================================================== */
/* TRAINING (22.2 - 26.45): a tunnel of pages, then the three goals.    */
/* ================================================================== */
const ZR = 3200;
const NEAR = 90;
const FP = 520;
const PAGES = Array.from({ length: 44 }, (_, i) => ({
  th: rand(i * 7.1 + 3) * Math.PI * 2,
  r: 250 + rand(i * 3.3 + 1) * 470,
  z0: rand(i * 5.7 + 2) * ZR,
  rot: (rand(i * 9.1 + 4) - 0.5) * 26,
  lines: Array.from({ length: 9 }, (_, k) => 0.5 + 0.45 * rand(i * 13 + k)),
}));
const pageDist = (t: number) => {
  const a = 21.95;
  const v = 1900;
  const d1 = v * clamp(t - a, 0, 24.2 - a);
  const u = clamp(t - 24.2, 0, 0.7);
  const d2 = v * u - (1600 / (2 * 0.7)) * u * u;
  return d1 + d2 + 300 * Math.max(0, t - 24.9);
};
const Pages: React.FC<{ t: number }> = ({ t }) => {
  const g = prog(t, 21.95, 22.4) * (1 - prog(t, 24.55, 25.25));
  if (g <= 0) return null;
  const dist = pageDist(t);
  const items = PAGES.map((pg, i) => {
    const z = (((pg.z0 - dist) % ZR) + ZR) % ZR + NEAR;
    return { pg, i, z };
  }).sort((a, b) => b.z - a.z);
  return (
    <>
      {items.map(({ pg, i, z }) => {
        const s = FP / z;
        const op = g * clamp((z - NEAR) / 260) * clamp((ZR + NEAR - z) / 700) * (1 - prog(s, 1.9, 3.1));
        if (op <= 0.01) return null;
        const w = 230 * s;
        const h = 300 * s;
        const x = CX + Math.cos(pg.th) * pg.r * s;
        const y = CY + Math.sin(pg.th) * pg.r * s;
        return (
          <div key={i} style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 10 * s, background: "#EADCC8", opacity: op * 0.82, transform: `rotate(${pg.rot}deg)`, padding: `${26 * s}px ${22 * s}px`, boxSizing: "border-box", boxShadow: `0 ${10 * s}px ${30 * s}px rgba(0,0,0,0.35)` }}>
            <div style={{ height: 12 * s, width: "60%", borderRadius: 6 * s, background: "#B89B7C", marginBottom: 18 * s }} />
            {pg.lines.map((l, k) => (
              <div key={k} style={{ height: 7 * s, width: `${l * 100}%`, borderRadius: 4 * s, background: "#CDB89F", marginBottom: 13 * s }} />
            ))}
          </div>
        );
      })}
    </>
  );
};

const GOALS = ["helpful", "honest", "harmless"];
const Goals: React.FC<{ t: number }> = ({ t }) => {
  if (t < beat(49) - 0.05 || t > T.predict + 0.1) return null;
  return (
    <>
      {GOALS.map((g, k) => {
        const at = beat(49 + k);
        const p = prog(t, at, at + 0.42, easeOutExpo);
        const out = prog(t, 26.1 + k * 0.05, 26.38 + k * 0.05, easeInExpo);
        if (p <= 0) return null;
        const y = 815 + k * 168;
        const ring = prog(t, at, at + 0.6, easeOut);
        const rd = lerp(180, 760, ring);
        return (
          <React.Fragment key={g}>
            <div style={{ position: "absolute", left: CX - rd / 2, top: y - rd / 2, width: rd, height: rd, borderRadius: "50%", border: `2px solid ${C.c4}`, boxSizing: "border-box", opacity: (1 - ring) * 0.4 * (1 - out) }} />
            <div
              style={{
                position: "absolute",
                left: CX,
                top: y,
                transform: `translate(-50%,-50%) translateY(${out * 60}px) scale(${lerp(1.35, 1, p)})`,
                padding: "6px 60px 14px",
                borderRadius: 999,
                border: `3px solid ${C.c3}`,
                background: "rgba(210,105,60,0.12)",
                boxShadow: `0 0 40px rgba(210,105,60,${0.25 * p})`,
                fontFamily: SERIF,
                fontStyle: "italic",
                fontSize: 92,
                lineHeight: 1.05,
                color: C.cream,
                opacity: clamp(p * 2) * (1 - out),
                filter: p < 1 ? `blur(${(1 - p) * 10}px)` : undefined,
                whiteSpace: "nowrap",
              }}
            >
              {g}
            </div>
          </React.Fragment>
        );
      })}
    </>
  );
};

/* ================================================================== */
/* PREDICTION (26.45 - 30.3): next-word odds, round after round.        */
/* ================================================================== */
type Round = { at: number; pick: number; grow: number; opts: [string, number][]; out: string };
const ROUNDS: Round[] = [
  { at: 26.75, pick: beat(54), grow: 0.5, opts: [["Sure", 0.62], ["Of", 0.18], ["Yes", 0.11], ["I", 0.06]], out: "Sure" },
  { at: 27.6, pick: beat(55), grow: 0.28, opts: [["!", 0.71], [",", 0.18], [".", 0.07], ["—", 0.03]], out: "!" },
  { at: 28.08, pick: beat(56), grow: 0.28, opts: [["Let's", 0.48], ["What", 0.21], ["I", 0.14], ["Which", 0.09]], out: " Let's" },
  { at: 28.56, pick: beat(56.5), grow: 0.13, opts: [["start", 0.57], ["do", 0.2], ["look", 0.11], ["go", 0.06]], out: " start" },
  { at: 28.82, pick: beat(57), grow: 0.13, opts: [["with", 0.81], ["by", 0.1], ["on", 0.05], ["at", 0.03]], out: " with" },
  { at: 29.07, pick: beat(57.5), grow: 0.13, opts: [["question", 0.64], ["the", 0.22], ["your", 0.08], ["part", 0.04]], out: " question" },
  { at: 29.33, pick: beat(58), grow: 0.13, opts: [["1", 0.77], ["one", 0.12], ["2", 0.06], ["A", 0.03]], out: " 1" },
  { at: 29.58, pick: beat(58.5), grow: 0.13, opts: [[".", 0.88], ["!", 0.07], [",", 0.03], [":", 0.01]], out: "." },
];
const ROW_Y = [880, 990, 1100, 1210];
const Prediction: React.FC<{ t: number }> = ({ t }) => {
  if (t < 26.5 || t > 30.62) return null;
  const chartA = 1 - prog(t, 29.98, 30.28, easeInOut);
  const ri = Math.max(0, ROUNDS.filter((r) => r.at <= t).length - 1);
  const R = ROUNDS[ri];
  const picked = ROUNDS.filter((r) => r.pick <= t);
  const caretOn = Math.floor(t / (P / 2)) % 2 === 0;
  return (
    <>
      {/* the answer, built one token at a time */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", fontFamily: SERIF_TEXT, fontWeight: 400, fontSize: 60, color: C.cream, letterSpacing: "-0.005em", opacity: prog(t, 26.55, 26.9), whiteSpace: "pre" }}>
        {picked.map((r, k) => {
          const p = prog(t, r.pick, r.pick + 0.22, easeOutBack);
          return (
            <span key={k} style={{ display: "inline-block", color: mixColor(C.orangeHi, C.cream, prog(t, r.pick + 0.15, r.pick + 0.6)), transform: `scale(${lerp(1.25, 1, p)})`, transformOrigin: "50% 80%" }}>
              {r.out}
            </span>
          );
        })}
        <span style={{ display: "inline-block", width: 4, height: "0.9em", marginLeft: 4, verticalAlign: "-0.12em", background: C.orangeHi, opacity: caretOn && t < 30.4 ? 0.9 : 0 }} />
      </div>
      {chartA > 0 &&
        R.opts.map(([lab, pct], k) => {
          const enter = prog(t, 26.6 + k * 0.06, 26.95 + k * 0.06, easeOutExpo);
          const g = prog(t, R.at, R.at + R.grow, easeOutExpo);
          const roll = prog(t, R.at, R.at + 0.1, easeOut);
          const win = k === 0 ? prog(t, R.pick - 0.16, R.pick, easeOut) : 0;
          const dim = k > 0 ? prog(t, R.pick - 0.16, R.pick, easeOut) : 0;
          const bw = 560 * pct * g;
          return (
            <div key={k} style={{ position: "absolute", left: 0, top: ROW_Y[k] - 30, width: 1080, height: 60, opacity: enter * chartA * (1 - 0.55 * dim), transform: `translateX(${(1 - enter) * 60}px)` }}>
              <div style={{ position: "absolute", right: 1080 - 330, top: 2, fontFamily: SANS, fontWeight: 600, fontSize: 46, lineHeight: "56px", color: win > 0 ? mixColor(C.cream, C.orangeHi, win) : C.cream, opacity: ri === 0 ? 1 : roll, transform: `translateY(${(1 - roll) * 14}px)`, whiteSpace: "pre" }}>
                {lab}
              </div>
              <div style={{ position: "absolute", left: 360, top: 5, width: 560, height: 50, borderRadius: 12, background: "rgba(255,235,215,0.06)" }} />
              <div style={{ position: "absolute", left: 360, top: 5, width: bw, height: 50, borderRadius: 12, background: win > 0 ? mixColor("#7A4A30", C.c3, win) : "#7A4A30", boxShadow: win > 0 ? `0 0 ${30 * win}px rgba(210,105,60,${0.55 * win})` : undefined }} />
              <div style={{ position: "absolute", left: 360 + bw + 16, top: 12, fontFamily: MONO, fontSize: 30, color: C.cream, opacity: 0.8 }}>{Math.round(pct * 100 * g)}%</div>
            </div>
          );
        })}
    </>
  );
};

/* ================================================================== */
/* Captions + the honesty tag                                           */
/* ================================================================== */
const Captions: React.FC<{ t: number }> = ({ t }) => {
  const k = { accent: C.orangeHi, color: C.cream, y: 372, size: 62, weight: 700 } as const;
  return (
    <>
      <Kinetic t={t} text="Your words become *tokens.*" inAt={6.5} outAt={9.75} {...k} />
      <Kinetic t={t} text="Each token becomes *numbers.*" inAt={10.3} outAt={13.62} {...k} />
      <Kinetic t={t} text="Similar meanings|sit *close* *together.*" inAt={14.45} outAt={17.7} {...k} />
      <Kinetic t={t} text="It weighs how every|word *connects.*" inAt={18.5} outAt={20.05} {...k} />
      <Kinetic t={t} text="…through *layer* after layer." inAt={20.5} outAt={21.95} {...k} />
      <Kinetic t={t} text="It learned from|*huge* amounts of text," inAt={22.55} outAt={24.1} {...k} />
      <Kinetic t={t} text="then was trained to be" inAt={24.45} outAt={26.05} {...k} />
      <Kinetic t={t} text="Then it *predicts*|the next word." inAt={26.6} outAt={28.25} {...k} />
      <Kinetic t={t} text="Over and *over.*" inAt={28.6} outAt={30.0} {...k} />
    </>
  );
};

const SimplifiedTag: React.FC<{ t: number }> = ({ t }) => {
  const a = prog(t, 6.7, 7.2) * (1 - prog(t, 29.9, 30.2));
  if (a <= 0) return null;
  return <div style={{ position: "absolute", left: 0, right: 0, top: 474, textAlign: "center", fontFamily: MONO, fontSize: 23, letterSpacing: 7, color: C.cream, opacity: 0.5 * a }}>SIMPLIFIED</div>;
};

// keeps the captions readable while bright pages fly past
const TopShade: React.FC<{ t: number }> = ({ t }) => {
  const a = prog(t, 21.95, 22.4) * (1 - prog(t, 24.6, 25.2));
  if (a <= 0) return null;
  return <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(21,16,12,0.92) 0%, rgba(21,16,12,0.85) 24%, rgba(21,16,12,0) 34%)", opacity: a }} />;
};

export const Interior: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: C.dark }}>
    <Room t={t} />
    {/* a slow push across tokens + numbers so the read holds keep moving; it eases back out
        while the columns collapse, so the dots hand over to the meaning cloud exactly */}
    <AbsoluteFill style={{ transformOrigin: `${CX}px ${CY}px`, transform: `scale(${1 + 0.04 * prog(t, 6.3, 13.6, easeInOut) * (1 - prog(t, 13.6, 14.2, easeInOut))})` }}>
      <TokenBlocks t={t} />
      <CutFlash t={t} />
      <TokenCount t={t} />
      <NumberColumns t={t} />
    </AbsoluteFill>
    <CloudWords t={t} />
    <RingLayers t={t} />
    <TokenNodes t={t} />
    <Pages t={t} />
    <TopShade t={t} />
    <Goals t={t} />
    <Prediction t={t} />
    <Captions t={t} />
    <SimplifiedTag t={t} />
    <FilmLook grain={0.05} vignette={0} />
  </AbsoluteFill>
);
