/* ================================================================== */
/* V6 scenes, part B: 04 Lycurgus Cup, 05 Antikythera mechanism, and    */
/* the ending (group shot of all five, "Just genius.", 1-5 prompt).     */
/* Cards: light-play-moves A spotlight-sweep (cup backlight, light      */
/* effect 1 of 2) and D halation-bloom ("genius.", 2 of 2);             */
/* space-camera-moves A exploded-view (gears); outro group photo (Q8).  */
/* ================================================================== */
import React from "react";
import { AbsoluteFill } from "remotion";
import { MONO, SANS, SERIF } from "../premium/fonts";
import { C, Cap, FPS, beatF } from "./theme";
import {
  B,
  Caption,
  E,
  F,
  Label,
  P,
  Sheet,
  circleD,
  clamp01,
  drawP,
  gearD,
  hash,
  lerp,
  polyD,
  rectD,
  seg,
  spiralD,
} from "./kit";

type Pt = [number, number];

/* ================================================================== */
/* 04 · THE LYCURGUS CUP  (b52 - b64)                                   */
/* ================================================================== */
const BOWL = "M 362 545 C 352 690, 392 860, 470 905 Q 540 930, 610 905 C 688 860, 728 690, 718 545";
const BOWL_FILL = `${BOWL} A 178 26 0 0 1 362 545 Z`;
const RIM = "M 362 545 A 178 26 0 1 1 718 545 A 178 26 0 1 1 362 545";
const RELIEF = [
  "M 402 606 C 432 652, 384 716, 432 776 C 470 826, 452 866, 482 890",
  "M 678 606 C 648 662, 698 720, 648 780 C 614 824, 640 862, 600 892",
  "M 540 606 C 562 644, 518 682, 544 722 C 566 754, 528 792, 548 832",
  "M 456 622 C 482 652, 470 700, 502 732",
  "M 622 630 C 600 662, 616 702, 584 736",
];
const LEAVES: Pt[] = [
  [418, 650],
  [436, 758],
  [662, 690],
  [640, 802],
  [552, 700],
  [500, 840],
];
const lampAt = (t: number) => {
  const k = seg(t, B(55.5), B(58.5), E.inOutCubic);
  const th = ((155 + 115 * k) * Math.PI) / 180;
  return { x: 540 + 330 * Math.cos(th), y: 690 + 60 * Math.sin(th), behind: Math.sin(th) < -0.05, depth: Math.sin(th), k };
};
const PARTICLES = Array.from({ length: 150 }).map((_, i) => {
  const ang = hash(i + 2000) * Math.PI * 2;
  const rr = Math.sqrt(hash(i + 2100)) * 640;
  const near = hash(i + 2200);
  return {
    x: 540 + Math.cos(ang) * rr,
    y: 800 + Math.sin(ang) * rr * 1.25,
    r: 2.5 + near * near * 11,
    gold: hash(i + 2300) > 0.42,
    o: 0.45 + near * 0.55,
  };
});
const HERO_P: Pt = [612, 742]; // the particle the label points at

const Lamp: React.FC<{ x: number; y: number; s: number; o?: number }> = ({ x, y, s, o = 1 }) => (
  <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={26} fill={C.cream} opacity={0.18} />
    <circle r={13} fill={C.cream} />
    {Array.from({ length: 8 }).map((_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return <line key={i} x1={Math.cos(a) * 21} y1={Math.sin(a) * 21} x2={Math.cos(a) * 32} y2={Math.sin(a) * 32} stroke={C.cream} strokeWidth={2.6} strokeLinecap="round" />;
    })}
  </g>
);

export const CupScene: React.FC<{ t: number }> = ({ t }) => {
  const lamp = lampAt(t);
  const lampIn = seg(t, B(53.6), B(53.6) + F(10), E.outCubic);
  const greenIn = seg(t, B(53.6), B(54.4), E.outCubic);
  // spotlight-sweep: the red (back-lit) version shows inside a radial mask that follows the light
  const reveal = lamp.behind ? clamp01((-lamp.depth - 0.05) / 0.6) : 0;
  const brighten = seg(t, B(58.4), B(58.4) + F(15), E.outCubic);
  const maskR = lerp(80, 520, reveal);
  const zoom = seg(t, B(59.25), B(61), E.inOutCubic);
  const zs = Math.exp(Math.log(9) * zoom);
  const cupO = 1 - clamp01((zoom - 0.55) / 0.3);
  const nanoO = clamp01((zoom - 0.5) / 0.3);
  const nanoS = lerp(0.55, 1, clamp01((zoom - 0.5) / 0.5)) * (1 + 0.1 * seg(t, B(61), B(64), E.inOutCubic));
  const halo = Math.max(reveal * 0.7, brighten);
  const maskGrad = `radial-gradient(circle ${maskR}px at ${lamp.x}px ${lamp.y}px, #000 0%, rgba(0,0,0,0.95) 45%, transparent 100%)`;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${zs})`, transformOrigin: `${HERO_P[0]}px ${HERO_P[1]}px`, opacity: cupO }}>
        {/* halo of light coming through the glass when lit from behind */}
        {halo > 0.01 && (
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, filter: "blur(46px)" }}>
            <ellipse cx={540} cy={720} rx={230} ry={210} fill={C.rubyHi} opacity={0.32 * halo} />
          </svg>
        )}
        {/* the lamp, behind the cup once it passes the back of its orbit */}
        {lampIn > 0 && lamp.behind && (
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 0 14px rgba(255,240,215,0.8))" }}>
            <Lamp x={lamp.x} y={lamp.y} s={1 + 0.25 * lamp.depth} o={lampIn * (1 - brighten * 0.7)} />
          </svg>
        )}
        {/* glass: front-lit jade */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <radialGradient id="jade" cx="0.45" cy="0.42" r="0.7">
              <stop offset="0%" stopColor="#7DBA8C" />
              <stop offset="55%" stopColor={C.jade} />
              <stop offset="100%" stopColor="#1E4430" />
            </radialGradient>
            <radialGradient id="ruby" cx="0.5" cy="0.35" r="0.75">
              <stop offset="0%" stopColor="#FF9A62" />
              <stop offset="45%" stopColor="#D8432A" />
              <stop offset="100%" stopColor="#6A120C" />
            </radialGradient>
          </defs>
          <path d={BOWL_FILL} fill="url(#jade)" opacity={0.88 * greenIn} />
          <path d="M 392 610 C 384 700, 404 800, 440 860" fill="none" stroke={C.cream} strokeWidth={9} strokeLinecap="round" opacity={0.22 * greenIn * (1 - brighten)} />
        </svg>
        {/* glass: back-lit ruby, revealed by the moving light */}
        {(reveal > 0 || brighten > 0) && (
          <AbsoluteFill style={{ WebkitMaskImage: brighten >= 1 ? undefined : maskGrad, maskImage: brighten >= 1 ? undefined : maskGrad }}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              <path d={BOWL_FILL} fill="url(#ruby)" opacity={0.95} />
            </svg>
          </AbsoluteFill>
        )}
        {brighten > 0 && brighten < 1 && (
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: brighten }}>
            <path d={BOWL_FILL} fill="url(#ruby)" opacity={0.95} />
          </svg>
        )}
        {/* the gold line drawing on top */}
        <Sheet>
          <P d={RIM} p={drawP(t, 51.6, 24)} w={3} c={C.goldHi} />
          <P d={BOWL} p={drawP(t, 51.8, 30)} w={3.2} c={C.goldHi} />
          <P d="M 506 915 L 513 952 M 574 915 L 567 952" p={drawP(t, 52.2, 12)} w={2.4} />
          <P d="M 502 948 A 38 9 0 1 0 578 948 A 38 9 0 1 0 502 948" p={drawP(t, 52.3, 12)} w={2.2} />
          <P d="M 448 975 A 92 16 0 1 0 632 975 A 92 16 0 1 0 448 975" p={drawP(t, 52.4, 16)} w={2.6} />
          <P d="M 366 566 A 176 25 0 0 0 716 566" p={drawP(t, 52.5, 16)} w={1.6} o={0.8} />
          {RELIEF.map((d, i) => (
            <P key={i} d={d} p={drawP(t, 52.6 + i * 0.1, 20)} w={2} c={C.pale} o={0.75} />
          ))}
          {LEAVES.map(([x, y], i) => (
            <P key={i} d={`M ${x} ${y} q 14 -12 28 0 q -14 12 -28 0`} p={drawP(t, 52.9 + i * 0.06, 10)} w={1.6} c={C.pale} o={0.75} />
          ))}
        </Sheet>
        {/* the lamp in front of the cup */}
        {lampIn > 0 && !lamp.behind && (
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 0 14px rgba(255,240,215,0.8))" }}>
            <Lamp x={lamp.x} y={lamp.y} s={(1 + 0.25 * lamp.depth) * lampIn} />
          </svg>
        )}
        <Label t={t} at={54.3} out={56.4} tx={241} ty={715} x={300} y={840} align="right" lines={["LIT FROM", "THE FRONT"]} />
        <Label t={t} at={57.0} out={59.4} tx={560} ty={600} x={770} y={480} lines={["LIT FROM", "BEHIND"]} />
      </AbsoluteFill>
      {/* inside the glass: gold and silver nanoparticles */}
      {nanoO > 0 && (
        <AbsoluteFill style={{ opacity: nanoO }}>
          {/* the glass wash is full-frame and never scaled, so no edge can show */}
          <AbsoluteFill
            style={{
              background: "#3A0D09",
              opacity: 0.55,
              WebkitMaskImage: "linear-gradient(to bottom, transparent 330px, #000 500px)",
              maskImage: "linear-gradient(to bottom, transparent 330px, #000 500px)",
            }}
          />
          <AbsoluteFill
            style={{
              transform: `scale(${nanoS})`,
              transformOrigin: "540px 800px",
              WebkitMaskImage: "linear-gradient(to bottom, transparent 330px, #000 500px)",
              maskImage: "linear-gradient(to bottom, transparent 330px, #000 500px)",
            }}
          >
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 0 10px rgba(255,200,140,0.55))" }}>
            {PARTICLES.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={p.gold ? C.goldHi : "#EDEAE2"} opacity={p.o} />
            ))}
            <circle cx={HERO_P[0]} cy={HERO_P[1]} r={13} fill={C.goldHi} />
            <circle cx={HERO_P[0] - 34} cy={HERO_P[1] + 26} r={10} fill="#EDEAE2" />
          </svg>
          </AbsoluteFill>
          <Label t={t} at={60.2} out={63.2} tx={HERO_P[0]} ty={HERO_P[1]} x={600} y={580} align="right" lines={["GOLD + SILVER PARTICLES", "50–100 NM"]} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* 05 · THE ANTIKYTHERA MECHANISM  (b64 - b80)                          */
/* exploded-view: tilt, layers burst along Z (3f stagger, 14f back),    */
/* hover, reverse-order assembly (12f ease-in) closing exactly on b72   */
/* (the track's biggest hit) with a 2f exponential shake.               */
/* ================================================================== */
const MX = 540;
const MY = 790;
const GEARS = [
  { x: 395, y: 640, r: 64, n: 21, w: 60 },
  { x: 501, y: 640, r: 44, n: 15, w: -84 },
  { x: 690, y: 948, r: 70, n: 23, w: 40 },
  { x: 582, y: 948, r: 40, n: 13, w: -70.8 },
];
const ECL = { a: (-52 * Math.PI) / 180, r: 219 };
const ECL_X = MX + Math.cos(ECL.a) * ECL.r;
const ECL_Y = MY + Math.sin(ECL.a) * ECL.r;

export const MechanismScene: React.FC<{ t: number }> = ({ t }) => {
  const f = t * FPS;
  const EXPLODE = beatF(67.4);
  const CLOSE = beatF(72);
  const ASSEMBLE = CLOSE - 18;
  const N = 3;
  const tilt = seg(t, B(66.6), B(66.6) + F(12), E.inOutCubic) * (1 - seg(t, B(72.4), B(73.9), E.inOutCubic));
  const layerP = (order: number) => {
    const out = E.outBack(clamp01((f - (EXPLODE + order * 3)) / 14));
    const back = E.inCubic(clamp01((f - (ASSEMBLE + (N - 1 - order) * 3)) / 12));
    return out * (1 - back);
  };
  const g = E.outCubic(clamp01((f - EXPLODE) / 24)) * (1 - E.inCubic(clamp01((f - ASSEMBLE) / 18)));
  const since = f - CLOSE;
  const env = since >= 0 ? 13 * Math.exp(-since / 1.3) : 0;
  const shakeX = env * Math.sin(since * 3.3);
  const shakeY = env * 0.7 * Math.sin(since * 4.7 + 1.1);
  const run = Math.max(0, t - B(72)) - 0.25 * (1 - Math.exp(-Math.max(0, t - B(72)) / 0.25)); // eases in
  const sunA = -160 + 108 * seg(t, B(72.4), B(75.5), E.inOutCubic) + 6 * Math.max(0, t - B(75.5));
  // the Moon catches the Sun at b75.5: a new moon on the line of the eclipse = the dial predicts an eclipse
  const moonA = -20 + 328 * seg(t, B(72.4), B(75.5), E.inOutCubic) + 16 * Math.max(0, t - B(75.5));
  const ecl = seg(t, B(75.5), B(76.3), E.inOutCubic);
  const layers = [
    { key: "back", z: 0, order: -1 },
    { key: "wheel", z: 120, order: 2 },
    { key: "train", z: 230, order: 1 },
    { key: "front", z: 340, order: 0 },
  ];
  const D = (at: number, dur = 30) => drawP(t, at, dur);
  const pol = (a: number, r: number): Pt => [MX + Math.cos((a * Math.PI) / 180) * r, MY + Math.sin((a * Math.PI) / 180) * r];
  const content = (key: string) => {
    if (key === "back")
      return (
        <>
          <P d={rectD(270, 505, 540, 570, 24)} p={D(63.6, 30)} w={3} fill={C.ink} fo={0.55} />
          <P d={spiralD(540, 650, 26, 104, 5)} p={D(63.9, 34)} w={1.6} o={0.7} />
          <P d={spiralD(540, 930, 22, 100, 4)} p={D(64.0, 34)} w={1.6} o={0.7} />
          <P d={circleD(708, 650, 26)} p={D(64.2, 14)} w={1.4} o={0.6} />
          <P d={circleD(708, 930, 26)} p={D(64.25, 14)} w={1.4} o={0.6} />
          {[
            [292, 527],
            [788, 527],
            [292, 1053],
            [788, 1053],
          ].map(([x, y], i) => (
            <P key={i} d={circleD(x, y, 6)} p={D(64.3 + i * 0.05, 8)} w={1.6} />
          ))}
        </>
      );
    if (key === "wheel") {
      const rot = 18 * run;
      return (
        <g transform={`rotate(${rot} ${MX} ${MY})`}>
          <P d={gearD(MX, MY, 196, 64, 9)} p={D(64.0, 34)} w={2.4} c={C.goldHi} fill={C.bronze} fo={0.5} />
          <P d={circleD(MX, MY, 172)} p={D(64.3, 24)} w={1.6} o={0.8} />
          {[45, 135, 225, 315].map((a, i) => {
            const [x1, y1] = pol(a - 4, 30);
            const [x2, y2] = pol(a - 2, 170);
            const [x3, y3] = pol(a + 2, 170);
            const [x4, y4] = pol(a + 4, 30);
            return <P key={a} d={polyD([[x1, y1], [x2, y2], [x3, y3], [x4, y4]])} p={D(64.4 + i * 0.08, 14)} w={1.8} />;
          })}
          <P d={circleD(MX, MY, 28)} p={D(64.7, 10)} w={2} />
          <P d={circleD(MX, MY, 10)} p={D(64.75, 8)} w={2} />
        </g>
      );
    }
    if (key === "train")
      return (
        <>
          {GEARS.map((gg, i) => (
            <g key={i} transform={`rotate(${gg.w * run} ${gg.x} ${gg.y})`}>
              <P d={gearD(gg.x, gg.y, gg.r, gg.n, 7)} p={D(64.2 + i * 0.12, 24)} w={2.2} c={C.goldHi} fill={C.ink} fo={0.8} />
              <P d={circleD(gg.x, gg.y, gg.r * 0.32)} p={D(64.5 + i * 0.1, 10)} w={1.6} />
              {[0, 1, 2].map((k) => {
                const a = (k / 3) * Math.PI * 2;
                return (
                  <P
                    key={k}
                    d={circleD(gg.x + Math.cos(a) * gg.r * 0.62, gg.y + Math.sin(a) * gg.r * 0.62, gg.r * 0.14)}
                    p={D(64.6 + i * 0.1 + k * 0.05, 8)}
                    w={1.4}
                    o={0.8}
                  />
                );
              })}
            </g>
          ))}
        </>
      );
    // front dial plate
    return (
      <>
        <P d={rectD(300, 532, 480, 516, 18)} p={D(64.4, 30)} w={2.4} c={C.goldHi} fill={C.stone} fo={0.18} />
        <P d={circleD(MX, MY, 232)} p={D(64.6, 26)} w={2.4} c={C.goldHi} />
        <P d={circleD(MX, MY, 206)} p={D(64.7, 24)} w={1.6} />
        <P d={circleD(MX, MY, 182)} p={D(64.8, 22)} w={1.6} />
        <P d={circleD(MX, MY, 160)} p={D(64.9, 22)} w={1.2} o={0.7} />
        {Array.from({ length: 72 }).map((_, i) => {
          const a = (i / 72) * 360;
          const major = i % 6 === 0;
          const [x1, y1] = pol(a, major ? 206 : 222);
          const [x2, y2] = pol(a, 232);
          const on = clamp01(D(65.0, 20) * 72 - i);
          return on > 0 ? <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.gold} strokeWidth={major ? 2 : 1.2} opacity={on * (major ? 0.95 : 0.6)} /> : null;
        })}
        {Array.from({ length: 60 }).map((_, i) => {
          const a = (i / 60) * 360;
          const [x1, y1] = pol(a, 172);
          const [x2, y2] = pol(a, 182);
          const on = clamp01(D(65.2, 20) * 60 - i);
          return on > 0 ? <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.gold} strokeWidth={1.1} opacity={on * 0.55} /> : null;
        })}
        {/* pointers: sun (with a small disc) and moon (with a phase ball) */}
        {(() => {
          const p = D(65.4, 14);
          if (p <= 0) return null;
          const [sx, sy] = pol(sunA, 224);
          const [sdx, sdy] = pol(sunA, 196);
          const [mx, my] = pol(moonA, 150);
          return (
            <g opacity={p}>
              <line x1={MX} y1={MY} x2={sx} y2={sy} stroke={C.goldHi} strokeWidth={3} strokeLinecap="round" />
              <circle cx={sdx} cy={sdy} r={9} fill={C.goldHi} />
              <line x1={MX} y1={MY} x2={mx} y2={my} stroke={C.pale} strokeWidth={2.4} strokeLinecap="round" />
              <circle cx={mx} cy={my} r={11} fill={C.stone} stroke={C.pale} strokeWidth={2} />
              <path d={`M ${mx} ${my - 11} A 11 11 0 0 1 ${mx} ${my + 11} Z`} fill={C.pale} />
              <circle cx={MX} cy={MY} r={14} fill={C.ink} stroke={C.goldHi} strokeWidth={2.4} />
            </g>
          );
        })()}
        {/* the eclipse the dial predicts */}
        {ecl > 0 && (
          <g>
            <circle cx={ECL_X} cy={ECL_Y} r={15} fill={C.heat} opacity={0.95} />
            <circle cx={ECL_X} cy={ECL_Y} r={15 + 10 * ecl} fill="none" stroke={C.pale} strokeWidth={1.6} opacity={ecl * 0.8} />
            <circle cx={ECL_X - 30 * (1 - ecl)} cy={ECL_Y} r={14.5} fill="#0B0705" stroke={C.pale} strokeWidth={1} opacity={clamp01(ecl * 3)} />
          </g>
        )}
      </>
    );
  };
  return (
    <AbsoluteFill style={{ perspective: 1600, perspectiveOrigin: `${MX}px ${MY}px` }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${shakeX}px, ${shakeY}px) rotateX(${20 * tilt}deg) rotateY(${-17 * tilt}deg) scale(${1 - 0.1 * tilt})`,
          transformOrigin: `${MX}px ${MY}px`,
          transformStyle: "preserve-3d",
        }}
      >
        {layers.map((L) => {
          const p = L.order < 0 ? 0 : layerP(L.order);
          const pc = clamp01(p);
          const bright = L.order < 0 ? 1 - g * 0.22 : 1 - (1 - L.z / 340) * 0.28 * pc;
          return (
            <div
              key={L.key}
              style={{
                position: "absolute",
                inset: 0,
                transform: `translateZ(${L.z * p + (L.order < 0 ? 0 : 2 + (3 - L.order) * 1.5)}px)`,
                filter: `brightness(${bright})`,
              }}
            >
              <Sheet glow={0.9}>{content(L.key)}</Sheet>

            </div>
          );
        })}
      </div>
      {/* the 2D label once the mechanism faces us again */}
      <Label t={t} at={68.4} out={71.2} tx={448} ty={660} x={110} y={455} align="left" size={36} lines={["30+ BRONZE", "GEARS"]} />
      <Label t={t} at={76.1} out={79} tx={ECL_X} ty={ECL_Y} x={700} y={470} lines={["PREDICTS", "ECLIPSES"]} />
    </AbsoluteFill>
  );
};

/* ================================================================== */
/* ENDING  (b80 - b96): the five, back in 2026                          */
/* ================================================================== */
const SLOTS: { x: number; y: number; from: Pt }[] = [
  { x: 212, y: 560, from: [-420, -260] },
  { x: 540, y: 560, from: [0, -520] },
  { x: 868, y: 560, from: [420, -260] },
  { x: 376, y: 812, from: [-460, 380] },
  { x: 704, y: 812, from: [460, 380] },
];
const Icon: React.FC<{ i: number }> = ({ i }) => {
  const s = { fill: "none", stroke: C.goldHi, strokeWidth: 2.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const thin = { ...s, strokeWidth: 1.5, stroke: C.pale };
  if (i === 0)
    return (
      <>
        <path d="M 40 122 L 50 52 L 122 52 L 132 122 Z" {...s} fill={C.ink} />
        <path d="M 4 74 q 9 -7 18 0 t 18 0" {...thin} />
        <path d="M 4 94 q 9 -6 18 0 t 18 0" {...thin} />
        <path d="M 0 124 L 150 124" {...s} />
        <path d="M 66 74 l 12 -6 l 10 8 l -6 12 l -12 0 Z M 96 92 l 10 -4 l 8 8 l -8 8 l -10 -2 Z" {...thin} />
      </>
    );
  if (i === 1)
    return (
      <>
        <path d="M 66 122 L 69 40 L 81 40 L 84 122 Z" {...s} fill={C.ink} />
        <path d="M 69 40 C 60 34, 58 26, 62 22 L 88 22 C 92 26, 90 34, 81 40" {...s} />
        <path d="M 64 22 L 64 14 L 86 14 L 86 22" {...s} />
        <path d="M 54 122 L 96 122 L 96 130 L 54 130 Z" {...s} />
        <path d="M 10 130 L 140 130" {...s} />
      </>
    );
  if (i === 2)
    return (
      <>
        <path d="M 26 108 C 30 70, 52 34, 75 22 C 98 34, 120 70, 124 108" {...s} fill={C.ink} />
        <path d="M 40 108 C 44 76, 60 48, 75 38 C 90 48, 106 76, 110 108" {...thin} />
        <path d="M 4 108 L 146 108" {...s} />
        <path d="M 44 108 L 48 136 L 102 136 L 106 108" {...s} />
        <rect x={54} y={118} width={18} height={14} rx={2} fill={C.ice} fillOpacity={0.3} stroke={C.ice} strokeWidth={1.4} />
        <rect x={76} y={118} width={18} height={14} rx={2} fill={C.ice} fillOpacity={0.3} stroke={C.ice} strokeWidth={1.4} />
      </>
    );
  if (i === 3)
    return (
      <>
        <path d="M 32 30 C 30 70, 46 104, 75 110 C 104 104, 120 70, 118 30 A 43 8 0 0 1 32 30 Z" fill={C.ruby} opacity={0.9} />
        <path d="M 32 30 C 30 70, 46 104, 75 110 C 104 104, 120 70, 118 30" {...s} />
        <ellipse cx={75} cy={30} rx={43} ry={8} {...s} />
        <path d="M 66 110 L 68 124 M 84 110 L 82 124" {...s} />
        <ellipse cx={75} cy={128} rx={28} ry={6} {...s} />
        <path d="M 50 50 C 58 62, 48 78, 60 92 M 100 50 C 92 64, 104 78, 90 92" {...thin} />
      </>
    );
  return (
    <>
      <path d={gearD(68, 74, 46, 18, 7)} {...s} fill={C.bronze} fillOpacity={0.5} />
      <circle cx={68} cy={74} r={12} {...s} />
      <path d="M 68 36 L 68 62 M 68 86 L 68 112 M 30 74 L 56 74 M 80 74 L 106 74" {...thin} />
      <path d={gearD(122, 120, 18, 9, 5)} {...s} fill={C.ink} />
    </>
  );
};

const CAP_END_1: Cap = { at: 84, out: 94.5, lines: ["No electricity. No chips."] };
const CAP_END_3: Cap = { at: 89.5, out: 94.5, lines: ["Which one shocked you most?"] };

export const EndingScene: React.FC<{ t: number }> = ({ t }) => {
  const f = t * FPS;
  const out = seg(t, B(94.5), B(94.5) + F(12), E.inCubic);
  // crash-zoom of "Just genius." landing on b88 (halation-bloom demo timing)
  const IMPACT = beatF(88);
  const zIn = lerp(2.4, 0.94, E.inQuad(clamp01((f - (IMPACT - 7)) / 7)));
  const zReb = lerp(0.94, 1, E.outQuad(clamp01((f - IMPACT) / 2)));
  const gScale = f < IMPACT ? zIn : zReb;
  const gOp = clamp01((f - (IMPACT - 7)) / 3);
  const bloomS = lerp(1, 1.3, E.outCubic(clamp01((f - IMPACT) / 6)));
  const bloomO =
    f < IMPACT ? 0 : f < IMPACT + 26 ? lerp(1, 0.35, clamp01((f - IMPACT - 6) / 20)) : lerp(0.35, 0.22, E.outQuad(clamp01((f - IMPACT - 26) / 15)));
  const word = (glow: boolean) => (
    <div style={{ display: "flex", alignItems: "baseline", gap: 34, whiteSpace: "nowrap" }}>
      <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 150, letterSpacing: "-0.035em", color: glow ? C.cream : C.cream }}>Just</span>
      <span style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 400, fontSize: 180, letterSpacing: "-0.01em", color: C.goldHi }}>genius.</span>
    </div>
  );
  return (
    <AbsoluteFill style={{ opacity: 1 - out, filter: out > 0 ? `blur(${out * 10}px)` : undefined }}>
      {/* the five, flying in to their places (group shot) */}
      {SLOTS.map((s, i) => {
        const k = E.outBack(clamp01((t - B(80.1) - F(i * 3)) / F(14)));
        const appear = clamp01((t - B(80.1) - F(i * 3)) / F(5));
        if (appear <= 0) return null;
        const chipOn = seg(t, B(90.5 + i * 0.5), B(90.5 + i * 0.5) + F(8), E.outCubic);
        const pop = chipOn > 0 ? 1 + 0.18 * Math.sin(Math.PI * chipOn) : 1;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: s.x - 85,
              top: s.y - 85,
              width: 170,
              height: 230,
              transform: `translate(${s.from[0] * (1 - k)}px, ${s.from[1] * (1 - k)}px) scale(${lerp(0.4, 1.12, k)})`,
              transformOrigin: "85px 85px",
              opacity: appear,
              filter: k < 0.98 ? `blur(${(1 - Math.min(1, k)) * 8}px)` : undefined,
            }}
          >
            <svg width={170} height={230} style={{ position: "absolute", inset: 0, overflow: "visible", filter: "drop-shadow(0 0 4px rgba(214,170,90,0.5))" }}>
              <rect x={1} y={1} width={168} height={168} rx={18} fill={C.ink} fillOpacity={0.55} stroke={C.gold} strokeWidth={1.4} strokeOpacity={0.55} />
              <g transform="translate(10 10)">
                <Icon i={i} />
              </g>
              <g transform={`translate(85 206) scale(${pop})`}>
                <circle r={27} fill={chipOn > 0 ? C.goldHi : "none"} fillOpacity={chipOn} stroke={C.goldHi} strokeWidth={2} />
                <text y={12} textAnchor="middle" fontFamily={MONO} fontWeight={500} fontSize={34} fill={chipOn > 0.5 ? C.stone : C.goldHi}>
                  {i + 1}
                </text>
              </g>
            </svg>
          </div>
        );
      })}
      <Caption t={t} cap={CAP_END_1} top={1034} size={64} />
      {f >= IMPACT - 7 && (
        <>
          {f >= IMPACT && (
            <div
              style={{
                position: "absolute",
                left: 0,
                width: 1080,
                top: 1112,
                display: "flex",
                justifyContent: "center",
                transform: `scale(${bloomS})`,
                transformOrigin: "540px 90px",
                opacity: bloomO,
                filter: "blur(22px) brightness(1.8)",
              }}
            >
              {word(true)}
            </div>
          )}
          <div
            style={{
              position: "absolute",
              left: 0,
              width: 1080,
              top: 1112,
              display: "flex",
              justifyContent: "center",
              transform: `scale(${gScale})`,
              transformOrigin: "540px 90px",
              opacity: gOp,
            }}
          >
            {word(false)}
          </div>
        </>
      )}
      <Caption t={t} cap={CAP_END_3} top={1330} size={58} />
      {(() => {
        const p = seg(t, B(90.8), B(90.8) + F(14), E.outCubic);
        if (p <= 0) return null;
        return (
          <div
            style={{
              position: "absolute",
              left: 0,
              width: 1080,
              top: 1404,
              textAlign: "center",
              fontFamily: MONO,
              fontWeight: 500,
              fontSize: 40,
              letterSpacing: "0.16em",
              color: C.gold,
              opacity: p,
              transform: `translateY(${lerp(14, 0, p)}px)`,
            }}
          >
            COMMENT 1–5
          </div>
        );
      })()}
    </AbsoluteFill>
  );
};
