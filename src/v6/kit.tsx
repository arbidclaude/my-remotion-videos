/* ================================================================== */
/* V6 kit: stone stage, self-drawing blueprint strokes, pointer labels, */
/* blur-slide captions, the time-travel year counter and the dark-      */
/* tunnel scene camera. Shot-card sources (video-shotcraft):            */
/*  - wall-reveal-moves · wireframe-draw-on: grouped draw-on, 30f,      */
/*    bezier(0.4,0,0.3,1), pathLength=1 + dashoffset, +3f sub-stagger   */
/*  - odometer-digit-roll: 0.85 rows/f spin, 16f out-cubic decel to     */
/*    +0.5 row overshoot, 6f back; 2 speed-gated ghosts; lock pulse 8f  */
/*  - title-demote-to-label: one 20f inOut-cubic tween                  */
/*  - blur-slide: y/blur/opacity on ONE outCubic p, 20f per word, 3.5f  */
/*  - shot-transitions B (dark tunnel): push out 10-12f, dark field     */
/*    with moving motes, next scene from scale 0.6 + blur 12, 10-14f    */
/* ================================================================== */
import React from "react";
import { AbsoluteFill, Easing, Img, staticFile } from "remotion";
import { MONO, SANS, SERIF } from "../premium/fonts";
import { BEAT, C, Cap, DEMOTE_AT, FPS, MOVES, PROMOTE_AT, TAGS, YEAR0, YearState, beatF } from "./theme";

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const E = {
  draw: Easing.bezier(0.4, 0, 0.3, 1),
  outCubic: Easing.out(Easing.cubic),
  inCubic: Easing.in(Easing.cubic),
  inOutCubic: Easing.inOut(Easing.cubic),
  outBack: Easing.out(Easing.back(1.7)),
  outQuad: Easing.out(Easing.quad),
  inQuad: Easing.in(Easing.quad),
  push: Easing.bezier(0.45, 0, 0.2, 1),
  arrive: Easing.bezier(0.3, 0, 0.2, 1),
  lin: (x: number) => x,
};
/** progress of t through [a, b] (seconds), eased */
export const seg = (t: number, a: number, b: number, e: (x: number) => number = E.lin) => e(clamp01((t - a) / (b - a)));
/** beats -> seconds */
export const B = (n: number) => n * BEAT;
/** frames -> seconds */
export const F = (n: number) => n / FPS;
/** deterministic hash in [0, 1) */
export const hash = (i: number) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
/** draw-on progress: a group starts at beat `at` and takes `dur` frames (card: 30f) */
export const drawP = (t: number, at: number, dur = 30) => seg(t, B(at), B(at) + F(dur), E.draw);

/* ---------------- geometry helpers (SVG path strings) ---------------- */
export const circleD = (cx: number, cy: number, r: number) =>
  `M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0`;
export const rectD = (x: number, y: number, w: number, h: number, r = 0) =>
  r > 0
    ? `M ${x + r} ${y} H ${x + w - r} Q ${x + w} ${y} ${x + w} ${y + r} V ${y + h - r} Q ${x + w} ${y + h} ${x + w - r} ${y + h} H ${x + r} Q ${x} ${y + h} ${x} ${y + h - r} V ${y + r} Q ${x} ${y} ${x + r} ${y} Z`
    : `M ${x} ${y} H ${x + w} V ${y + h} H ${x} Z`;
export const polyD = (pts: [number, number][], closed = false) =>
  pts.map(([x, y], i) => `${i ? "L" : "M"} ${x.toFixed(1)} ${y.toFixed(1)}`).join(" ") + (closed ? " Z" : "");
/** gear outline: n trapezoid teeth around radius r, tooth height h */
export const gearD = (cx: number, cy: number, r: number, n: number, h = 9) => {
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const s = (Math.PI * 2) / n;
    const at = (ang: number, rr: number): [number, number] => [cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr];
    pts.push(at(a - s * 0.5, r), at(a - s * 0.22, r), at(a - s * 0.13, r + h), at(a + s * 0.13, r + h), at(a + s * 0.22, r));
  }
  return polyD(pts, true);
};
/** Archimedean spiral from r0 to r1 over `turns` */
export const spiralD = (cx: number, cy: number, r0: number, r1: number, turns: number, a0 = -Math.PI / 2) => {
  const n = Math.round(turns * 72);
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    const a = a0 + k * turns * Math.PI * 2;
    const r = r0 + (r1 - r0) * k;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return polyD(pts);
};
/** horizontal wave line */
export const waveD = (x0: number, x1: number, y: number, amp: number, len: number, phase = 0) => {
  const pts: [number, number][] = [];
  for (let x = x0; x <= x1 + 0.1; x += 6) pts.push([x, y + Math.sin(((x - x0) / len) * Math.PI * 2 + phase) * amp]);
  return polyD(pts);
};

/* ---------------- a self-drawing stroke ---------------- */
export const P: React.FC<{
  d: string;
  p: number;
  w?: number;
  c?: string;
  o?: number;
  fill?: string;
  fo?: number;
}> = ({ d, p, w = 2.5, c = C.gold, o = 1, fill, fo = 0 }) => {
  if (p <= 0.001) return null;
  return (
    <>
      {fill && fo > 0 && <path d={d} fill={fill} opacity={fo * p} stroke="none" />}
      <path
        d={d}
        fill="none"
        stroke={c}
        strokeWidth={w}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - p}
        opacity={o}
      />
    </>
  );
};

/** full-frame SVG layer with the blueprint's soft gold glow */
export const Sheet: React.FC<{ children: React.ReactNode; glow?: number; style?: React.CSSProperties }> = ({
  children,
  glow = 1,
  style,
}) => (
  <svg
    width={1080}
    height={1920}
    viewBox="0 0 1080 1920"
    style={{
      position: "absolute",
      inset: 0,
      overflow: "visible",
      filter: glow > 0 ? `drop-shadow(0 0 ${4 * glow}px rgba(214,170,90,0.5))` : undefined,
      ...style,
    }}
  >
    {children}
  </svg>
);

/* ---------------- stage: dithered stone + blueprint grid + grain ---------------- */
export const Stone: React.FC<{ t: number; gridScale?: number }> = ({ t, gridScale = 1 }) => {
  // grain refreshes every 3rd frame (10 fps): still alive, but far cheaper to encode than per-frame noise
  const f = Math.floor((t * FPS) / 3);
  return (
    <AbsoluteFill style={{ background: C.stone }}>
      <Img src={staticFile("fx/v6-stone.png")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }} />
      <AbsoluteFill
        style={{
          transform: `scale(${gridScale})`,
          transformOrigin: "540px 800px",
          WebkitMaskImage: "radial-gradient(ellipse 62% 48% at 50% 44%, #000 30%, transparent 100%)",
          maskImage: "radial-gradient(ellipse 62% 48% at 50% 44%, #000 30%, transparent 100%)",
        }}
      >
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 19 }).map((_, i) => (
            <line
              key={`v${i}`}
              x1={i * 60}
              y1={0}
              x2={i * 60}
              y2={1920}
              stroke={C.copper}
              strokeWidth={i % 4 === 1 ? 1.2 : 0.8}
              opacity={i % 4 === 1 ? 0.2 : 0.09}
            />
          ))}
          {Array.from({ length: 33 }).map((_, i) => (
            <line
              key={`h${i}`}
              x1={0}
              y1={i * 60 + 20}
              x2={1080}
              y2={i * 60 + 20}
              stroke={C.copper}
              strokeWidth={i % 4 === 1 ? 1.2 : 0.8}
              opacity={i % 4 === 1 ? 0.2 : 0.09}
            />
          ))}
        </svg>
      </AbsoluteFill>
      {/* moving film grain (screen) so glows never sit on a frozen gradient */}
      <AbsoluteFill
        style={{
          backgroundImage: `url(${staticFile("fx/grain.png")})`,
          backgroundSize: "512px 512px",
          backgroundPosition: `${Math.floor(hash(f) * 512)}px ${Math.floor(hash(f + 77) * 512)}px`,
          opacity: 0.035,
          mixBlendMode: "screen",
        }}
      />
    </AbsoluteFill>
  );
};

/* ---------------- pointer label (mono, leader line + dot) ---------------- */
export const Label: React.FC<{
  t: number;
  at: number; // beats
  out?: number; // beats
  tx: number;
  ty: number;
  x: number;
  y: number;
  lines: string[];
  align?: "left" | "right";
  size?: number;
  color?: string;
}> = ({ t, at, out = 999, tx, ty, x, y, lines, align = "left", size = 32, color = C.pale }) => {
  const a = B(at);
  const dot = seg(t, a, a + F(6), E.outCubic);
  const line = seg(t, a + F(2), a + F(14), E.draw);
  const txt = seg(t, a + F(10), a + F(22), E.outCubic);
  const gone = seg(t, B(out), B(out) + F(8), E.inCubic);
  if (dot <= 0 || gone >= 1) return null;
  const ex = align === "left" ? x - 14 : x + 14;
  const d = `M ${tx} ${ty} L ${ex} ${y} L ${x} ${y}`;
  const lh = size * 1.35;
  return (
    <AbsoluteFill style={{ opacity: 1 - gone }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <circle cx={tx} cy={ty} r={5.5 * dot} fill={C.cream} />
        <circle cx={tx} cy={ty} r={11 * dot} fill="none" stroke={C.gold} strokeWidth={1.5} opacity={0.7} />
        <path
          d={d}
          fill="none"
          stroke={C.gold}
          strokeWidth={2}
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - line}
          opacity={line > 0 ? 0.95 : 0}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left: align === "left" ? x + 12 : undefined,
          right: align === "right" ? 1080 - x + 12 : undefined,
          top: y - lh * 0.5 - (lines.length - 1) * lh * 0.5,
          fontFamily: MONO,
          fontWeight: 500,
          fontSize: size,
          lineHeight: `${lh}px`,
          letterSpacing: "0.12em",
          color,
          textAlign: align,
          whiteSpace: "nowrap",
          clipPath:
            align === "left" ? `inset(-10px ${(1 - txt) * 100}% -10px -10px)` : `inset(-10px -10px -10px ${(1 - txt) * 100}%)`,
          textShadow: "0 0 14px rgba(0,0,0,0.6)",
        }}
      >
        {lines.map((l, i) => (
          <div key={i}>{l}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- blur-slide captions ---------------- */
const WIN_F = 18;
export const Caption: React.FC<{ t: number; cap: Cap; top?: number; size?: number; color?: string }> = ({
  t,
  cap,
  top = 1232,
  size = 66,
  color = C.cream,
}) => {
  const gone = seg(t, B(cap.out), B(cap.out) + F(8), E.inCubic);
  if (t < B(cap.at) - 0.01 || gone >= 1) return null;
  let k = 0;
  const nWords = cap.lines.join(" ").split(" ").length;
  const GAP_F = nWords > 8 ? 2.2 : 3; // blur-slide: tighter stagger above 8 words
  const startOf = (idx: number) => {
    if (!cap.phrases) return B(cap.at) + F(idx * GAP_F);
    let ph = cap.phrases[0];
    for (const p of cap.phrases) if (idx >= p.from) ph = p;
    return B(ph.at) + F((idx - ph.from) * GAP_F);
  };
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top,
        width: 1080,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        fontFamily: SANS,
        fontWeight: 700,
        fontSize: size,
        letterSpacing: "-0.025em",
        lineHeight: 1.14,
        color,
      }}
    >
      {cap.lines.map((line, li) => (
        <div key={li} style={{ display: "flex", gap: "0.28em", whiteSpace: "nowrap" }}>
          {line.split(" ").map((w, wi) => {
            const idx = k++;
            const s = startOf(idx);
            const p = seg(t, s, s + F(WIN_F), E.outCubic);
            const accent = w.startsWith("*");
            const word = w.replace(/\*/g, "");
            const op = p * (1 - gone);
            return (
              <span
                key={wi}
                style={{
                  display: "inline-block",
                  opacity: op,
                  transform: `translateY(${lerp(size * 1.18, 0, p) - gone * 18}px)`,
                  filter: `blur(${(1 - p) * size * 0.29 + gone * 8}px)`,
                  ...(accent
                    ? {
                        fontFamily: SERIF,
                        fontStyle: "italic",
                        fontWeight: 400,
                        fontSize: "1.2em",
                        letterSpacing: "-0.005em",
                        color: C.goldHi,
                        textShadow: "0 0 22px rgba(209,164,80,0.35)",
                        lineHeight: 0.95,
                      }
                    : null),
                }}
              >
                {word}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/* ---------------- the time-travel year counter (odometer) ---------------- */
const SPIN = 0.85; // rows per frame
const ROW = 250;
const DW = 152;
const FS = 228;
const HUD_S = 0.36;
const BIG_Y = 800;
const HUD_Y = 236;
const digitsOf = (y: number) => [Math.floor(y / 1000) % 10, Math.floor(y / 100) % 10, Math.floor(y / 10) % 10, y % 10];
const mod10 = (v: number) => ((v % 10) + 10) % 10;

type ReelState = { pos: number; speed: number; dim: number };
type CounterState = { reels: ReelState[]; era: string; eraFlip: number; prevEra: string; circa: number; pulse: number };

/** pure function of the (fractional) frame: walks the move list */
const counterAt = (f: number): CounterState => {
  let state: YearState = YEAR0;
  let pos = digitsOf(state.y).map((d) => d as number);
  let prevEra: string = state.era;
  let era: string = state.era;
  let eraFlip = 1;
  let circa = state.circa ? 1 : 0;
  let pulse = 0;
  let speeds = [0, 0, 0, 0];
  let dimTargets = state.y;
  let lockedAt = -999;
  for (const m of MOVES) {
    const startF = beatF(m.start);
    if (f < startF) break;
    const fromDigits = pos.slice();
    const to = m.to;
    const tDig = digitsOf(to.y);
    if (m.kind === "spin") {
      const lockF = [0, 1, 2, 3].map((i) => beatF(m.firstLock + 0.5 * i));
      const at = (ff: number, i: number) => {
        const d0 = fromDigits[i];
        const ds = lockF[i] - 22;
        if (ff <= startF) return d0;
        if (ff < ds) return d0 + m.dir * SPIN * (ff - startF);
        const p0 = d0 + m.dir * SPIN * (ds - startF);
        const T =
          m.dir > 0 ? Math.ceil((p0 + 6 - tDig[i]) / 10) * 10 + tDig[i] : Math.floor((p0 - 6 - tDig[i]) / 10) * 10 + tDig[i];
        if (ff < ds + 16) return lerp(p0, T + 0.5 * m.dir, E.outCubic(clamp01((ff - ds) / 16)));
        if (ff < ds + 22) return lerp(T + 0.5 * m.dir, T, E.outCubic(clamp01((ff - ds - 16) / 6)));
        return T;
      };
      pos = [0, 1, 2, 3].map((i) => at(f, i));
      speeds = [0, 1, 2, 3].map((i) => Math.abs(at(f, i) - at(f - 1, i)));
      const flipF = startF + 5;
      if (f >= flipF) {
        prevEra = era;
        if (prevEra !== to.era) {
          eraFlip = clamp01((f - flipF) / 10);
        } else eraFlip = 1;
        era = to.era;
      }
      circa = to.circa ? clamp01((f - flipF) / 8) : 1 - clamp01((f - flipF) / 8);
      if (!to.circa && f >= flipF + 8) circa = 0;
      if (to.circa && f >= flipF + 8) circa = 1;
      lockedAt = lockF[3];
      dimTargets = f >= lockF[0] ? to.y : -1;
      pulse = clamp01(1 - Math.abs(f - lockF[3] - 4) / 4) * (f >= lockF[3] ? 1 : 0);
    } else {
      const endF = beatF(m.end);
      const y0 = state.y;
      const yr = lerp(y0, to.y, E.inOutCubic(clamp01((f - startF) / (endF - startF))));
      const yr1 = lerp(y0, to.y, E.inOutCubic(clamp01((f - 1 - startF) / (endF - startF))));
      const reelOf = (yy: number, i: number) => {
        const p = Math.pow(10, 3 - i);
        const whole = Math.floor(yy / p);
        const rem = yy - whole * p;
        return whole + clamp01(rem - (p - 1));
      };
      pos = [0, 1, 2, 3].map((i) => reelOf(yr, i));
      speeds = [0, 1, 2, 3].map((i) => Math.abs(reelOf(yr, i) - reelOf(yr1, i)));
      if (f >= endF - 6) circa = to.circa ? 1 : clamp01(1 - (f - endF + 6) / 6);
      lockedAt = endF;
      dimTargets = f >= endF ? to.y : -1;
      pulse = clamp01(1 - Math.abs(f - endF - 4) / 4) * (f >= endF ? 1 : 0);
    }
    state = to;
  }
  const dims = [0, 1, 2, 3].map((i) => {
    if (dimTargets < 0) return 0;
    const lead = i < 4 - String(dimTargets).length;
    return lead ? clamp01((f - lockedAt) / 8) : 0;
  });
  return {
    reels: [0, 1, 2, 3].map((i) => ({ pos: pos[i], speed: speeds[i], dim: dims[i] })),
    era,
    eraFlip,
    prevEra,
    circa,
    pulse,
  };
};

const Strip: React.FC<{ pos: number; color: string; opacity?: number; dy?: number }> = ({ pos, color, opacity = 1, dy = 0 }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: DW, transform: `translateY(${-mod10(pos) * ROW + dy}px)`, opacity }}>
    {Array.from({ length: 12 }).map((_, k) => (
      <div
        key={k}
        style={{
          width: DW,
          height: ROW,
          lineHeight: `${ROW}px`,
          textAlign: "center",
          fontSize: FS,
          fontWeight: 800,
          fontVariantNumeric: "tabular-nums",
          color,
        }}
      >
        {k % 10}
      </div>
    ))}
  </div>
);

const Reel: React.FC<{ r: ReelState; color: string }> = ({ r, color }) => {
  const gate = clamp01((r.speed - 0.06) / (0.5 - 0.06));
  const op = 1 - 0.78 * r.dim;
  return (
    <div style={{ position: "relative", width: DW, height: ROW, overflow: "hidden", opacity: op }}>
      {gate > 0.001 && (
        <>
          <Strip pos={r.pos} color={color} opacity={0.25 * gate} dy={ROW * 0.5} />
          <Strip pos={r.pos} color={color} opacity={0.12 * gate} dy={-ROW * 0.5} />
        </>
      )}
      <Strip pos={r.pos} color={color} />
    </div>
  );
};

export const YearCounter: React.FC<{ t: number }> = ({ t }) => {
  const f = t * FPS;
  const s = counterAt(f);
  const dem = E.inOutCubic(clamp01((f - beatF(DEMOTE_AT)) / 20)) * (1 - E.inOutCubic(clamp01((f - beatF(PROMOTE_AT)) / 20)));
  const scale = lerp(1, HUD_S, dem) * (1 + 0.035 * s.pulse);
  const cy = lerp(BIG_Y, HUD_Y, dem);
  const color = s.pulse > 0 ? `rgb(${lerp(227, 255, s.pulse)}, ${lerp(184, 245, s.pulse)}, ${lerp(98, 225, s.pulse)})` : "#E3B862";
  const ERA_W = 150;
  const totalW = DW * 4 + 26 + ERA_W;
  return (
    <div
      style={{
        position: "absolute",
        left: 540 - totalW / 2,
        top: cy - ROW / 2,
        width: totalW,
        height: ROW,
        transform: `scale(${scale})`,
        transformOrigin: `${totalW / 2}px ${ROW / 2}px`,
        fontFamily: SANS,
        display: "flex",
        alignItems: "center",
        filter: "drop-shadow(0 0 18px rgba(209,164,80,0.28))",
      }}
    >
      {/* circa mark, outside the centred block */}
      <div
        style={{
          position: "absolute",
          right: totalW + 10,
          top: ROW * 0.5 - 70,
          fontFamily: SERIF,
          fontStyle: "italic",
          fontSize: 120,
          lineHeight: "120px",
          color: C.pale,
          opacity: 0.75 * s.circa,
        }}
      >
        c.
      </div>
      {s.reels.map((r, i) => (
        <Reel key={i} r={r} color={color} />
      ))}
      <div style={{ width: 26 }} />
      <div style={{ position: "relative", width: ERA_W, height: ROW, overflow: "hidden" }}>
        {[s.prevEra, s.era].map((e, k) => {
          const off = k === 0 ? -s.eraFlip : 1 - s.eraFlip;
          if (s.prevEra === s.era && k === 0) return null;
          return (
            <div
              key={k}
              style={{
                position: "absolute",
                left: 0,
                width: ERA_W,
                top: ROW * 0.5 - 50 + off * 120,
                height: 100,
                lineHeight: "100px",
                fontSize: 96,
                fontWeight: 800,
                letterSpacing: "-0.02em",
                color: C.pale,
                opacity: k === 0 ? 1 - s.eraFlip : s.prevEra === s.era ? 1 : s.eraFlip,
              }}
            >
              {e}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** chapter tag under the HUD counter */
export const Tag: React.FC<{ t: number }> = ({ t }) => (
  <>
    {TAGS.map((g, i) => {
      const p = seg(t, B(g.at), B(g.at) + F(20), E.outCubic);
      const q = seg(t, B(g.out), B(g.out) + F(8), E.inCubic);
      if (p <= 0 || q >= 1) return null;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 0,
            width: 1080,
            top: 318,
            textAlign: "center",
            fontFamily: MONO,
            fontWeight: 500,
            fontSize: 32,
            letterSpacing: "0.12em",
            color: C.gold,
            opacity: p * (1 - q) * 0.92,
            transform: `translateY(${lerp(18, 0, p) - q * 8}px)`,
            filter: `blur(${(1 - p) * 6 + q * 5}px)`,
          }}
        >
          {g.text}
        </div>
      );
    })}
  </>
);

/* ---------------- dark-tunnel scene camera ---------------- */
export const sceneCam = (t: number, from: number, to: number, push = 0.035) => {
  const a = from <= 0 ? 1 : seg(t, B(from), B(from) + F(11), E.arrive);
  const d = to >= 96 ? 0 : seg(t, B(to) - F(12), B(to) - F(1), E.push);
  const slow = 1 + push * seg(t, B(from), B(to), E.inOutCubic);
  return {
    visible: t >= B(from) - 0.02 && d < 1,
    scale: (0.6 + 0.4 * a) * slow * (1 + 0.9 * E.inCubic(d)),
    blur: (1 - a) * 12 + d * 10,
    opacity: a * (1 - d),
  };
};
export const SceneCam: React.FC<{
  t: number;
  from: number;
  to: number;
  push?: number;
  origin?: string;
  children: React.ReactNode;
}> = ({ t, from, to, push, origin = "540px 800px", children }) => {
  const c = sceneCam(t, from, to, push);
  if (!c.visible || c.opacity <= 0.001) return null;
  return (
    <AbsoluteFill
      style={{
        transform: `scale(${c.scale})`,
        transformOrigin: origin,
        filter: c.blur > 0.05 ? `blur(${c.blur}px)` : undefined,
        opacity: c.opacity,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** motes streaking outward through the dark field at each chapter seam ("still moving") */
export const TunnelDust: React.FC<{ t: number; boundaries: number[] }> = ({ t, boundaries }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {boundaries.map((b) => {
      const a = B(b) - F(14);
      const z = B(b) + F(14);
      if (t < a || t > z) return null;
      const k = (t - a) / (z - a);
      const env = Math.sin(Math.PI * k);
      return Array.from({ length: 18 }).map((_, i) => {
        const ang = hash(b * 31 + i) * Math.PI * 2;
        const r0 = 60 + hash(b * 17 + i) * 260;
        const r = r0 + k * (520 + hash(i) * 400);
        const len = 30 + 90 * env;
        const x = 540 + Math.cos(ang) * r;
        const y = 800 + Math.sin(ang) * r;
        const x2 = 540 + Math.cos(ang) * (r - len);
        const y2 = 800 + Math.sin(ang) * (r - len);
        return (
          <line
            key={`${b}-${i}`}
            x1={x2}
            y1={y2}
            x2={x}
            y2={y}
            stroke={C.pale}
            strokeWidth={1.6}
            strokeLinecap="round"
            opacity={0.45 * env * (0.4 + 0.6 * hash(i * 7))}
          />
        );
      });
    })}
  </svg>
);
