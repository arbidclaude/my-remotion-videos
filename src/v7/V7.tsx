import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { FilmBlur, blurSamples } from "../premium/components";
import { MONO, SANS_VAR, SERIF, SERIF_TEXT } from "../premium/fonts";
import { clamp, easeInExpo, easeInOut, easeOut, easeOutBack, easeOutExpo, lerp, prog, rand, smoothKeys } from "../premium/lib";
import { SPARK_D, WORD_D } from "./logo";
import { b, BEAT, C, CLICK, DAY1_NEW, DAYS, DUR7, FOLLOW, FOLLOW_X, FPS7, P, PROMPT_LINES, PROMPT_X, T } from "./theme";

export { FRAMES7, FPS7 } from "./theme";

/* ------------------------------------------------------------------ */
/* Camera: a CSS 3D world plus a matching JS projection for overlays  */
/* ------------------------------------------------------------------ */
type V3 = [number, number, number];
type Cam = { x: number; y: number; z: number; d: number; yaw: number; pitch: number; roll: number };
const RAD = Math.PI / 180;
const camCss = (c: Cam) =>
  `translateZ(${P - c.d}px) rotateZ(${c.roll}deg) rotateX(${c.pitch}deg) rotateY(${c.yaw}deg) translate3d(${-c.x}px, ${-c.y}px, ${-c.z}px)`;

const project = (c: Cam, p: V3) => {
  let x = p[0] - c.x;
  let y = p[1] - c.y;
  let z = p[2] - c.z;
  const cy = Math.cos(c.yaw * RAD), sy = Math.sin(c.yaw * RAD);
  [x, z] = [x * cy + z * sy, -x * sy + z * cy];
  const cp = Math.cos(c.pitch * RAD), sp = Math.sin(c.pitch * RAD);
  [y, z] = [y * cp - z * sp, y * sp + z * cp];
  const cr = Math.cos(c.roll * RAD), sr = Math.sin(c.roll * RAD);
  [x, y] = [x * cr - y * sr, x * sr + y * cr];
  z += P - c.d;
  const depth = P - z;
  const s = P / Math.max(depth, 1);
  return { x: 540 + x * s, y: 960 + y * s, s, depth };
};

// depth of field: blur grows with distance from the focus plane (the camera target)
const dof = (c: Cam, p: V3, k = 9) => {
  const { depth } = project(c, p);
  return clamp(Math.abs(depth - c.d) / c.d, 0, 2.2) * k;
};

const World: React.FC<{ cam: Cam; children: React.ReactNode; opacity?: number }> = ({ cam, children, opacity = 1 }) => (
  <AbsoluteFill style={{ perspective: P, perspectiveOrigin: "540px 960px", opacity }}>
    <div style={{ position: "absolute", left: 540, top: 960, width: 0, height: 0, transformStyle: "preserve-3d", transform: camCss(cam) }}>{children}</div>
  </AbsoluteFill>
);

const Obj: React.FC<{ p: V3; rx?: number; ry?: number; rz?: number; s?: number; origin?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({
  p,
  rx = 0,
  ry = 0,
  rz = 0,
  s = 1,
  origin,
  style,
  children,
}) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: 0,
      transform: `translate3d(${p[0]}px, ${p[1]}px, ${p[2]}px) rotateY(${ry}deg) rotateX(${rx}deg) rotateZ(${rz}deg) scale(${s}) translate(-50%, -50%)`,
      transformOrigin: origin,
      transformStyle: "preserve-3d",
      ...style,
    }}
  >
    {children}
  </div>
);

const lerpCam = (a: Cam, c: Cam, p: number): Cam => ({
  x: lerp(a.x, c.x, p),
  y: lerp(a.y, c.y, p),
  z: lerp(a.z, c.z, p),
  d: lerp(a.d, c.d, p),
  yaw: lerp(a.yaw, c.yaw, p),
  pitch: lerp(a.pitch, c.pitch, p),
  roll: lerp(a.roll, c.roll, p),
});

// camera keyframes: [t, x, y, z, d, yaw, pitch, roll], monotone-cubic per channel
const camKeys = (keys: number[][]) => {
  const ch = [1, 2, 3, 4, 5, 6, 7].map((i) => smoothKeys(keys.map((k) => [k[0], k[i]] as [number, number])));
  return (t: number): Cam => ({ x: ch[0](t), y: ch[1](t), z: ch[2](t), d: ch[3](t), yaw: ch[4](t), pitch: ch[5](t), roll: ch[6](t) });
};

/* ------------------------------------------------------------------ */
/* Materials                                                           */
/* ------------------------------------------------------------------ */
const glass = (rim: number, radius: number, fill = 0.86): React.CSSProperties => ({
  borderRadius: radius,
  border: "2px solid transparent",
  background: `linear-gradient(180deg, rgba(38,29,25,${fill}), rgba(17,13,12,${fill + 0.06})) padding-box, linear-gradient(140deg, rgba(255,214,190,${0.42 + 0.5 * rim}) 0%, rgba(217,119,87,${0.22 + 0.5 * rim}) 28%, rgba(217,119,87,${0.06 + 0.22 * rim}) 62%, rgba(244,168,135,${0.24 + 0.5 * rim}) 100%) border-box`,
  boxShadow: `inset 0 1px 0 rgba(255,235,220,0.10), inset 0 0 46px rgba(217,119,87,${0.05 + 0.13 * rim}), 0 0 ${26 + 50 * rim}px rgba(217,119,87,${0.06 + 0.2 * rim}), 0 40px 90px rgba(0,0,0,0.55)`,
});

// light falls off with inverse square, 1/(1+(r/r0)^2), as 14 stops so there is no visible edge
const falloff = (rgb: string, a: number, r0 = 0.3) => {
  const edge = 1 / (1 + (1 / r0) ** 2);
  const stops: string[] = [];
  for (let i = 0; i <= 13; i++) {
    const r = i / 13;
    const v = (1 / (1 + (r / r0) ** 2) - edge) / (1 - edge);
    stops.push(`rgba(${rgb},${(a * v).toFixed(4)}) ${(r * 100).toFixed(1)}%`);
  }
  return `radial-gradient(closest-side, ${stops.join(", ")})`;
};
// perceptual scale: equal steps in log space, so scale-ins don't rush at the end
const lerpScale = (a: number, c: number, e: number) => a * Math.pow(c / a, e);

const Pool: React.FC<{ p: V3; w: number; h: number; a: number }> = ({ p, w, h, a }) => (
  <Obj p={p} style={{ width: w, height: h, borderRadius: "50%", background: falloff("217,119,87", a) }} />
);

/* ------------------------------------------------------------------ */
/* Prompt typing schedule                                              */
/* ------------------------------------------------------------------ */
const SEQ: { li: number; ci: number }[] = [];
const TIMES: number[] = (() => {
  const raw: number[] = [];
  let acc = 0;
  PROMPT_LINES.forEach((L, li) => {
    for (let ci = 1; ci <= L.length; ci++) {
      const prev = L[ci - 2] ?? "";
      let dt = 0.046 + (rand(li * 131 + ci * 7) - 0.5) * 0.026;
      if (L[ci - 1] === " ") dt = 0.056;
      if (".?,".includes(prev) && prev !== "") dt += 0.16;
      if (ci === 1 && li > 0) dt += 0.1;
      acc += dt;
      raw.push(acc);
      SEQ.push({ li, ci });
    }
  });
  const k = (T.typeEnd - T.typeA) / acc;
  return raw.map((r) => T.typeA + r * k);
})();
const typed = (t: number) => {
  let i = -1;
  while (i + 1 < TIMES.length && TIMES[i + 1] <= t) i++;
  return i < 0 ? { li: 0, ci: 0, n: 0 } : { ...SEQ[i], n: i + 1 };
};

// prompt box geometry (world, centred on the origin)
const BOX_W = 900;
const BOX_H = 380;
const PAD_X = 60;
const LINE_TOP = 50;
const LINE_H = 72;
const caretWorld = (t: number): V3 => {
  const s = typed(t);
  return [-BOX_W / 2 + PAD_X + PROMPT_X[s.li][s.ci], -BOX_H / 2 + LINE_TOP + s.li * LINE_H + 36, 0];
};
// camera follows a softened caret (average of recent positions)
const caretSoft = (t: number): V3 => {
  let x = 0, y = 0;
  const n = 9;
  for (let i = 0; i < n; i++) {
    const c = caretWorld(t - i * 0.032);
    x += c[0];
    y += c[1];
  }
  return [x / n, y / n, 0];
};

const SEND: V3 = [BOX_W / 2 - 44 - 34, BOX_H / 2 - 34 - 34, 0];

/* ------------------------------------------------------------------ */
/* Thought fragments                                                   */
/* ------------------------------------------------------------------ */
type Frag = { text: string; kind: "sans" | "serif" | "mono"; p: V3; useful?: number };
const FRAGS: Frag[] = [
  { text: "volcano again?", kind: "serif", p: [-330, -420, -700] },
  { text: "no idea", kind: "sans", p: [360, 260, -950] },
  { text: "poster board??", kind: "sans", p: [-380, 520, -1300] },
  { text: "is it graded?", kind: "mono", p: [330, -620, -1600] },
  { text: "panic.", kind: "serif", p: [-300, 40, -1900] },
  { text: "tonight??", kind: "sans", p: [420, -80, -2250] },
  { text: "glue stick", kind: "mono", p: [-420, -560, -2550] },
  { text: "google it", kind: "sans", p: [300, 640, -2800] },
  { text: "baking soda", kind: "serif", p: [-360, 700, -3150] },
  { text: "start tmrw", kind: "mono", p: [360, -760, -3400] },
  { text: "too late?", kind: "serif", p: [-470, -230, -3700] },
  { text: "what do I even test?", kind: "sans", p: [250, -140, -1750] },
  { text: "cardboard??", kind: "mono", p: [-230, 170, -2000] },
  { text: "why did I wait", kind: "serif", p: [210, 230, -2200] },
  // the useful thoughts, gathered where the camera slows down
  { text: "due in 5 days", kind: "mono", p: [-250, -540, -4300], useful: 0 },
  { text: "what’s a hypothesis?", kind: "sans", p: [200, -270, -4480], useful: 1 },
  { text: "materials??", kind: "sans", p: [-230, 10, -4260], useful: 2 },
  { text: "plants?", kind: "serif", p: [230, 280, -4520], useful: 3 },
  { text: "need a chart", kind: "mono", p: [-170, 560, -4330], useful: 4 },
  // background noise behind the cluster
  { text: "help", kind: "sans", p: [470, 760, -4700] },
  { text: "ask mom", kind: "mono", p: [-480, 330, -4900] },
  { text: "what even is science", kind: "serif", p: [130, -830, -5000] },
  { text: "maybe next year", kind: "sans", p: [480, -480, -5200] },
  { text: "5 days?!", kind: "serif", p: [-120, 900, -5300] },
];
const USEFUL = FRAGS.filter((f) => f.useful !== undefined).sort((a, c) => (a.useful ?? 0) - (c.useful ?? 0));

const fragFont = (kind: Frag["kind"]): React.CSSProperties =>
  kind === "serif"
    ? { fontFamily: SERIF, fontStyle: "italic", fontSize: 80, letterSpacing: "-0.01em" }
    : kind === "mono"
      ? { fontFamily: MONO, fontWeight: 500, fontSize: 46, letterSpacing: "0.02em" }
      : { fontFamily: SANS_VAR, fontWeight: 500, fontSize: 60, letterSpacing: "-0.02em" };

/* thread: Catmull-Rom spline through the useful thoughts */
const THREAD_PTS: V3[] = [[-40, -1500, -4300], ...USEFUL.map((f) => f.p), [40, 1500, -4350]];
const catmull = (pts: V3[], u: number): V3 => {
  const n = pts.length - 1;
  const f = clamp(u, 0, 0.99999) * n;
  const i = Math.floor(f);
  const s = f - i;
  const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n, i + 2)];
  const r = [0, 1, 2].map((k) =>
    0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * s + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * s * s + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * s * s * s),
  );
  return r as V3;
};
const NS = 150;
const THREAD: V3[] = new Array(NS + 1).fill(0).map((_, i) => catmull(THREAD_PTS, i / NS));
const U_AT = USEFUL.map((_, k) => (k + 1) / (THREAD_PTS.length - 1));
const threadHead = (t: number) => prog(t, T.thread, T.threadEnd, easeInOut);
const U_IDX = U_AT.map((u) => Math.round(u * NS));
// where sample i of the thread lands on the straight spine (screen y)
const SPINE_KNOTS: [number, number][] = [[0, 400], ...U_IDX.map((i, k) => [i, 960 + (k - 2) * 198] as [number, number]), [NS, 1520]];
const spineY = (i: number) => {
  let j = 0;
  while (j < SPINE_KNOTS.length - 2 && i > SPINE_KNOTS[j + 1][0]) j++;
  const [a, ya] = SPINE_KNOTS[j];
  const [c, yc] = SPINE_KNOTS[j + 1];
  return lerp(ya, yc, (i - a) / (c - a));
};

/* ------------------------------------------------------------------ */
/* Camera paths                                                        */
/* ------------------------------------------------------------------ */
const MACRO_D = P / 2.1;
const WIDE: Cam = { x: 10, y: 20, z: 0, d: P, yaw: -7, pitch: 7, roll: 0 };

const MEDIUM: Cam = { x: -10, y: -28, z: 0, d: P / 1.12, yaw: -9, pitch: 7, roll: -0.4 };
const promptCam = (t: number): Cam => {
  const c = caretSoft(t);
  const drift = prog(t, 0, T.medium, easeInOut);
  const macro: Cam = { x: c[0] + 110, y: c[1] + 6, z: 0, d: MACRO_D * (1 + 0.05 * drift), yaw: -17 + 3 * drift, pitch: 10 - 1 * drift, roll: -1.4 + 0.5 * drift };
  const md = prog(t, T.mediumEnd, T.pull, easeInOut);
  const medium: Cam = { ...MEDIUM, x: MEDIUM.x - 14 * md, d: MEDIUM.d * (1 + 0.025 * md), yaw: MEDIUM.yaw + 1.5 * md };
  const cam1 = lerpCam(macro, medium, prog(t, T.medium, T.mediumEnd, easeInOut));
  const cam = lerpCam(cam1, WIDE, prog(t, T.pull, T.pullEnd, easeInOut));
  // lean in on the send button just before the click, then a small recoil
  const lean = prog(t, CLICK - 0.42, CLICK - 0.02, easeInOut) * (1 - prog(t, CLICK, CLICK + 0.3, easeOut));
  cam.d *= 1 - 0.07 * lean;
  cam.x += 40 * lean;
  cam.y += 20 * lean;
  return cam;
};

const cloudCam = camKeys([
  [CLICK + 0.04, WIDE.x, WIDE.y, 0, P, WIDE.yaw, WIDE.pitch, 0],
  [CLICK + 0.66, 0, 0, -1750, P, -3, 5, -1],
  [CLICK + 2.1, 40, -10, -2650, P, 3, 2, 1.5],
  [CLICK + 3.4, -30, 10, -3450, P, -2, 2, -1],
  [T.thread, 0, 0, -3980, P, 0, 1, 0],
  [T.threadEnd, 0, 10, -4150, P, -1, 2, 0],
  [T.cardsWorld - 0.7, 0, 0, -4230, P, 0, 0, 0],
  [T.cardsWorld, 0, 0, -4240, P, 0, 0, 0],
]);

// card stack layout (world, z = 0 plane)
const SPINE_X = -420;
const CARD_X = SPINE_X + 70 + 390; // card centre: cards start 70 px right of the spine
const CARD_W = 780;
const CARD_H = 168;
const cardY = (k: number) => (k - 2) * 198;
const FOLLOW_Y = 640;

const tickKeys: number[][] = [];
const TICK_SHOT = [
  { z: 1.42, yaw: -8, roll: 0, dx: 0 },
  { z: 1.5, yaw: -3, roll: 1.2, dx: 14 },
  { z: 1.36, yaw: -10, roll: -1, dx: -10 },
  { z: 1.55, yaw: -4, roll: 0.6, dx: 10 },
  { z: 1.44, yaw: -7, roll: -0.6, dx: 0 },
];
T.tick.forEach((tk, k) => {
  const y = cardY(k);
  const sh = TICK_SHOT[k];
  tickKeys.push([tk - 0.52, -60 + sh.dx, k === 0 ? -250 : cardY(k - 1) + 10, 0, P / (sh.z - 0.06), sh.yaw + 2, 4, sh.roll * 0.5]);
  tickKeys.push([tk - 0.06, -62 + sh.dx, y + 4, 0, P / sh.z, sh.yaw, 5, sh.roll]);
  tickKeys.push([tk + 0.22, -60 + sh.dx, y, 0, P / (sh.z + 0.02), sh.yaw + 0.5, 5, sh.roll]);
});
const cardCam = camKeys([
  [T.cardsWorld, 0, 0, 0, P, 0, 0, 0],
  ...tickKeys,
  [T.pullAll + 0.12, -60, 120, 0, P / 1.15, -4, 4, 0],
  [T.pullAll + 0.6, CARD_X, 225, 0, P * 1.13, 0, 4, 0],
  [T.dayPush, CARD_X, 215, 0, P * 1.11, 1, 4, 0],
  [T.select - 0.08, CARD_X + 10, cardY(0) - 6, 0, P / 1.3, -3, 3, 0],
  [T.chart - 0.42, CARD_X + 16, cardY(0), 0, P / 1.33, -2, 3, 0],
  [T.chart - 0.02, CARD_X + 20, cardY(3), 0, P / 1.3, 2, 3, 0],
  [T.chart + 0.6, CARD_X + 24, cardY(3), 0, P / 1.31, 2.5, 3, 0],
  [T.fold - 0.08, 0, 0, 0, P, 0, 0, 0],
  [T.fold + 0.35, 0, 0, 0, P, 0, 0, 0],
  [T.spark, SPINE_X, 0, 0, P, 0, 0, 0],
  [DUR7, SPINE_X, 0, 0, P, 0, 0, 0],
]);

/* ------------------------------------------------------------------ */
/* Scene 1-3: prompt, burst of thoughts, the thread                    */
/* ------------------------------------------------------------------ */
const SendButton: React.FC<{ t: number; at: number; size?: number; active: number }> = ({ t, at, size = 68, active }) => {
  const press = t > at - 0.05 && t < at + 0.22 ? Math.sin(Math.PI * clamp((t - at + 0.05) / 0.27)) : 0;
  const flash = t > at ? Math.exp(-(t - at) * 6) : 0;
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.28,
        background: `linear-gradient(160deg, ${C.orangeHi}, ${C.orange})`,
        opacity: 0.45 + 0.55 * active,
        transform: `scale(${1 - 0.14 * press})`,
        boxShadow: `0 0 ${20 + 60 * flash}px rgba(244,168,135,${0.25 + 0.6 * flash}), inset 0 1px 0 rgba(255,255,255,0.35)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg width={size * 0.46} height={size * 0.46} viewBox="0 0 24 24">
        <path d="M12 19 V6 M6 11.5 L12 5.5 L18 11.5" stroke="#FFF8F2" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
    </div>
  );
};

const BigCursor: React.FC<{ t: number; x: number; y: number; at: number; opacity: number }> = ({ t, x, y, at, opacity }) => {
  if (opacity <= 0.01) return null;
  const press = t > at - 0.06 && t < at + 0.2 ? Math.sin(Math.PI * clamp((t - at + 0.06) / 0.26)) : 0;
  const rp = prog(t, at, at + 0.55, easeOutExpo);
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity }}>
      {t > at && t < at + 0.55 && (
        <div style={{ position: "absolute", left: -12 - rp * 46, top: -12 - rp * 46, width: 24 + rp * 92, height: 24 + rp * 92, borderRadius: "50%", border: `3px solid ${C.peach}`, opacity: (1 - rp) * 0.7 }} />
      )}
      <svg width={64} height={80} viewBox="0 0 22 28" style={{ position: "absolute", left: -4, top: -3, transform: `scale(${1 - 0.15 * press})`, transformOrigin: "4px 3px", overflow: "visible", filter: "drop-shadow(0 10px 16px rgba(0,0,0,0.55))" }}>
        <defs>
          <linearGradient id="cg" x1="0" y1="0" x2="0.6" y2="1">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#E9DED4" />
          </linearGradient>
        </defs>
        <path d="M2 1 L2 21 L7.5 16 L11 24.5 L14.5 23 L11 14.8 L18.5 14.8 Z" fill="url(#cg)" stroke="#1A1411" strokeWidth={1.3} strokeLinejoin="round" />
      </svg>
    </div>
  );
};

const PromptBox: React.FC<{ t: number }> = ({ t }) => {
  const s = typed(t);
  const idle = s.n === SEQ.length || s.n === 0;
  const blink = idle ? (Math.floor(t * 2.2) % 2 === 0 ? 1 : 0.15) : 1;
  const sweep = prog(t, CLICK + 0.02, CLICK + 0.5, easeOut);
  const hasText = s.n > 0 ? 1 : 0;
  const cur = caretWorld(t);
  // cursor travels in the box plane
  const cin = prog(t, T.cursorIn, CLICK - 0.12, easeOutExpo);
  const cx = lerp(BOX_W / 2 + 260, SEND[0] + BOX_W / 2 + 4, cin);
  const cy = lerp(BOX_H / 2 + 330, SEND[1] + BOX_H / 2 + 6, cin);
  const cOp = prog(t, T.cursorIn, T.cursorIn + 0.2) * (1 - prog(t, CLICK + 0.3, CLICK + 0.6));
  return (
    <div style={{ width: BOX_W, height: BOX_H, position: "relative", ...glass(0.55 + 0.45 * Math.exp(-Math.max(0, t - CLICK) * 3) * (t > CLICK ? 1 : 0), 40) }}>
      {PROMPT_LINES.map((L, li) => {
        const shown = li < s.li ? L : li === s.li ? L.slice(0, s.ci) : "";
        return (
          <div key={li} style={{ position: "absolute", left: PAD_X, top: LINE_TOP + li * LINE_H, height: LINE_H, lineHeight: `${LINE_H}px`, fontFamily: SANS_VAR, fontWeight: 440, fontSize: 54, letterSpacing: "-0.015em", color: C.cream, whiteSpace: "pre" }}>
            {shown}
          </div>
        );
      })}
      {t < CLICK + 0.05 && (
        <div style={{ position: "absolute", left: cur[0] + BOX_W / 2 + 3, top: cur[1] + BOX_H / 2 - 30, width: 4, height: 60, borderRadius: 2, background: C.orangeHi, opacity: blink, boxShadow: `0 0 14px ${C.orange}` }} />
      )}
      {/* toolbar */}
      <div style={{ position: "absolute", left: 44, bottom: 34, width: 60, height: 60, borderRadius: 30, border: "2px solid rgba(244,237,228,0.22)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width={26} height={26} viewBox="0 0 24 24">
          <path d="M12 4 V20 M4 12 H20" stroke="rgba(244,237,228,0.7)" strokeWidth={2.4} strokeLinecap="round" />
        </svg>
      </div>
      <div style={{ position: "absolute", right: 44, bottom: 34 }}>
        <SendButton t={t} at={CLICK} active={hasText} />
      </div>
      <div style={{ position: "absolute", right: 134, bottom: 34, height: 68, display: "flex", alignItems: "center", gap: 10, opacity: 0.78 }}>
        <svg width={30} height={30} viewBox="0 0 110 110">
          <path d={SPARK_D} fill={C.orange} />
        </svg>
        <span style={{ fontFamily: SANS_VAR, fontWeight: 500, fontSize: 30, letterSpacing: "-0.01em", color: C.creamDim }}>Claude</span>
      </div>
      {/* light sweep on send */}
      {sweep > 0 && sweep < 1 && (
        <div style={{ position: "absolute", inset: 0, borderRadius: 40, overflow: "hidden" }}>
          <div
            style={{
              position: "absolute",
              top: -100,
              bottom: -100,
              left: lerp(-360, BOX_W + 160, sweep),
              width: 240,
              transform: "rotate(18deg)",
              background: "linear-gradient(90deg, rgba(255,220,200,0), rgba(255,226,206,0.55), rgba(255,220,200,0))",
              filter: "blur(10px)",
            }}
          />
        </div>
      )}
      <BigCursor t={t} x={cx} y={cy} at={CLICK} opacity={cOp} />
    </div>
  );
};

const FragmentPill: React.FC<{ f: Frag; lit: number }> = ({ f, lit }) => (
  <div
    style={{
      padding: f.kind === "serif" ? "12px 42px 18px" : "22px 40px",
      whiteSpace: "nowrap",
      color: lit > 0 ? `rgba(255,${Math.round(lerp(237, 236, lit))},${Math.round(lerp(228, 222, lit))},1)` : C.cream,
      ...fragFont(f.kind),
      ...glass(lit, 999, 0.7),
    }}
  >
    {f.text}
  </div>
);

const ThoughtScene: React.FC<{ t: number; cam: Cam }> = ({ t, cam }) => {
  const head = threadHead(t);
  const noiseFade = prog(t, T.thread + 0.9, T.threadEnd, easeInOut);
  const allFade = prog(t, T.straighten - 0.25, T.straighten + 0.35, easeInOut);
  const boxDepth = project(cam, [0, 0, 0]).depth;
  const boxOn = boxDepth > 140;
  const hs = project(cam, THREAD[Math.min(NS, Math.round(head * NS))]);
  const follow = prog(t, T.thread + 0.15, T.thread + 0.75, easeInOut);
  const keyX = lerp(540, hs.x, follow);
  const keyY = lerp(1000, hs.y, follow);
  return (
    <World cam={cam}>
      <Pool p={[0, 60, -500]} w={1700} h={1200} a={0.16 * (1 - prog(t, CLICK, CLICK + 0.6))} />
      <Pool p={[0, 0, -4900]} w={2400} h={2600} a={0.12 * prog(t, CLICK + 2.5, T.thread + 0.5)} />
      {boxOn && (
        <Obj p={[0, 0, 0]} style={{ opacity: clamp((boxDepth - 140) / 260) }}>
          <PromptBox t={t} />
        </Obj>
      )}
      {t > T.burst &&
        FRAGS.map((f, k) => {
          const t0 = T.burst + k * 0.014;
          const e = easeOutExpo(clamp((t - t0) / 1.05));
          const start: V3 = [(rand(k * 9 + 1) - 0.5) * 500, (rand(k * 9 + 2) - 0.5) * 220, -320];
          const p: V3 = [lerp(start[0], f.p[0], e), lerp(start[1], f.p[1], e), lerp(start[2], f.p[2], e)];
          const pr = project(cam, p);
          if (pr.depth < 90) return null;
          const near = clamp((pr.depth - 90) / 380);
          const useful = f.useful !== undefined;
          const lit = useful ? prog(head, U_AT[f.useful as number] - 0.015, U_AT[f.useful as number] + 0.04, easeOut) : 0;
          const fadeOut = useful ? 0 : noiseFade;
          const blur = dof(cam, p, 5.5) + fadeOut * 7;
          const op = prog(t, t0, t0 + 0.2) * near * (1 - 0.82 * fadeOut) * (1 - allFade);
          const kd = Math.hypot(pr.x - keyX, (pr.y - keyY) * 0.8) / 430;
          const key = 1 / (1 + kd * kd);
          const bright = Math.max(0.3 + 0.7 * key, 0.3 + 0.42 * lit);
          if (op <= 0.01) return null;
          const tilt = (rand(k * 9 + 5) - 0.5) * 18;
          return (
            <Obj key={k} p={p} ry={(rand(k * 9 + 3) - 0.5) * 24} rz={tilt * (1 - 0.8 * lit)} s={lerpScale(0.35, 1, e)} style={{ opacity: op, filter: `brightness(${bright.toFixed(3)})${blur > 0.4 ? ` blur(${blur.toFixed(2)}px)` : ""}` }}>
              <FragmentPill f={f} lit={Math.max(lit * 0.6, key > 0.8 ? (key - 0.8) * 2.5 : 0)} />
            </Obj>
          );
        })}
    </World>
  );
};

/* overlay: the light thread, then its straightening into the plan's spine */
const SPINE_LEN = 1120;
const ThreadOverlay: React.FC<{ t: number; cam: Cam }> = ({ t, cam }) => {
  const head = threadHead(t);
  if (head <= 0 || t > T.cardsWorld) return null;
  const q = prog(t, T.straighten, T.cardsWorld, easeInOut);
  const nHead = Math.max(2, Math.round(lerp(head * NS, NS, q)));
  const pts: string[] = [];
  for (let i = 0; i <= nHead; i++) {
    const a = project(cam, THREAD[i]);
    const x = lerp(a.x, 120, q);
    const y = lerp(a.y, spineY(i), q);
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  const hp = pts[pts.length - 1].split(",").map(Number);
  const pulse = 0.8 + 0.2 * Math.sin(t * 9);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="tg1" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={16} />
          </filter>
          <filter id="tg2" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={5} />
          </filter>
        </defs>
        <polyline points={pts.join(" ")} fill="none" stroke={C.orange} strokeWidth={26} strokeOpacity={0.3} strokeLinecap="round" strokeLinejoin="round" filter="url(#tg1)" />
        <polyline points={pts.join(" ")} fill="none" stroke={C.orangeHi} strokeWidth={9} strokeOpacity={0.7} strokeLinecap="round" strokeLinejoin="round" filter="url(#tg2)" />
        <polyline points={pts.join(" ")} fill="none" stroke="#FFE8DA" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
        {q < 1 && head < 1 && <circle cx={hp[0]} cy={hp[1]} r={13 * pulse} fill="#FFF1E8" filter="url(#tg2)" />}
      </svg>
      {/* the useful thoughts condense into dots that ride to their day */}
      {USEFUL.map((_, k) => {
        const a = project(cam, THREAD[U_IDX[k]]);
        const op = prog(t, T.straighten - 0.2, T.straighten + 0.1);
        const x = lerp(a.x, 120, q);
        const y = lerp(a.y, spineY(U_IDX[k]), q);
        const r = 8.5;
        return op > 0 ? <div key={k} style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", background: "#FFE3D2", opacity: op, boxShadow: `0 0 18px 6px rgba(217,119,87,0.75)` }} /> : null;
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Scene 4-6: the plan, the live edit, the fold into the logo          */
/* ------------------------------------------------------------------ */
const Check: React.FC<{ p: number; size: number }> = ({ p, size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ position: "absolute", left: 0, top: 0 }}>
    <path d="M6.5 12.5 L10.5 16.3 L17.8 8.3" stroke="#1B120E" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray={20} strokeDashoffset={20 * (1 - p)} />
  </svg>
);

const MiniChart: React.FC<{ t: number }> = ({ t }) => {
  const hs = [40, 66, 54, 104];
  const op = prog(t, T.chart - 0.15, T.chart + 0.1);
  if (op <= 0) return null;
  return (
    <div style={{ position: "absolute", right: 46, bottom: 30, width: 236, height: 120, opacity: op }}>
      {hs.map((h, i) => {
        const g = easeOutBack(clamp((t - T.chart - i * 0.07) / 0.42));
        return (
          <div key={i} style={{ position: "absolute", left: 14 + i * 56, bottom: 4, width: 36, height: Math.max(0, h * g), borderRadius: "8px 8px 3px 3px", background: i === 3 ? `linear-gradient(180deg, ${C.orangeHi}, ${C.orange})` : "rgba(244,237,228,0.26)", boxShadow: i === 3 ? `0 0 18px rgba(217,119,87,0.5)` : undefined }} />
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 2, background: "rgba(244,237,228,0.3)" }} />
    </div>
  );
};

// which card holds the light, and when (card, from, to)
const ACTIVE: [number, number, number][] = [
  ...DAYS.map((_, k) => [k, k === 0 ? T.peel - 0.3 : T.tick[k] - 0.55, k === 4 ? T.pullAll + 0.2 : T.tick[k + 1] - 0.55] as [number, number, number]),
  [0, T.followSend + 0.3, T.chart - 0.5],
  [3, T.chart - 0.5, T.fold + 0.4],
];
const activeW = (k: number, t: number) =>
  ACTIVE.reduce((m, [c, a, z]) => (c === k ? Math.max(m, prog(t, a - 0.12, a + 0.18, easeInOut) * (1 - prog(t, z - 0.12, z + 0.18, easeInOut))) : m), 0);
const DIM = 0.42;

const DayCard: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  const w = activeW(k, t);
  const checked = prog(t, T.tick[k], T.tick[k] + 0.25, easeOut);
  // Day 1 live edit
  let text: string = DAYS[k];
  let caret = false;
  let sel = 0;
  if (k === 0 && t >= T.select) {
    sel = prog(t, T.select, T.select + 0.26, easeInOut);
    if (t >= T.select + 0.32) {
      const n = Math.floor(clamp((t - T.retype) / 0.78) * DAY1_NEW.length);
      text = DAY1_NEW.slice(0, n);
      caret = t < T.retype + 1.1;
      sel = 0;
    }
  }
  const rewritten = k === 0 ? Math.max(t >= T.retype + 0.78 ? prog(t, T.retype + 0.78, T.retype + 1.2, easeOut) : 0, t > T.followSend + 0.45 ? Math.exp(-(t - T.followSend - 0.45) * 3) * 0.9 : 0) : 0;
  return (
    <div style={{ width: CARD_W, height: CARD_H, position: "relative", ...glass(Math.max(0.08 + 0.82 * w, rewritten), 30) }}>
      <div style={{ position: "absolute", left: 46, top: 30, fontFamily: MONO, fontWeight: 500, fontSize: 24, letterSpacing: "0.16em", color: C.orangeHi, opacity: 0.6 + 0.4 * checked }}>DAY {k + 1}</div>
      <div style={{ position: "absolute", left: 46, top: 70, height: 64, lineHeight: "64px", fontFamily: SERIF_TEXT, fontWeight: 420, fontSize: 48, letterSpacing: "-0.01em", color: checked > 0 ? C.cream : C.creamDim, whiteSpace: "pre" }}>
        {sel > 0 && <div style={{ position: "absolute", left: -6, top: 6, height: 54, width: 452 * sel, borderRadius: 8, background: "rgba(217,119,87,0.42)" }} />}
        <span style={{ position: "relative" }}>{text}</span>
        {caret && <span style={{ display: "inline-block", width: 4, height: 50, marginLeft: 4, verticalAlign: "-8px", background: C.orangeHi, boxShadow: `0 0 12px ${C.orange}` }} />}
      </div>
      {k === 3 && <MiniChart t={t} />}
    </div>
  );
};

const FollowBox: React.FC<{ t: number }> = ({ t }) => {
  const n = Math.floor(clamp((t - T.followType) / 0.75) * FOLLOW.length);
  const caretX = FOLLOW_X[n];
  const blink = n === FOLLOW.length ? (Math.floor(t * 2.4) % 2 === 0 ? 1 : 0.2) : 1;
  return (
    <div style={{ width: CARD_W, height: 120, position: "relative", ...glass(0.5, 60) }}>
      <div style={{ position: "absolute", left: 52, top: 0, height: 120, lineHeight: "120px", fontFamily: SANS_VAR, fontWeight: 440, fontSize: 46, letterSpacing: "-0.015em", color: C.cream, whiteSpace: "pre" }}>{FOLLOW.slice(0, n)}</div>
      {t < T.followSend && <div style={{ position: "absolute", left: 52 + caretX + 3, top: 36, width: 4, height: 48, borderRadius: 2, background: C.orangeHi, opacity: blink }} />}
      <div style={{ position: "absolute", right: 26, top: 26 }}>
        <SendButton t={t} at={T.followSend} size={68} active={n > 0 ? 1 : 0} />
      </div>
    </div>
  );
};

const PlanScene: React.FC<{ t: number; cam: Cam }> = ({ t, cam }) => {
  const contract = prog(t, T.fold + 0.5, T.spark - 0.02, easeInExpo);
  const spineLen = SPINE_LEN * (1 - contract);
  const pulseY = lerp(560, cardY(0), prog(t, T.followSend + 0.04, T.followSend + 0.5, easeInOut));
  const pulseOp = t > T.followSend && t < T.followSend + 0.62 ? Math.sin(Math.PI * prog(t, T.followSend, T.followSend + 0.62)) : 0;
  const followIn = prog(t, T.pullAll + 0.15, T.pullAll + 0.6, easeOutExpo);
  const followOut = prog(t, T.followSend + 0.1, T.followSend + 0.45, easeInExpo);
  const endDot = prog(t, T.fold + 0.7, T.spark, easeInOut);
  const ws = DAYS.map((_, k) => activeW(k, t));
  const wSum = ws.reduce((a, c) => a + c, 0);
  const keyY = wSum > 0.001 ? ws.reduce((a, c, k) => a + c * cardY(k), 0) / wSum : FOLLOW_Y;
  const keyA = Math.max(Math.min(1, wSum), followIn * (1 - followOut));
  return (
    <World cam={cam}>
      <Pool p={[0, 0, -600]} w={2000} h={2400} a={0.06 * (1 - contract)} />
      <Pool p={[CARD_X - 60, wSum > 0.001 ? keyY : FOLLOW_Y, -60]} w={1500} h={640} a={0.2 * keyA * (1 - contract)} />
      {/* spine */}
      <Obj p={[SPINE_X, 0, 0]} style={{ width: 4 + 6 * endDot, height: Math.max(spineLen, 4 + 6 * endDot), borderRadius: 6, background: `linear-gradient(180deg, rgba(244,168,135,0.0), ${C.orangeHi} 8%, ${C.orangeHi} 92%, rgba(244,168,135,0))`, boxShadow: `0 0 ${18 + 30 * endDot}px rgba(217,119,87,${0.7 + 0.3 * endDot})` }} />
      {pulseOp > 0 && <Obj p={[SPINE_X, pulseY, 2]} style={{ width: 34, height: 90, borderRadius: 20, background: "#FFE8DA", opacity: pulseOp, filter: "blur(6px)", boxShadow: `0 0 40px 14px rgba(217,119,87,0.8)` }} />}
      {DAYS.map((_, k) => {
        const tp = T.peel + k * 0.11;
        const peel = easeOutBack(clamp((t - tp) / 0.5));
        const fk = T.fold + (4 - k) * 0.065;
        const fold = easeInExpo(clamp((t - fk) / 0.3));
        const ry = 84 * (1 - peel) + 90 * fold;
        const op = clamp((t - tp) / 0.12) * (1 - prog(t, fk + 0.22, fk + 0.32));
        const chk = prog(t, T.tick[k], T.tick[k] + 0.22, easeOutBack);
        const flash = t > T.tick[k] ? prog(t, T.tick[k], T.tick[k] + 0.6, easeOut) : 0;
        const nodeOp = 1 - prog(t, fk + 0.05, fk + 0.3);
        return (
          <React.Fragment key={k}>
            {op > 0 && (
              <Obj p={[CARD_X, cardY(k), 0]} style={{ opacity: op, filter: `brightness(${lerp(DIM, 1, Math.max(ws[k], fold)).toFixed(3)})` }}>
                <div style={{ transform: `rotateY(${ry}deg)`, transformOrigin: "0px 50%" }}>
                  <DayCard t={t} k={k} />
                </div>
              </Obj>
            )}
            {nodeOp > 0 && (
              <Obj p={[SPINE_X, cardY(k), 1]} style={{ width: 46, height: 46, opacity: nodeOp, filter: `brightness(${lerp(0.55, 1, Math.max(ws[k], 1 - chk)).toFixed(3)})` }}>
                <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "2px solid rgba(244,168,135,0.55)", background: C.bg }} />
                <div style={{ position: "absolute", left: 16, top: 16, width: 14, height: 14, borderRadius: "50%", background: "#FFE3D2", boxShadow: "0 0 14px 4px rgba(217,119,87,0.7)", opacity: 1 - chk }} />
                <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: `linear-gradient(160deg, ${C.peach}, ${C.orangeHi})`, transform: `scale(${chk})`, boxShadow: `0 0 22px rgba(217,119,87,0.8)` }}>
                  <Check p={prog(t, T.tick[k] + 0.06, T.tick[k] + 0.3, easeOut)} size={46} />
                </div>
                {flash > 0 && flash < 1 && <div style={{ position: "absolute", left: 23 - 23 - 60 * flash, top: 23 - 23 - 60 * flash, width: 46 + 120 * flash, height: 46 + 120 * flash, borderRadius: "50%", border: `2px solid ${C.peach}`, opacity: 1 - flash }} />}
              </Obj>
            )}
          </React.Fragment>
        );
      })}
      {followIn > 0 && followOut < 1 && (
        <Obj p={[CARD_X, FOLLOW_Y + 240 * (1 - followIn) + 140 * followOut, 0]} rx={-14 * (1 - followIn)} style={{ opacity: followIn * (1 - followOut) }}>
          <FollowBox t={t} />
        </Obj>
      )}
    </World>
  );
};

/* ------------------------------------------------------------------ */
/* Finale: the spine's last point opens into the Claude logo           */
/* ------------------------------------------------------------------ */
const WORD_SCALE = 700 / 512;
const WORD_LEFT = 540 - 350;
const LOGO_CY = 960;
const BIG = 380; // spark size on screen when it first opens

const Ribbon: React.FC<{ t: number }> = ({ t }) => {
  const op = prog(t, T.spark - 0.1, T.spark + 1.1, easeInOut) * (1 - prog(t, DUR7 - 0.45, DUR7 - 0.05));
  if (op <= 0) return null;
  const N = 11;
  const M = 70;
  const ph = (t - T.spark) * 0.16;
  const paths: { d: string; o: number }[] = [];
  for (let j = 0; j < N; j++) {
    const v = j / (N - 1) - 0.5;
    let d = "";
    let shade = 0;
    for (let i = 0; i <= M; i++) {
      const u = i / M;
      // centre curve: a slow S from lower left to upper right, under the logo
      const cx = lerp(-180, 1260, u);
      const cy = 1290 + 70 * Math.sin(Math.PI * 2 * u + ph * 2) - 40 * Math.sin(Math.PI * u * 3 + ph);
      const tw = Math.cos(2 * Math.PI * (u * 0.6 + ph));
      const w = 120 * Math.sin(Math.PI * u) * tw;
      // normal of the centre curve (approximate)
      const nx = 0.12, ny = 0.99;
      const x = cx + nx * w * v * 2;
      const y = cy + ny * w * v * 2;
      d += `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)} `;
      shade += Math.abs(tw);
    }
    paths.push({ d, o: (0.25 + 0.75 * (1 - Math.abs(v) * 1.6)) * (shade / (M + 1)) });
  }
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <svg width={1080} height={1920}>
        <defs>
          <linearGradient id="rb" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={C.orange} stopOpacity={0} />
            <stop offset="0.35" stopColor={C.orange} stopOpacity={0.9} />
            <stop offset="0.6" stopColor={C.peach} stopOpacity={1} />
            <stop offset="1" stopColor={C.orange} stopOpacity={0} />
          </linearGradient>
          <filter id="rbg" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={22} />
          </filter>
        </defs>
        <g filter="url(#rbg)" opacity={0.4}>
          {paths.map((p, i) => (
            <path key={i} d={p.d} fill="none" stroke="url(#rb)" strokeWidth={16} strokeOpacity={p.o} />
          ))}
        </g>
        {paths.map((p, i) => (
          <path key={i} d={p.d} fill="none" stroke="url(#rb)" strokeWidth={2.4} strokeOpacity={p.o * 0.6} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

const Logo: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.spark - 0.05) return null;
  const open = prog(t, T.spark, T.spark + 0.5, easeOutExpo);
  const grow = easeOutBack(clamp((t - T.spark) / 0.55));
  const move = prog(t, T.word - 0.05, T.word + 0.55, easeInOut);
  const finalSize = 110 * WORD_SCALE;
  const size = lerpScale(BIG * lerpScale(0.12, 1, Math.max(grow, 0.001)), finalSize, move);
  const cx = lerp(540, WORD_LEFT + 55 * WORD_SCALE, move);
  const rot = lerp(-50, 0, easeOutBack(clamp((t - T.spark) / 0.7))) + 4 * Math.sin((t - T.spark) * 1.3) * (1 - move);
  const word = prog(t, T.word + 0.36, T.word + 0.9, easeOut);
  const glow = Math.exp(-Math.max(0, t - T.spark) * 2.5);
  return (
    <AbsoluteFill>
      {/* the spark: a clockwise sweep opens it out of the last point of light */}
      <div
        style={{
          position: "absolute",
          left: cx - size / 2,
          top: LOGO_CY - size / 2,
          width: size,
          height: size,
          transform: `rotate(${rot}deg)`,
          WebkitMaskImage: open < 1 ? `radial-gradient(circle, #000 ${open * 62}%, transparent ${open * 62 + 18}%)` : undefined,
          maskImage: open < 1 ? `radial-gradient(circle, #000 ${open * 62}%, transparent ${open * 62 + 18}%)` : undefined,
          filter: `blur(${(1 - open) * 6}px) drop-shadow(0 0 ${18 + 50 * glow}px rgba(217,119,87,${0.35 + 0.5 * glow}))`,
        }}
      >
        <svg width={size} height={size} viewBox="0 0 110 110">
          <path d={SPARK_D} fill={C.orange} />
        </svg>
      </div>
      {/* the word: wipes in from the spark's side */}
      {word > 0 && (
        <div style={{ position: "absolute", left: WORD_LEFT, top: LOGO_CY - 55 * WORD_SCALE, width: 512 * WORD_SCALE, height: 110 * WORD_SCALE, clipPath: `inset(0 ${(1 - word) * 75}% 0 0)`, filter: word < 1 ? `blur(${(1 - word) * 10}px)` : undefined, transform: `translateX(${-26 * (1 - word)}px)` }}>
          <svg width={512 * WORD_SCALE} height={110 * WORD_SCALE} viewBox="0 0 512 110">
            <path d={WORD_D} fill={C.cream} />
          </svg>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Assembly                                                            */
/* ------------------------------------------------------------------ */
const Grain: React.FC<{ t: number }> = ({ t }) => {
  const f = Math.floor(t * 24);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 48%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.55) 100%)" }} />
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile("fx/grain.png")})`, backgroundPosition: `${Math.floor(rand(f) * 512)}px ${Math.floor(rand(f + 77) * 512)}px`, backgroundSize: "512px 512px", opacity: 0.07, mixBlendMode: "screen" }} />
    </AbsoluteFill>
  );
};

const camAt = (t: number): Cam => (t < CLICK + 0.04 ? promptCam(t) : t < T.cardsWorld ? cloudCam(t) : cardCam(t));

export const V7Scene: React.FC = () => {
  const t = useCurrentFrame() / FPS7;
  const cam = camAt(t);
  const fadeIn = prog(t, 0, 0.15);
  const fadeOut = prog(t, DUR7 - 0.4, DUR7 - 0.02, easeInOut);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill style={{ opacity: fadeIn * (1 - fadeOut) }}>
        <ThreadOverlay t={t} cam={cam} />
        {t < T.cardsWorld && <ThoughtScene t={t} cam={cam} />}
        {t >= T.cardsWorld && t < T.spark + 0.2 && <PlanScene t={t} cam={cam} />}
        <Ribbon t={t} />
        <Logo t={t} />
      </AbsoluteFill>
      <Grain t={t} />
    </AbsoluteFill>
  );
};

// motion-blur windows [from, to, samples]: only on fast moves
const BLUR: number[][] = [
  [0.4, T.mediumEnd, 6],
  [CLICK + 0.04, CLICK + 0.9, 14],
  [CLICK + 0.9, T.thread, 6],
  [T.straighten, T.cardsWorld + 0.55, 10],
  ...T.tick.map((tk) => [tk - 0.52, tk - 0.04, 10]),
  [T.pullAll, T.pullAll + 0.65, 10],
  [T.dayPush, T.select, 10],
  [T.chart - 0.45, T.chart, 16],
  [T.fold - 0.1, T.spark, 8],
  [T.word - 0.05, T.word + 0.6, 6],
];

export const V7: React.FC<{ audio?: boolean }> = ({ audio = true }) => {
  const t = useCurrentFrame() / FPS7;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {audio && <Audio src={staticFile("audio/mix-v7.wav")} />}
      <FilmBlur samples={blurSamples(t, BLUR)}>
        <V7Scene />
      </FilmBlur>
    </AbsoluteFill>
  );
};

// keep the beat helpers referenced for timing edits
export const V7_BEAT = { BEAT, b };
