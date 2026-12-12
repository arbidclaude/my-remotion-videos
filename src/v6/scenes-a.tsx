/* ================================================================== */
/* V6 scenes, part A: 01 Roman sea concrete (with the hook), 02 Iron    */
/* Pillar of Delhi, 03 Persian ice house. Every line is gold blueprint  */
/* art that draws itself (wireframe-draw-on grammar: grouped 30f draws, */
/* +3f sub-stagger, seeded lengths).                                    */
/* ================================================================== */
import React from "react";
import { AbsoluteFill } from "remotion";
import { MONO } from "../premium/fonts";
import { C } from "./theme";
import {
  B,
  E,
  F,
  Label,
  P,
  Sheet,
  circleD,
  clamp01,
  drawP,
  hash,
  lerp,
  polyD,
  rectD,
  seg,
  waveD,
} from "./kit";

type Pt = [number, number];

/* ================================================================== */
/* 01 · ROMAN SEA CONCRETE  (b0 - b28; drawing from b5.6)              */
/* ================================================================== */
const BLOCK: Pt[] = [
  [380, 1080],
  [420, 555],
  [860, 555],
  [900, 1080],
];
const faceX = (y: number) => 380 + 40 * ((1080 - y) / 525); // left face of the breakwater
const AGG = Array.from({ length: 15 }).map((_, i) => {
  const col = i % 5;
  const row = Math.floor(i / 5);
  const cy = 640 + row * 150 + (hash(i + 3) - 0.5) * 50;
  const cx = faceX(cy) + 70 + col * 92 + (hash(i + 9) - 0.5) * 30;
  const r = 20 + hash(i + 21) * 20;
  const n = 6 + (i % 2);
  const pts: Pt[] = Array.from({ length: n }).map((__, k) => {
    const a = (k / n) * Math.PI * 2 + hash(i * 7 + k) * 0.5;
    const rr = r * (0.72 + hash(i * 13 + k) * 0.5);
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.8];
  });
  return { d: polyD(pts, true), order: hash(i + 40) };
});
const CLASTS = Array.from({ length: 18 }).map((_, i) => {
  const cy = 600 + hash(i + 60) * 450;
  return { x: faceX(cy) + 40 + hash(i + 80) * 420, y: cy, r: 3.5 + hash(i + 90) * 3.5 };
});

/** the sea surface, with a travelling wave hump that hits the wall on downbeats */
const seaSurface = (t: number) => {
  const phase = t * 2.4;
  let hump = 0;
  let xc = -999;
  for (const hb of [8, 12, 20, 24]) {
    const k = (t - B(hb - 1)) / B(1);
    if (k > 0 && k < 1.15) {
      xc = lerp(60, 420, E.inQuad(clamp01(k)));
      hump = Math.min(1, k * 3) * (k > 1 ? Math.max(0, 1 - (k - 1) * 7) : 1);
    }
  }
  const pts: Pt[] = [];
  for (let x = 70; x <= faceX(700) - 2; x += 5) {
    const y = 700 + Math.sin((x - 70) / 120 * Math.PI * 2 + phase) * 8 - 30 * hump * Math.exp(-(((x - xc) / 42) ** 2));
    pts.push([x, y]);
  }
  return polyD(pts);
};

const Splash: React.FC<{ t: number }> = ({ t }) => (
  <>
    {[8, 12, 20, 24].map((hb) => {
      const k = (t - B(hb)) / B(0.8);
      if (k < 0 || k > 1) return null;
      const x0 = faceX(690);
      return Array.from({ length: 7 }).map((_, i) => {
        const a = (-170 + i * 18) * (Math.PI / 180);
        const r1 = 14 + E.outCubic(k) * (34 + hash(i + hb) * 30);
        const r0 = Math.max(6, r1 - 26);
        return (
          <line
            key={`${hb}-${i}`}
            x1={x0 + Math.cos(a) * r0}
            y1={690 + Math.sin(a) * r0}
            x2={x0 + Math.cos(a) * r1}
            y2={690 + Math.sin(a) * r1}
            stroke={C.pale}
            strokeWidth={2.2}
            strokeLinecap="round"
            opacity={(1 - k) * 0.9}
          />
        );
      });
    })}
  </>
);

/* the magnifier: a crack that crystals grow into and seal (b16 - b26) */
const LENS = { x: 630, y: 840, r: 225 };
const CRACK: Pt[] = Array.from({ length: 9 }).map((_, i) => {
  const k = i / 8;
  return [lerp(-235, 235, k), lerp(-62, 88, k) + (i % 2 ? 1 : -1) * (10 + hash(i + 5) * 16)];
});
const GAP = 13; // half width of the crack
const crackEdge = (sign: number): Pt[] =>
  CRACK.map(([x, y], i) => {
    const [x0, y0] = CRACK[Math.max(0, i - 1)];
    const [x1, y1] = CRACK[Math.min(CRACK.length - 1, i + 1)];
    const nx = -(y1 - y0);
    const ny = x1 - x0;
    const l = Math.hypot(nx, ny) || 1;
    return [x + (nx / l) * GAP * sign, y + (ny / l) * GAP * sign];
  });
const EDGE_A = crackEdge(1);
const EDGE_B = crackEdge(-1);
const along = (edge: Pt[], s: number): { p: Pt; dir: Pt } => {
  const f = s * (edge.length - 1);
  const i = Math.min(edge.length - 2, Math.floor(f));
  const k = f - i;
  const [x0, y0] = edge[i];
  const [x1, y1] = edge[i + 1];
  const dx = x1 - x0;
  const dy = y1 - y0;
  const l = Math.hypot(dx, dy) || 1;
  return { p: [lerp(x0, x1, k), lerp(y0, y1, k)], dir: [dx / l, dy / l] };
};
const CRYSTALS = Array.from({ length: 34 }).map((_, i) => {
  const side = i % 2 ? 1 : -1;
  const s = 0.03 + (Math.floor(i / 2) / 16) * 0.94 + (hash(i + 7) - 0.5) * 0.03;
  const { p, dir } = along(side > 0 ? EDGE_A : EDGE_B, s);
  // point across the gap (towards the other edge), +-28 deg
  const base = Math.atan2(-dir[0] * side, dir[1] * side);
  const ang = base + (hash(i + 31) - 0.5) * 0.95;
  return { x: p[0], y: p[1], ang, L: 20 + hash(i + 51) * 18, w: 4.5 + hash(i + 61) * 2.5, s };
});
const PORE = { x: 105, y: -128, r: 34 };
const crystalD = (x: number, y: number, ang: number, L: number, w: number) => {
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  const pt = (u: number, v: number): Pt => [x + u * c - v * s, y + u * s + v * c];
  return polyD([pt(0, -w / 2), pt(L - w, -w / 2), pt(L, 0), pt(L - w, w / 2), pt(0, w / 2)], true);
};

const Lens: React.FC<{ t: number }> = ({ t }) => {
  const a = B(16);
  const ring = seg(t, a, a + F(10), E.outCubic);
  if (ring <= 0) return null;
  const ticks = seg(t, a + F(3), a + F(17), E.draw);
  const focus = seg(t, a + F(2), a + F(16), E.outCubic);
  const sealed = seg(t, B(20.5), B(22.25), E.inOutCubic);
  const { x: X, y: Y, r: R } = LENS;
  const tr = (pts: Pt[]) => pts.map(([x, y]) => [X + x, Y + y] as Pt);
  const gapPoly = polyD([...tr(EDGE_A), ...tr(EDGE_B).reverse()], true);
  return (
    <>
      {/* inside the loupe */}
      <div
        style={{
          position: "absolute",
          left: X - R,
          top: Y - R,
          width: 2 * R,
          height: 2 * R,
          borderRadius: "50%",
          overflow: "hidden",
          opacity: focus,
          background: "#0F0A06",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: -(X - R),
            top: -(Y - R),
            width: 1080,
            height: 1920,
            transform: `scale(${lerp(0.55, 1, focus)})`,
            transformOrigin: `${X}px ${Y}px`,
            filter: focus < 1 ? `blur(${(1 - focus) * 10}px)` : undefined,
          }}
        >
          <Sheet glow={0.8}>
            {/* matrix speckle */}
            {Array.from({ length: 70 }).map((_, i) => {
              const ang = hash(i + 200) * Math.PI * 2;
              const rr = Math.sqrt(hash(i + 300)) * (R - 12);
              return (
                <circle
                  key={i}
                  cx={X + Math.cos(ang) * rr}
                  cy={Y + Math.sin(ang) * rr}
                  r={1.4 + hash(i + 400) * 2.2}
                  fill={C.copper}
                  opacity={0.35 + hash(i + 500) * 0.3}
                />
              );
            })}
            {/* the crack: dark gap that fills as the crystals interlock */}
            <path d={gapPoly} fill={sealed > 0 ? `rgba(166,107,46,${0.32 * sealed})` : "#050302"} opacity={1} />
            <path d={gapPoly} fill="#050302" opacity={1 - sealed} />
            <P d={polyD(tr(EDGE_A))} p={seg(t, B(16.4), B(16.4) + F(12), E.draw)} w={2.2} c={C.gold} o={1 - 0.6 * sealed} />
            <P d={polyD(tr(EDGE_B))} p={seg(t, B(16.5), B(16.5) + F(12), E.draw)} w={2.2} c={C.gold} o={1 - 0.6 * sealed} />
            {/* pore with radial needles */}
            <P d={circleD(X + PORE.x, Y + PORE.y, PORE.r)} p={seg(t, B(16.6), B(16.6) + F(10), E.draw)} w={2} c={C.gold} />
            {Array.from({ length: 14 }).map((_, i) => {
              const ang = (i / 14) * Math.PI * 2 + 0.2;
              const g = seg(t, B(18) + F(i * 2.4), B(18) + F(i * 2.4 + 14), E.outCubic);
              if (g <= 0) return null;
              const L = (PORE.r - 4) * (0.7 + hash(i + 700) * 0.3) * g;
              const x0 = X + PORE.x + Math.cos(ang) * PORE.r;
              const y0 = Y + PORE.y + Math.sin(ang) * PORE.r;
              return (
                <path
                  key={i}
                  d={crystalD(x0, y0, ang + Math.PI, Math.max(2, L), 3.4)}
                  fill={C.pale}
                  fillOpacity={0.55}
                  stroke={C.goldHi}
                  strokeWidth={1.1}
                />
              );
            })}
            {/* platy crystals growing across the crack, left to right */}
            {CRYSTALS.map((c, i) => {
              const st = B(17.25) + c.s * B(3.7) + hash(i + 900) * F(6);
              const g = seg(t, st, st + F(14), E.outCubic);
              if (g <= 0) return null;
              return (
                <path
                  key={i}
                  d={crystalD(X + c.x, Y + c.y, c.ang, Math.max(3, c.L * g), c.w)}
                  fill={C.pale}
                  fillOpacity={0.5}
                  stroke={C.goldHi}
                  strokeWidth={1.2}
                />
              );
            })}
          </Sheet>
        </div>
      </div>
      {/* loupe ring + HUD ticks */}
      <Sheet glow={1}>
        <P d={circleD(X, Y, R)} p={ring} w={3.2} c={C.goldHi} />
        <P d={circleD(X, Y, R + 14)} p={ticks} w={1.2} c={C.gold} o={0.6} />
        {Array.from({ length: 36 }).map((_, i) => {
          const ang = (i / 36) * Math.PI * 2;
          const on = clamp01(ticks * 36 - i);
          if (on <= 0) return null;
          const l = i % 3 === 0 ? 14 : 7;
          return (
            <line
              key={i}
              x1={X + Math.cos(ang) * (R + 14)}
              y1={Y + Math.sin(ang) * (R + 14)}
              x2={X + Math.cos(ang) * (R + 14 + l)}
              y2={Y + Math.sin(ang) * (R + 14 + l)}
              stroke={C.gold}
              strokeWidth={1.5}
              opacity={0.7 * on}
            />
          );
        })}
      </Sheet>
    </>
  );
};

export const ConcreteScene: React.FC<{ t: number }> = ({ t }) => {
  if (t < B(6.5)) return null;
  const sea2 = waveD(70, faceX(770) - 2, 770, 5, 92, t * 2.0 + 1);
  const sea3 = waveD(70, faceX(850) - 2, 850, 4, 70, t * 1.6 + 2);
  return (
    <AbsoluteFill>
      <Sheet>
        {/* seabed + hatch */}
        <P d="M 70 1080 L 1000 1080" p={drawP(t, 6.6)} w={2.5} />
        {Array.from({ length: 31 }).map((_, i) => (
          <P key={i} d={`M ${76 + i * 30} 1084 l -12 16`} p={drawP(t, 6.8 + i * 0.012, 10)} w={1.3} o={0.5} />
        ))}
        {/* sea */}
        <P d={seaSurface(t)} p={drawP(t, 6.9)} w={2.6} c={C.pale} />
        <P d={sea2} p={drawP(t, 7.1)} w={1.6} c={C.pale} o={0.5} />
        <P d={sea3} p={drawP(t, 7.3)} w={1.3} c={C.pale} o={0.35} />
        {/* the breakwater: Roman marine concrete */}
        <P d={polyD(BLOCK)} p={drawP(t, 7.2, 34)} w={3.2} fill={C.ink} fo={0.6} />
        {[700, 850, 980].map((y, i) => (
          <P key={y} d={`M ${faceX(y) + 6} ${y} L ${900 - (40 * (1080 - y)) / 525 - 6} ${y}`} p={drawP(t, 7.9 + i * 0.1, 22)} w={1.2} o={0.35} />
        ))}
        {AGG.map((g, i) => (
          <P key={i} d={g.d} p={drawP(t, 8.0 + g.order * 0.9, 18)} w={1.8} c={C.gold} fill={C.bronze} fo={0.45} />
        ))}
        {CLASTS.map((c, i) => (
          <P key={i} d={circleD(c.x, c.y, c.r)} p={drawP(t, 8.3 + hash(i + 120) * 0.9, 10)} w={1.4} c={C.pale} fill={C.pale} fo={0.35} />
        ))}
        <Splash t={t} />
      </Sheet>
      <Label t={t} at={9} out={15.5} tx={560} ty={600} x={520} y={470} align="right" lines={["VOLCANIC ASH + LIME", "+ SEAWATER"]} />
      <Lens t={t} />
      <Label t={t} at={19.5} out={26.5} tx={608} ty={866} x={520} y={1136} align="right" lines={["NEW CRYSTALS", "FILL THE CRACKS"]} />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* 02 · THE IRON PILLAR OF DELHI  (b28 - b40)                           */
/* ================================================================== */
const SHAFT: Pt[] = [
  [437, 1072],
  [447, 478],
  [493, 478],
  [503, 1072],
];
const BELL = "M 447 478 C 436 466, 416 450, 420 436 C 424 424, 430 420, 434 418 L 506 418 C 510 420, 516 424, 520 436 C 524 450, 504 466, 493 478";
const RAIN = Array.from({ length: 74 }).map((_, i) => ({ x: 70 + hash(i + 1000) * 980, ph: hash(i + 1100), v: 0.85 + hash(i + 1200) * 0.4 }));
const RUST = Array.from({ length: 16 }).map((_, i) => ({
  x: 756 + hash(i + 1300) * 32,
  y: 880 + hash(i + 1400) * 220,
  r: 6 + hash(i + 1500) * 13,
  at: hash(i + 1600),
}));
const FLAKES = Array.from({ length: 14 }).map((_, i) => ({ x: 752 + hash(i + 1700) * 40, at: 0.55 + hash(i + 1800) * 0.4, v: 0.6 + hash(i + 1900) }));

export const PillarScene: React.FC<{ t: number }> = ({ t }) => {
  const rainOn = seg(t, B(31.5), B(32.2), E.outCubic) * (1 - seg(t, B(37.2), B(38), E.inCubic));
  const life = seg(t, B(32), B(37), E.inOutCubic); // 400 AD -> 2026 time-lapse
  const eaten = clamp01((life - 0.55) / 0.45); // ordinary iron crumbling at the top
  const barTop = 862 + eaten * 120;
  return (
    <AbsoluteFill>
      <Sheet>
        <P d="M 80 1110 L 1000 1110" p={drawP(t, 27.6)} w={2.5} />
        {Array.from({ length: 31 }).map((_, i) => (
          <P key={i} d={`M ${86 + i * 30} 1114 l -12 16`} p={drawP(t, 27.7 + i * 0.01, 10)} w={1.3} o={0.5} />
        ))}
        {/* plinth, shaft, bell capital, abacus, finial */}
        <P d={rectD(392, 1072, 156, 38)} p={drawP(t, 27.8)} w={2.6} fill={C.ink} fo={0.6} />
        <P d={polyD(SHAFT)} p={drawP(t, 28.0, 34)} w={3} fill={C.ink} fo={0.55} />
        <P d={BELL} p={drawP(t, 28.4)} w={2.6} fill={C.ink} fo={0.55} />
        {[452, 470, 488].map((x, i) => (
          <P key={x} d={`M ${x} 476 Q ${x + (x - 470) * 0.9} 446 ${x + (x - 470) * 0.5} 421`} p={drawP(t, 28.55 + i * 0.1, 14)} w={1.2} o={0.6} />
        ))}
        <P d={rectD(425, 401, 90, 17)} p={drawP(t, 28.6, 16)} w={2.2} />
        <P d={rectD(440, 380, 60, 21)} p={drawP(t, 28.7, 14)} w={2.2} />
        <P d={rectD(455, 366, 30, 14)} p={drawP(t, 28.8, 12)} w={2} />
        {/* inscription band */}
        {Array.from({ length: 6 }).map((_, i) => (
          <P key={i} d={`M ${447 + i * 0.2} ${885 + i * 8} L ${493 - i * 0.2} ${885 + i * 8}`} p={drawP(t, 28.8 + i * 0.1, 10)} w={1.1} o={0.55} />
        ))}
        {/* dimension line: 7.2 m */}
        <P d="M 338 366 L 338 1110" p={drawP(t, 29.6, 24)} w={1.6} o={0.8} />
        <P d="M 326 366 L 350 366 M 326 1110 L 350 1110" p={drawP(t, 29.8, 10)} w={1.6} o={0.8} />
        <P d="M 331 382 L 338 366 L 345 382 M 331 1094 L 338 1110 L 345 1094" p={drawP(t, 29.9, 10)} w={1.6} o={0.8} />
        {/* the protective layer: a thin film that forms on the iron */}
        <P
          d="M 432 1072 L 442 476 C 430 464, 410 450, 414 435 C 418 422, 426 416, 430 414 L 510 414 C 514 416, 522 422, 526 435 C 530 450, 510 464, 498 476 L 508 1072"
          p={seg(t, B(33.25), B(33.25) + F(26), E.draw)}
          w={1.6}
          c={C.cream}
          o={0.9}
        />
        {/* ordinary iron, for comparison: rusts and crumbles over the same centuries */}
        <P
          d={`M 752 1110 L 752 ${barTop + 6} L 760 ${barTop - 4 * eaten} L 772 ${barTop + 10 * eaten} L 784 ${barTop - 2} L 792 ${barTop + 8 * eaten} L 792 1110`}
          p={drawP(t, 31, 22)}
          w={2.4}
          fill={C.ink}
          fo={0.6}
          o={1 - 0.35 * eaten}
        />
        {RUST.map((r, i) => {
          const g = clamp01((life - r.at * 0.6) / 0.35);
          if (g <= 0 || r.y < barTop) return null;
          return <circle key={i} cx={r.x} cy={r.y} r={r.r * E.outCubic(g)} fill={C.rustHi} opacity={0.55 * g} />;
        })}
        {FLAKES.map((fl, i) => {
          const k = (life - fl.at) / 0.25;
          if (k <= 0 || k > 1.6) return null;
          return <rect key={i} x={fl.x} y={barTop + k * 150 * fl.v} width={5} height={4} fill={C.rustHi} opacity={0.75 * (1 - k / 1.6)} />;
        })}
        {/* rain */}
        {rainOn > 0 &&
          RAIN.map((r, i) => {
            const y = 340 + ((t * 1400 * r.v + r.ph * 800) % 800);
            return (
              <line
                key={i}
                x1={r.x}
                y1={y}
                x2={r.x - 9}
                y2={Math.min(1108, y + 36)}
                stroke={C.pale}
                strokeWidth={1.6}
                strokeLinecap="round"
                opacity={0.32 * rainOn * (y + 36 > 1108 ? 0.4 : 1)}
              />
            );
          })}
      </Sheet>
      <Label t={t} at={30.2} out={39} tx={338} ty={738} x={326} y={738} align="right" lines={["7.2 M TALL", "1.1 M BELOW", "GROUND"]} />
      <Label t={t} at={31.3} out={39} tx={762} ty={905} x={740} y={822} align="right" lines={["ORDINARY", "IRON"]} />
      <Label t={t} at={33.9} out={39} tx={505} ty={640} x={578} y={560} lines={["SELF-FORMING", "PROTECTIVE LAYER"]} />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* 03 · PERSIAN ICE HOUSE (YAKHCHAL)  (b40 - b52)                       */
/* ================================================================== */
const DOME_OUT = "M 330 990 C 338 780, 430 540, 540 452 C 650 540, 742 780, 750 990";
const DOME_IN = "M 380 990 C 388 800, 466 590, 540 506 C 614 590, 692 800, 700 990";
const PIT = "M 382 990 L 402 1150 L 678 1150 L 698 990";
const PIT_OUT = "M 358 990 L 380 1172 L 700 1172 L 722 990";
const ICE: [number, number, number, number][] = [
  [410, 1098, 62, 48],
  [478, 1098, 62, 48],
  [546, 1098, 62, 48],
  [614, 1098, 58, 48],
  [444, 1046, 62, 48],
  [512, 1046, 62, 48],
  [580, 1046, 62, 48],
];
const domeX = (y: number, side: number) => {
  // x of the outer dome silhouette at height y (approx, from the bezier), for the step rings
  const k = clamp01((990 - y) / (990 - 452));
  const w = 210 * Math.pow(1 - k, 0.62);
  return 540 + side * w;
};

const Thermo: React.FC<{ t: number; x: number; top: number; h: number; at: number; fill: number; label: string; hot: boolean }> = ({
  t,
  x,
  top,
  h,
  at,
  fill,
  label,
  hot,
}) => {
  const d = drawP(t, at, 18);
  const lvl = seg(t, B(at + 0.5), B(at + 2), E.inOutCubic) * fill;
  const col = hot ? C.heat : C.ice;
  return (
    <>
      <P d={rectD(x - 11, top, 22, h, 11)} p={d} w={2.2} />
      <P d={circleD(x, top + h + 14, 19)} p={d} w={2.2} fill={col} fo={0.85} />
      {d > 0.6 && (
        <rect x={x - 5} y={top + h - (h - 14) * lvl} width={10} height={(h - 14) * lvl + 6} rx={5} fill={col} opacity={0.9} />
      )}
      {[0.25, 0.5, 0.75].map((k) => (
        <P key={k} d={`M ${x + 11} ${top + h * k} l 9 0`} p={d} w={1.4} o={0.6} />
      ))}
      {lvl > 0.02 && (
        <text
          x={x - 30}
          y={top + h - (h - 14) * lvl + 10}
          textAnchor="end"
          fontFamily={MONO}
          fontSize={32}
          fontWeight={500}
          fill={hot ? C.heat : C.ice}
          opacity={clamp01(lvl / Math.max(0.01, fill) * 1.5)}
        >
          {label}
        </text>
      )}
    </>
  );
};

export const IceHouseScene: React.FC<{ t: number }> = ({ t }) => {
  const sunA = drawP(t, 44, 20);
  const rot = t * 18;
  return (
    <AbsoluteFill>
      <Sheet>
        {/* ground under the dome, then the dunes on "In the desert." */}
        <P d="M 300 990 L 780 990" p={drawP(t, 39.6, 18)} w={2.6} />
        <P d="M 70 990 C 120 990, 150 952, 205 950 C 255 948, 270 990, 300 990" p={drawP(t, 43, 18)} w={2.4} c={C.pale} />
        <P d="M 780 990 C 820 990, 845 958, 895 956 C 950 954, 970 990, 1000 990" p={drawP(t, 43.1, 18)} w={2.4} c={C.pale} />
        {[0, 1, 2].map((i) => (
          <P key={i} d={waveD(110 + i * 290 + (i === 1 ? 400 : 0), 200 + i * 290 + (i === 1 ? 400 : 0), 1015 + i * 6, 3, 30, t * 3 + i)} p={drawP(t, 43.2 + i * 0.1, 12)} w={1.2} c={C.pale} o={0.45} />
        ))}
        {/* the pit below ground */}
        <P d={PIT_OUT} p={drawP(t, 39.7, 26)} w={2.6} />
        <P d={PIT} p={drawP(t, 39.8, 26)} w={2} o={0.8} fill={C.ink} fo={0.7} />
        {/* the dome: thick walls (cutaway) */}
        <P d={DOME_OUT} p={drawP(t, 39.9, 34)} w={3.2} fill={C.ink} fo={0.45} />
        <P d={DOME_IN} p={drawP(t, 40.2, 30)} w={2.2} fill={C.stone} fo={0.75} />
        {Array.from({ length: 16 }).map((_, i) => {
          // hatch the wall section on both sides
          const y = 960 - i * 30;
          const side = i % 2 ? 1 : -1;
          const xo = domeX(y, side);
          const xi = 540 + side * (Math.abs(domeX(y, side) - 540) * 0.78);
          if (Math.abs(xo - xi) < 8) return null;
          return <P key={i} d={`M ${xi} ${y} L ${xo} ${y - 16}`} p={drawP(t, 40.6 + i * 0.03, 8)} w={1.1} o={0.45} />;
        })}
        {[900, 820, 740, 660, 580].map((y, i) => (
          <P key={y} d={`M ${domeX(y, -1) + 2} ${y} Q 540 ${y + 14} ${domeX(y, 1) - 2} ${y}`} p={drawP(t, 40.7 + i * 0.1, 14)} w={1.2} o={0.4} />
        ))}
        <P d="M 528 456 L 528 440 L 552 440 L 552 456" p={drawP(t, 41.0, 10)} w={2} />
        {/* ice blocks, on "Ice." */}
        {ICE.map(([x, y, w, h], i) => {
          const g = seg(t, B(42) + F(i * 2), B(42) + F(i * 2 + 12), E.outBack);
          if (g <= 0) return null;
          return (
            <g key={i} transform={`translate(${x + w / 2} ${y + h / 2}) scale(${lerp(0.5, 1, g)}) translate(${-x - w / 2} ${-y - h / 2})`} opacity={clamp01(g * 2)}>
              <rect x={x} y={y} width={w} height={h} rx={4} fill={C.ice} fillOpacity={0.22} stroke={C.ice} strokeWidth={2} />
              <line x1={x + 10} y1={y + h - 12} x2={x + w * 0.45} y2={y + 10} stroke={C.ice} strokeWidth={1.4} opacity={0.8} />
            </g>
          );
        })}
        {/* the sun and its heat, on "In summer." */}
        <g transform={`rotate(${rot} 858 520)`}>
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return (
              <P
                key={i}
                d={`M ${858 + Math.cos(a) * 58} ${520 + Math.sin(a) * 58} L ${858 + Math.cos(a) * 82} ${520 + Math.sin(a) * 82}`}
                p={clamp01(sunA * 12 - i * 0.6)}
                w={2.4}
                c={C.heat}
              />
            );
          })}
        </g>
        <P d={circleD(858, 520, 44)} p={sunA} w={2.8} c={C.heat} fill={C.heat} fo={0.25} />
        {[0, 1, 2].map((i) => {
          const a = drawP(t, 44.8 + i * 0.22, 16);
          const b = drawP(t, 45.7 + i * 0.22, 14);
          const sx = 812 - i * 14;
          const sy = 576 + i * 40;
          const hx = domeX(640 + i * 70, 1) + 6;
          const hy = 640 + i * 70;
          return (
            <React.Fragment key={i}>
              <P d={`M ${sx} ${sy} Q ${(sx + hx) / 2 + 10} ${(sy + hy) / 2 - 16} ${hx} ${hy}`} p={a} w={2.2} c={C.heat} o={0.9 * (1 - b * 0.6)} />
              <P d={`M ${hx} ${hy} L ${hx + 54} ${hy - 30} M ${hx + 54} ${hy - 30} l -14 2 M ${hx + 54} ${hy - 30} l -4 13`} p={b} w={2.2} c={C.heat} />
            </React.Fragment>
          );
        })}
        {/* cool air sinks into the pit */}
        {[470, 515].map((x, i) => {
          const d = drawP(t, 46 + i * 0.2, 18);
          return (
            <P key={x} d={`M ${x} 640 C ${x - 12} 720, ${x + 12} 820, ${x} 950 M ${x} 950 l -10 -14 M ${x} 950 l 10 -14`} p={d} w={2} c={C.ice} o={0.85} />
          );
        })}
        <Thermo t={t} x={918} top={700} h={190} at={44.25} fill={0.86} label="40°C" hot />
        <Thermo t={t} x={640} top={800} h={110} at={46.2} fill={0.12} label="0°C" hot={false} />
      </Sheet>
      <Label t={t} at={45.4} out={51} tx={356} ty={880} x={120} y={760} align="left" lines={["2 M THICK", "WALLS"]} />
    </AbsoluteFill>
  );
};
