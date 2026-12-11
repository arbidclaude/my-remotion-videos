import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import "../premium/fonts";
import { MONO, SANS, SERIF } from "../premium/fonts";
import { Ambience, CHIP_ICONS, FilmBlur, FilmLook, Kinetic, Sparkles, TypedTags, blurSamples } from "../premium/components";
import { FPS, clamp, easeInExpo, easeInOut, easeOut, easeOutBack, easeOutExpo, lerp, prog, rand } from "../premium/lib";

/* ================================================================== */
/* V3 "On Repeat": one vinyl record carries A.K.M. Tajammur Rahman's   */
/* story. Music: Mixkit "Sounds Good" at 120 BPM, re-cut by            */
/* scripts/audio/v3_bed.py so every beat lands on 0.5 + 0.5k s.         */
/* ================================================================== */
export const V3_DURATION = 54.5;

const ORANGE = "#FF5A1F";
const CREAM = "#F7F1E7";
const INK = "#141414";
const DARK = "#0D0D0F";
const SICK = "#E5484D";
const GOLDC = "#B9850F"; // deep gold that still reads on cream
const SILVER = "#DAD5CC";

const CX = 540;
const CY = 780;
const R = 350; // record radius
const LR = 118; // label radius
const TY = 1330; // headline zone under the record

// story beats (video time)
const DARK_A = 16.1; // tape stop + zoom into the grooves
const DARK_B = 16.6;
const STOP = 22.55; // the record (and the music) stops: "But..."
const BACK = 24.5; // the drop: zoom back out, needle drop at 25.0
const RES = 32.5; // side B: the result
const END = 38.5; // the playlist
const GOLD = 42.5; // the record goes gold, framed like an award plaque
const TITLE = 50.5;

type Hobby = { at: number; name: string; title: string; cap: string; bg: string; fg: string; icon: string; size: number; tilt: number };
const HOBBIES: Hobby[] = [
  { at: 6.5, name: "FOOTBALL", title: "Football", cap: "just one match.", bg: "#13A35A", fg: "#FFFFFF", icon: "football", size: 92, tilt: -4 },
  { at: 8.0, name: "GUITAR", title: "Guitar", cap: "just one song.", bg: "#6B4BFF", fg: "#FFFFFF", icon: "guitar", size: 92, tilt: 3 },
  { at: 9.5, name: "ART", title: "Art", cap: "just one sketch.", bg: "#E8368F", fg: "#FFFFFF", icon: "art", size: 92, tilt: -3 },
  { at: 11.0, name: "ONLINE GAMES", title: "Online games", cap: "just one more game.", bg: "#1497E0", fg: "#FFFFFF", icon: "pad", size: 80, tilt: 4 },
  { at: 12.5, name: "MUSIC", title: "Music", cap: "just one more track.", bg: "#FFC531", fg: INK, icon: "note", size: 92, tilt: -2 },
];
const HOBBY_END = 14.0;

const ICON: Record<string, string> = {
  book: "M3 5c3-1 6-1 9 1v13c-3-2-6-2-9-1z M21 5c-3-1-6-1-9 1v13c3-2 6-2 9-1z",
  football: "M12 2.5a9.5 9.5 0 1 0 0.01 0z M12 7.2l3.8 2.8-1.45 4.5h-4.7L8.2 10z M12 7.2V2.6 M15.8 10l4.3-1.4 M14.35 14.5l2.7 3.7 M9.65 14.5l-2.7 3.7 M8.2 10L3.9 8.6",
  guitar:
    "M19.5 2.5l2 2 M20.5 3.5l-7.2 7.2 M13.3 10.7c-1.4-1.4-3.9-1.1-5.1.6-.5.7-.6 1.3-1.6 1.6-1.5.4-3.4 1-3.4 3.3 0 2.6 2.4 4.9 5 4.9 2.3 0 2.9-1.9 3.3-3.4.3-1 .9-1.1 1.6-1.6 1.7-1.2 2-3.7.6-5.1z M9 15h.01",
  art: "M12 3a9 9 0 1 0 0 18c1.4 0 2-.9 2-1.9 0-.9-.9-1.4-.9-2.4 0-1 .9-1.7 2-1.7h2.2A4.7 4.7 0 0 0 21 10.3C21 6.1 17 3 12 3z M7.6 11h.01 M9.8 7.4h.01 M14.4 7.4h.01 M17 10.4h.01",
  pad: CHIP_ICONS.pad,
  note: "M9 18V5l12-2v13 M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0z M21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
  heart: "M12 20.5s-7.5-4.6-9.6-9.3A5.3 5.3 0 0 1 12 6.4a5.3 5.3 0 0 1 9.6 4.8c-2.1 4.7-9.6 9.3-9.6 9.3z",
  pulse: CHIP_ICONS.pulse,
  star: "M12 2.6l2.85 6.05 6.6.8-4.86 4.57 1.25 6.53L12 17.35l-5.84 3.2 1.25-6.53L2.55 9.45l6.6-.8z",
};

/* ------------------------------------------------------------------ */
/* Record label states (the label flips like a coin at each change)    */
/* ------------------------------------------------------------------ */
type Label = { bg: string; fg: string; icon?: string; text?: string; ring: string };
const RING_A = "A.K.M. TAJAMMUR RAHMAN · SIDE A · ";
const L_STUDY: Label = { bg: CREAM, fg: INK, icon: "book", ring: RING_A };
const hobbyLabel = (h: Hobby): Label => ({ bg: h.bg, fg: h.fg, icon: h.icon, ring: RING_A });
const L_SICK: Label = { bg: "#2E2E33", fg: "#8A8A92", icon: "pulse", ring: RING_A };
const L_HEART_STUDY: Label = { bg: ORANGE, fg: CREAM, icon: "book", ring: RING_A };
const L_HEART: Label = { bg: ORANGE, fg: CREAM, icon: "heart", ring: RING_A };
const L_SIDE_B: Label = { bg: CREAM, fg: INK, text: "P3", ring: "SIDE B · RESULTS · " };
const L_LIST: Label = { bg: ORANGE, fg: CREAM, icon: "note", ring: "BEYOND THE GRADES · " };
const L_GOLD: Label = { bg: CREAM, fg: "#8A6212", icon: "star", ring: "OPLA 2026 · BEYOND THE GRADES · " };
// [time, label, flip?]  flip=false: swapped without the coin flip (hidden by a bigger move)
const LABELS: [number, Label, boolean][] = [
  [0, L_STUDY, false],
  ...HOBBIES.map((h): [number, Label, boolean] => [h.at, hobbyLabel(h), true]),
  [HOBBY_END, L_STUDY, true],
  [14.5, hobbyLabel(HOBBIES[0]), true],
  [15.0, hobbyLabel(HOBBIES[3]), true],
  [15.5, hobbyLabel(HOBBIES[1]), true],
  [16.0, hobbyLabel(HOBBIES[4]), true],
  [DARK_B, L_SICK, false],
  [BACK, L_HEART_STUDY, false],
  [26.5, L_HEART, true],
  [28.5, hobbyLabel(HOBBIES[0]), true],
  [28.625, hobbyLabel(HOBBIES[2]), true],
  [28.75, hobbyLabel(HOBBIES[3]), true],
  [28.875, hobbyLabel(HOBBIES[1]), true],
  [29.0, L_SICK, true],
  [30.5, L_HEART_STUDY, true],
  [RES + 0.225, L_SIDE_B, false], // swapped at the side flip's 90 degrees
  [END + 0.3, L_LIST, false],
  [GOLD + 0.75, L_GOLD, true], // flips as the record turns gold
];
const FLIP = 0.07;
const labelAt = (t: number): { label: Label; squash: number } => {
  let i = 0;
  for (let k = 0; k < LABELS.length; k++) if (t >= LABELS[k][0]) i = k;
  const next = LABELS[i + 1];
  // squash towards the next change (before it) and out of the current one (after it); min keeps it continuous
  let squash = 1;
  if (next && next[2]) squash = Math.min(squash, clamp((next[0] - t) / FLIP));
  if (LABELS[i][2]) squash = Math.min(squash, clamp((t - LABELS[i][0]) / FLIP));
  return { label: LABELS[i][1], squash };
};

/* ------------------------------------------------------------------ */
/* Spin: integrated angular velocity (deg/s) + record scratches         */
/* ------------------------------------------------------------------ */
const omega = (t: number) => {
  if (t < 0.5) return lerp(1400, 200, easeOut(clamp(t / 0.5)));
  if (t < DARK_A) return 200;
  if (t < 16.55) return 200 * Math.pow(clamp(1 - (t - DARK_A) / 0.45), 1.6); // tape stop (matches the audio)
  if (t < 17.0) return lerp(0, 70, (t - 16.55) / 0.45);
  if (t < STOP - 0.6) return 70; // the sick, slowed groove
  if (t < STOP) return lerp(70, 0, (t - (STOP - 0.6)) / 0.6);
  if (t < 25.0) return 0;
  if (t < 25.4) return lerp(0, 240, (t - 25.0) / 0.4);
  if (t < RES) return 240;
  if (t < GOLD + 0.6) return 200;
  return lerp(200, 60, clamp((t - GOLD - 0.6) / 1.2)); // framed: a slow, proud spin
};
const ANG_RATE = 600;
const ANG: number[] = (() => {
  const out = [0];
  let a = 0;
  for (let i = 1; i <= Math.ceil(V3_DURATION * ANG_RATE) + 1; i++) {
    a += omega((i - 0.5) / ANG_RATE) / ANG_RATE;
    out.push(a);
  }
  return out;
})();
const SCRATCHES: [number, number][] = [
  ...HOBBIES.map((h): [number, number] => [h.at, 130]),
  [14.5, 55],
  [15.0, 55],
  [15.5, 55],
  [28.5, 70],
];
const scratchOffset = (t: number) => {
  let d = 0;
  for (const [h, amp] of SCRATCHES) {
    const u = (t - (h - 0.06)) / 0.42;
    if (u > 0 && u < 1) d += -amp * Math.sin(2 * Math.PI * u) * (1 - u);
  }
  return d;
};
const angleAt = (t: number) => {
  const x = clamp(t, 0, V3_DURATION) * ANG_RATE;
  const i = Math.floor(x);
  return lerp(ANG[i], ANG[Math.min(i + 1, ANG.length - 1)], x - i) + scratchOffset(t);
};

/* ------------------------------------------------------------------ */
/* Turntable camera: where the record sits and how big it is           */
/* ------------------------------------------------------------------ */
const F_ZOOM = { x: -230, y: 0 }; // groove point the camera dives into (record space)
const ZS = 7; // at 7x only grooves fill the frame (label and rim stay out of view)
const zoomed = (e: number) => {
  const s = Math.exp(Math.log(ZS) * e);
  const px = lerp(CX + F_ZOOM.x, 540, e);
  const py = lerp(CY + F_ZOOM.y, 960, e);
  return { x: px - F_ZOOM.x * s, y: py - F_ZOOM.y * s, s };
};
const RES_POS = { x: 540, y: 640, s: 0.72 };
const ART_POS = { x: 205, y: 434, s: 0.16 }; // album art in the playlist card
const GOLD_POS = { x: 540, y: 560, s: 0.6 }; // inside the award frame
const FRAME = { x: 270, y: 300, w: 540, h: 650 };
const camAt = (t: number) => {
  if (t < 0.5) {
    const e = easeOutExpo(clamp(t / 0.5));
    return { x: CX, y: CY + (1 - e) * 120, s: lerp(2.3, 1, e) };
  }
  if (t < BACK) {
    const e = prog(t, DARK_A, DARK_B, easeInExpo);
    const c = zoomed(e);
    if (t > DARK_B) c.s *= 1 + 0.025 * Math.sin((t - DARK_B) * 2.4); // woozy breathing while sick
    return c;
  }
  if (t < RES) return zoomed(1 - prog(t, BACK, BACK + 0.5, easeOutExpo));
  const mv = (a: { x: number; y: number; s: number }, b: { x: number; y: number; s: number }, k: number) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), s: Math.exp(lerp(Math.log(a.s), Math.log(b.s), k)) });
  const base = { x: CX, y: CY, s: 1 };
  if (t < END) return mv(base, RES_POS, prog(t, RES + 0.15, RES + 0.7, easeInOut));
  if (t < GOLD) return mv(RES_POS, ART_POS, prog(t, END, END + 0.55, easeInOut));
  return mv(ART_POS, GOLD_POS, prog(t, GOLD, GOLD + 0.6, easeInOut));
};
// tone arm: 0 = playing; positive = swung out off the record
const armAt = (t: number) => {
  if (t < 0.5) return lerp(26, 0, prog(t, 0.12, 0.5, easeInOut));
  if (t < STOP) return 0;
  if (t < BACK + 0.25) return lerp(0, 14, prog(t, STOP, STOP + 0.45, easeInOut));
  if (t < 25.0) return lerp(14, 0, prog(t, BACK + 0.25, 25.0, easeInOut));
  return 0;
};
const armJitter = (t: number) => {
  let j = 0;
  for (const [h] of SCRATCHES) if (t > h - 0.06 && t < h + 0.4) j += 1.6 * Math.sin((t - h) * 70) * (1 - (t - h + 0.06) / 0.46);
  return j;
};

/* ------------------------------------------------------------------ */
/* Backgrounds + text colour per section                                */
/* ------------------------------------------------------------------ */
const textOn = (t: number) => (t >= DARK_B && t < BACK ? CREAM : INK);
const Backdrop: React.FC<{ t: number }> = ({ t }) => {
  const base = t < DARK_B ? ORANGE : t < BACK ? DARK : CREAM;
  const wipe = (at: number, color: string, from: { x: number; y: number }) => {
    if (t < at) return null;
    const r = 2300 * prog(t, at, at + 0.55, easeInOut);
    return <AbsoluteFill style={{ background: color, clipPath: `circle(${r}px at ${from.x}px ${from.y}px)` }} />;
  };
  return (
    <AbsoluteFill style={{ background: base }}>
      {t < END + 0.6 && wipe(RES, ORANGE, { x: CX, y: CY })}
      {wipe(END, CREAM, { x: RES_POS.x, y: RES_POS.y })}
      {/* soft light so the flat colour feels lit, not printed */}
      <AbsoluteFill style={{ background: "radial-gradient(90% 60% at 50% 38%, rgba(255,255,255,0.16) 0%, transparent 70%)" }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* The record                                                           */
/* ------------------------------------------------------------------ */
const GROOVES = new Array(60).fill(0).map((_, i) => ({ r: 128 + i * 3.62, o: 0.022 + rand(i * 3.7) * 0.03 }));
const TRACK_GAPS = [184, 246, 304];
const DUST = new Array(9).fill(0).map((_, i) => ({ r: 150 + rand(i * 5.1) * 180, a: rand(i * 2.3) * 360, len: 8 + rand(i * 7.7) * 22 }));
const LabelArt: React.FC<{ label: Label }> = ({ label }) => (
  <g>
    <circle r={LR} fill={label.bg} />
    <circle r={LR - 9} fill="none" stroke={label.fg} strokeOpacity={0.22} strokeWidth={1.5} />
    <text fontFamily="JetBrains Mono" fontSize={14.5} letterSpacing={2.6} fill={label.fg} fillOpacity={0.8}>
      <textPath href="#v3ring">{label.ring.repeat(3)}</textPath>
    </text>
    {label.icon && (
      <svg x={-34} y={-34} width={68} height={68} viewBox="0 0 24 24" fill="none" stroke={label.fg} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" overflow="visible">
        <path d={ICON[label.icon]} />
      </svg>
    )}
    <circle r={7} fill="#0B0B0D" />
  </g>
);
const Turntable: React.FC<{ t: number }> = ({ t }) => {
  const c = camAt(t);
  const a = angleAt(t);
  const { label, squash } = labelAt(t);
  const flip = 180 * prog(t, RES, RES + 0.45, easeInOut); // side A -> side B
  const armOp = 1 - prog(t, END, END + 0.3);
  const gold = prog(t, GOLD + 0.45, GOLD + 1.05, easeInOut);
  const sweep = prog(t, GOLD + 0.45, GOLD + 1.25, easeInOut);
  const PV = { x: 408, y: -360 };
  const ND = { x: 263, y: -123 };
  const armRot = armAt(t) + armJitter(t);
  const headAng = (Math.atan2(ND.y - PV.y, ND.x - PV.x) * 180) / Math.PI - 90;
  return (
    <div style={{ position: "absolute", left: c.x, top: c.y, width: 0, height: 0, transform: `scale(${c.s})` }}>
      {/* drop shadow (never rotates) */}
      <div style={{ position: "absolute", left: -R, top: -R, width: 2 * R, height: 2 * R, borderRadius: "50%", boxShadow: "0 50px 110px rgba(60,20,0,0.38), 0 12px 30px rgba(60,20,0,0.25)" }} />
      <div style={{ position: "absolute", left: -R, top: -R, width: 2 * R, height: 2 * R, transform: `perspective(1600px) rotateY(${flip}deg)` }}>
        <svg width={2 * R} height={2 * R} viewBox={`${-R} ${-R} ${2 * R} ${2 * R}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <radialGradient id="v3vinyl" cx="0" cy="0" r={R} gradientUnits="userSpaceOnUse">
              <stop offset="0.3" stopColor="#202024" />
              <stop offset="1" stopColor="#0A0A0C" />
            </radialGradient>
            <path id="v3ring" d="M 0 -93 A 93 93 0 1 1 -0.01 -93" />
          </defs>
          <circle r={R} fill="url(#v3vinyl)" />
          <g transform={`rotate(${a})`}>
            {GROOVES.map((g, i) => (
              <circle key={i} r={g.r} fill="none" stroke="#FFFFFF" strokeOpacity={g.o} strokeWidth={1.2} />
            ))}
            {TRACK_GAPS.map((r) => (
              <circle key={r} r={r} fill="none" stroke="#000000" strokeOpacity={0.55} strokeWidth={4} />
            ))}
            {DUST.map((d, i) => {
              const a0 = (d.a * Math.PI) / 180;
              const a1 = a0 + d.len / d.r;
              return <path key={i} d={`M ${d.r * Math.cos(a0)} ${d.r * Math.sin(a0)} A ${d.r} ${d.r} 0 0 1 ${d.r * Math.cos(a1)} ${d.r * Math.sin(a1)}`} stroke="#FFFFFF" strokeOpacity={0.16} strokeWidth={1.4} fill="none" />;
            })}
          </g>
          <g transform={`scale(${(flip > 90 ? -1 : 1) * squash}, 1)`}>
            <g transform={`rotate(${a})`}>
              <LabelArt label={label} />
            </g>
            {label.text && (
              <text textAnchor="middle" y={23} fontFamily="Inter" fontWeight={800} fontSize={64} letterSpacing={-2} fill={label.fg}>
                {label.text}
              </text>
            )}
          </g>
          {gold > 0.001 && (
            <g opacity={gold}>
              <defs>
                <radialGradient id="v3gold" cx="0" cy="0" r={R} gradientUnits="userSpaceOnUse">
                  <stop offset="0.3" stopColor="#F3D27A" />
                  <stop offset="0.72" stopColor="#D6A536" />
                  <stop offset="1" stopColor="#A9761A" />
                </radialGradient>
              </defs>
              <circle r={R} fill="url(#v3gold)" />
              <g transform={`rotate(${a})`}>
                {GROOVES.map((g, i) => (
                  <circle key={i} r={g.r} fill="none" stroke="#7A5208" strokeOpacity={g.o * 3.2} strokeWidth={1.2} />
                ))}
                {TRACK_GAPS.map((r) => (
                  <circle key={r} r={r} fill="none" stroke="#8A5E0C" strokeOpacity={0.55} strokeWidth={4} />
                ))}
              </g>
              <g transform={`scale(${squash}, 1)`}>
                <g transform={`rotate(${a})`}>
                  <LabelArt label={label} />
                </g>
              </g>
            </g>
          )}
          <circle r={R - 1.5} fill="none" stroke={gold > 0.5 ? "#B07F1C" : "#34343A"} strokeWidth={3} />
        </svg>
        {sweep > 0 && sweep < 1 && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              background: `linear-gradient(115deg, transparent ${sweep * 170 - 55}%, rgba(255,250,225,0.85) ${sweep * 170 - 35}%, transparent ${sweep * 170 - 15}%)`,
            }}
          />
        )}
        {/* specular sheen: fixed to the light, not to the record */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            background: "conic-gradient(from 300deg, transparent 0deg, rgba(255,255,255,0.13) 22deg, transparent 52deg, transparent 180deg, rgba(255,255,255,0.08) 204deg, transparent 236deg)",
            WebkitMaskImage: `radial-gradient(circle, transparent 0 ${LR + 1}px, black ${LR + 4}px)`,
            maskImage: `radial-gradient(circle, transparent 0 ${LR + 1}px, black ${LR + 4}px)`,
          }}
        />
      </div>
      {/* tone arm */}
      <svg width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: clamp(armOp), filter: "drop-shadow(0 18px 18px rgba(40,10,0,0.35))" }}>
        <g transform={`rotate(${armRot} ${PV.x} ${PV.y})`}>
          <rect x={PV.x - 14} y={PV.y - 92} width={28} height={58} rx={8} fill="#2A2A2E" />
          <line x1={PV.x} y1={PV.y} x2={ND.x} y2={ND.y} stroke={SILVER} strokeWidth={12} strokeLinecap="round" />
          <g transform={`translate(${ND.x} ${ND.y}) rotate(${headAng})`}>
            <rect x={-17} y={-4} width={34} height={44} rx={6} fill="#26262A" />
            <rect x={-3} y={34} width={6} height={10} rx={2} fill={SILVER} />
          </g>
        </g>
        <circle cx={PV.x} cy={PV.y} r={42} fill="#26262A" />
        <circle cx={PV.x} cy={PV.y} r={24} fill={SILVER} />
        <circle cx={PV.x} cy={PV.y} r={8} fill="#26262A" />
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* "Now playing" bar: the thread at the top of the frame                */
/* ------------------------------------------------------------------ */
const trackName = (t: number) => {
  const { label } = labelAt(t);
  if (t >= RES) return "Results";
  if (label === L_SICK) return "Headaches";
  if (label === L_HEART) return "Study (with heart)";
  const h = HOBBIES.find((x) => x.bg === label.bg);
  return h ? h.title : "Study";
};
const NowPlaying: React.FC<{ t: number }> = ({ t }) => {
  if (t < 0.6 || t > END) return null;
  const col = textOn(t);
  const op = prog(t, 0.6, 1.0, easeOutExpo) * (1 - prog(t, END - 0.45, END - 0.1)) * (t > DARK_A && t < DARK_B + 0.3 ? 1 - prog(t, DARK_A, DARK_A + 0.2) + prog(t, DARK_B, DARK_B + 0.3) : 1);
  const p = clamp(t / END);
  const sec = Math.floor(t);
  const paused = t >= STOP && t < 25.0;
  return (
    <div style={{ position: "absolute", left: 110, top: 232, width: 860, opacity: op, color: col }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
        <span style={{ fontFamily: MONO, fontSize: 25, letterSpacing: 4, opacity: 0.62 }}>{paused ? "PAUSED" : "NOW PLAYING"}</span>
        <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 37, letterSpacing: "-0.01em" }}>{trackName(t)}</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 25, letterSpacing: 2, opacity: 0.62 }}>
          0:{String(sec).padStart(2, "0")}
        </span>
      </div>
      <div style={{ marginTop: 14, height: 4, borderRadius: 2, background: `${col}2E`, position: "relative" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 860 * p, height: 4, borderRadius: 2, background: col }} />
        <div style={{ position: "absolute", left: 860 * p - 7, top: -5, width: 14, height: 14, borderRadius: 7, background: col }} />
      </div>
    </div>
  );
};

/* sound captions, as a joke on subtitles: "[ record scratch ]" */
const TAGS: [number, string][] = [
  [0.5, "needle drop"],
  ...HOBBIES.map((h): [number, string] => [h.at, "record scratch"]),
  [STOP, "record stops"],
  [25.0, "needle drop"],
];
const SoundTag: React.FC<{ t: number }> = ({ t }) => (
  <>
    {TAGS.map(([at, txt], i) => {
      if (t < at || t > at + 0.85) return null;
      const p = prog(t, at, at + 0.22, easeOutBack);
      const o = 1 - prog(t, at + 0.6, at + 0.85);
      const dark = at >= DARK_B && at < BACK;
      const onCream = at >= BACK;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: dark ? 540 : 700,
            top: dark ? 1520 : 452,
            transform: `translate(-50%, -50%) rotate(${i % 2 ? 4 : -4}deg) scale(${lerp(0.6, 1, p)})`,
            opacity: clamp(p * 2) * o,
            padding: "8px 18px",
            borderRadius: 10,
            background: dark ? "rgba(255,255,255,0.08)" : onCream ? INK : CREAM,
            color: dark || onCream ? CREAM : INK,
            fontFamily: MONO,
            fontSize: 26,
            letterSpacing: 1,
            whiteSpace: "nowrap",
            boxShadow: dark ? undefined : "0 10px 24px rgba(60,20,0,0.22)",
          }}
        >
          [ {txt} ]
        </div>
      );
    })}
  </>
);

/* ------------------------------------------------------------------ */
/* The hijacks: a sticker slaps on for every distraction               */
/* ------------------------------------------------------------------ */
const Hijacks: React.FC<{ t: number }> = ({ t }) => {
  if (t < HOBBIES[0].at - 0.05 || t > HOBBY_END + 0.3) return null;
  return (
    <>
      {HOBBIES.map((h, i) => {
        const end = i < HOBBIES.length - 1 ? HOBBIES[i + 1].at : HOBBY_END;
        if (t < h.at || t > end + 0.2) return null;
        const pin = prog(t, h.at, h.at + 0.3, easeOutBack);
        const out = prog(t, end - 0.1, end + 0.12, easeInExpo);
        const cap = prog(t, h.at + 0.12, h.at + 0.6, easeOutExpo);
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: "absolute",
                left: 540 - out * 160,
                top: 1262,
                transform: `translate(-50%, -50%) rotate(${h.tilt * pin}deg) scale(${lerp(0.35, 1, pin)})`,
                opacity: clamp(pin * 2) * (1 - out),
                display: "flex",
                alignItems: "center",
                gap: 22,
                padding: "16px 40px 16px 30px",
                borderRadius: 30,
                background: h.bg,
                color: h.fg,
                fontFamily: SANS,
                fontWeight: 800,
                fontSize: h.size,
                letterSpacing: "-0.035em",
                lineHeight: 1.1,
                whiteSpace: "nowrap",
                boxShadow: "0 24px 50px rgba(60,20,0,0.28), 0 6px 14px rgba(60,20,0,0.18)",
              }}
            >
              <svg width={h.size * 0.9} height={h.size * 0.9} viewBox="0 0 24 24" fill="none" stroke={h.fg} strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round">
                <path d={ICON[h.icon]} />
              </svg>
              {h.name}
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 1398,
                textAlign: "center",
                transform: `translate(${-out * 160}px, ${(1 - cap) * 40 - 50}px)`,
                opacity: cap * (1 - out),
                filter: cap < 0.95 ? `blur(${(1 - cap) * 6}px)` : undefined,
                fontFamily: SERIF,
                fontStyle: "italic",
                fontSize: 84,
                color: INK,
                letterSpacing: "-0.01em",
              }}
            >
              {h.cap}
            </div>
          </React.Fragment>
        );
      })}
    </>
  );
};

/* "Constantly shifting." where the word itself can't sit still */
const Shifting: React.FC<{ t: number }> = ({ t }) => {
  if (t < 14.45 || t > 16.3) return null;
  const p = prog(t, 14.5, 15.1, easeOutExpo);
  const e = prog(t, 15.95, 16.25, easeInExpo);
  const steps = [0, 26, -22, 18, -14, 24, -20, 10];
  const j = t < 14.6 ? 0 : steps[Math.floor((t - 14.5) * 8) % steps.length] * (1 - e);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: TY + 52, transform: `translateY(-50%) translateY(${(1 - p) * 80 - e * 80}px)`, opacity: clamp(p * 1.6) * (1 - e), textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 92, letterSpacing: "-0.035em", lineHeight: 1.1, color: INK, whiteSpace: "nowrap" }}>
      Constantly <span style={{ display: "inline-block", color: "#FFFFFF", transform: `translateX(${j}px)`, textShadow: "0 8px 24px rgba(60,20,0,0.25)" }}>shifting.</span>
    </div>
  );
};

/* the sick part: slow throbs out of the grooves */
const Throb: React.FC<{ t: number }> = ({ t }) => {
  if (t < DARK_B || t > STOP + 1.2) return null;
  const pulses = [17.0, 18.0, 19.0, 20.0, 21.0, 22.0, 23.6];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {pulses.map((at, i) => {
        if (t < at || t > at + 1.4) return null;
        const p = easeOutExpo(clamp((t - at) / 1.4));
        const r = 80 + p * 900;
        return <div key={i} style={{ position: "absolute", left: 540 - r, top: 960 - r, width: 2 * r, height: 2 * r, borderRadius: "50%", border: `3px solid ${SICK}`, opacity: (1 - p) * 0.45 }} />;
      })}
      {pulses.map((at, i) => {
        if (t < at || t > at + 0.9) return null;
        const k = Math.exp(-(t - at) * 4.5);
        return <AbsoluteFill key={`v${i}`} style={{ boxShadow: `inset 0 0 280px rgba(229,72,77,${0.38 * k})` }} />;
      })}
    </AbsoluteFill>
  );
};

/* "with my heart": a heartbeat line runs under the record */
const ECG_A = 26.4;
const ECG_B = 28.45;
const ECG = (() => {
  const pts: string[] = [];
  for (let x = 40; x <= 1040; x += 4) {
    const k = (x - 40) / 200; // one beat every 200 px
    const ph = k - Math.floor(k);
    let y = 0;
    if (ph > 0.42 && ph < 0.47) y = -10 * Math.sin(((ph - 0.42) / 0.05) * Math.PI);
    else if (ph > 0.5 && ph < 0.53) y = 14 * ((ph - 0.5) / 0.03);
    else if (ph >= 0.53 && ph < 0.57) y = lerp(14, -62, (ph - 0.53) / 0.04);
    else if (ph >= 0.57 && ph < 0.61) y = lerp(-62, 26, (ph - 0.57) / 0.04);
    else if (ph >= 0.61 && ph < 0.64) y = lerp(30, 0, (ph - 0.61) / 0.03);
    else if (ph > 0.72 && ph < 0.84) y = -16 * Math.sin(((ph - 0.72) / 0.12) * Math.PI);
    pts.push(`${x === 40 ? "M" : "L"}${x},${(1200 + y).toFixed(1)}`);
  }
  return pts.join(" ");
})();
const Heartline: React.FC<{ t: number }> = ({ t }) => {
  if (t < ECG_A || t > ECG_B) return null;
  const d = prog(t, ECG_A, ECG_A + 1.1, easeInOut);
  const o = 1 - prog(t, ECG_B - 0.3, ECG_B);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: o }}>
      <path d={ECG} fill="none" stroke={ORANGE} strokeOpacity={0.25} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${d} 1`} />
      <path d={ECG} fill="none" stroke={ORANGE} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${d} 1`} />
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* Side B: the result                                                   */
/* ------------------------------------------------------------------ */
const P3_AT = 33.0;
const Result: React.FC<{ t: number }> = ({ t }) => {
  if (t < P3_AT - 0.05 || t > END + 0.4) return null;
  const pin = prog(t, P3_AT, P3_AT + 0.4, easeOutExpo);
  const out = prog(t, END - 0.2, END + 0.25, easeInExpo);
  const discIn = (i: number) => prog(t, 33.25 + i * 0.06, 33.55 + i * 0.06, easeOutBack);
  const lit = (i: number) => (i < 3 ? prog(t, 33.5 + i * 0.5, 33.75 + i * 0.5, easeOutBack) : 0);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - out, filter: out ? `blur(${out * 10}px)` : undefined }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1132,
          textAlign: "center",
          transform: `translateY(-50%) scale(${lerp(1.5, 1, pin)})`,
          opacity: clamp(pin * 1.8),
          filter: pin < 0.95 ? `blur(${(1 - pin) * 14}px)` : undefined,
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 240,
          letterSpacing: "-0.05em",
          lineHeight: 1,
          color: INK,
          textShadow: "0 18px 40px rgba(60,20,0,0.18)",
        }}
      >
        P3
      </div>
      {/* 3 out of 4: four little records, three light up */}
      {[0, 1, 2, 3].map((i) => {
        const x = 540 + (i - 1.5) * 128;
        const s = discIn(i);
        const l = lit(i);
        const spin = (t - 33) * 260 + i * 40;
        return (
          <div key={i} style={{ position: "absolute", left: x - 46, top: 1322 - 46, width: 92, height: 92, transform: `scale(${s * (1 + 0.12 * clamp(l))})`, opacity: clamp(s * 2) * (i < 3 ? 1 : 0.55), filter: i < 3 && l > 0.05 ? `drop-shadow(0 0 ${14 * clamp(l)}px rgba(255,255,255,0.7))` : undefined }}>
            <svg width={92} height={92} viewBox="-46 -46 92 92">
              <circle r={46} fill="#141416" />
              {[22, 28, 34, 40].map((r) => (
                <circle key={r} r={r} fill="none" stroke="#FFFFFF" strokeOpacity={0.07} />
              ))}
              <g transform={`rotate(${spin})`}>
                <circle r={21} fill={i < 3 ? CREAM : "#3A3A40"} opacity={i < 3 ? 0.2 + 0.8 * clamp(l) : 1} />
                <rect x={-1.5} y={-15} width={3} height={7} rx={1.5} fill={INK} opacity={i < 3 ? clamp(l) * 0.6 : 0} />
              </g>
              <circle r={3} fill="#0B0B0D" />
            </svg>
          </div>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* The playlist: everything plays at once now                           */
/* ------------------------------------------------------------------ */
const TRACKS: [string, string][] = [...HOBBIES.map((h): [string, string] => [h.title, h.bg]), ["Study", ORANGE]];
const CARD = { left: 110, top: 330, w: 860, rowH: 92, head: 160 };
const Playlist: React.FC<{ t: number }> = ({ t }) => {
  if (t < END + 0.1 || t > GOLD + 0.5) return null;
  const inP = prog(t, END + 0.15, END + 0.6, easeOutExpo);
  const out = prog(t, GOLD - 0.1, GOLD + 0.3, easeInExpo);
  const h = CARD.head + TRACKS.length * CARD.rowH + 30;
  return (
    <div
      style={{
        position: "absolute",
        left: CARD.left,
        top: CARD.top,
        width: CARD.w,
        height: h,
        borderRadius: 40,
        background: "rgba(255,255,255,0.94)",
        boxShadow: "0 40px 90px rgba(90,60,25,0.16), 0 8px 22px rgba(90,60,25,0.08)",
        opacity: inP * (1 - out),
        transform: `translateY(${(1 - inP) * 30}px) scale(${lerp(0.96, 1, inP) * lerp(1, 0.96, out)})`,
      }}
    >
      <div style={{ position: "absolute", left: 190, top: 50 }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, letterSpacing: "-0.03em", color: INK }}>Beyond the Grades</div>
        <div style={{ fontFamily: MONO, fontSize: 21, letterSpacing: 3, color: "#8A847A", marginTop: 6 }}>PLAYLIST · {TRACKS.length} TRACKS · ALL ON</div>
      </div>
      {TRACKS.map(([name, col], i) => {
        const rp = prog(t, END + 0.4 + i * 0.22, END + 0.8 + i * 0.22, easeOutExpo);
        const y = CARD.head + i * CARD.rowH;
        return (
          <div key={i} style={{ position: "absolute", left: 44, right: 44, top: y, height: CARD.rowH, display: "flex", alignItems: "center", gap: 26, opacity: rp, transform: `translateX(${(1 - rp) * 40}px)`, borderTop: i ? "1.5px solid rgba(60,45,30,0.07)" : undefined }}>
            <span style={{ fontFamily: MONO, fontSize: 24, color: "#A39C90", width: 40 }}>{String(i + 1).padStart(2, "0")}</span>
            <svg width={46} height={46} viewBox="-23 -23 46 46">
              <circle r={23} fill="#151517" />
              <g transform={`rotate(${(t - END) * 300 + i * 50})`}>
                <circle r={9} fill={col} />
                <rect x={-1} y={-8} width={2} height={5} fill="#FFFFFF" opacity={0.7} />
              </g>
            </svg>
            <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 40, letterSpacing: "-0.02em", color: INK }}>{name}</span>
            <div style={{ marginLeft: "auto", display: "flex", alignItems: "flex-end", gap: 5, height: 34 }}>
              {[0, 1, 2, 3].map((k) => {
                const hgt = 8 + 26 * Math.abs(Math.sin(t * (5 + k * 1.7) + i * 1.3 + k));
                return <div key={k} style={{ width: 7, height: hgt * rp, borderRadius: 3, background: col }} />;
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* The gold record award: a frame draws on around it, with a plate      */
/* ------------------------------------------------------------------ */
const AwardFrame: React.FC<{ t: number }> = ({ t }) => {
  if (t < GOLD + 0.15) return null;
  const d = prog(t, GOLD + 0.2, GOLD + 0.9, easeInOut);
  const mat = prog(t, GOLD + 0.55, GOLD + 1.0, easeOut);
  const plate = prog(t, GOLD + 1.0, GOLD + 1.5, easeOutExpo);
  const { x, y, w, h } = FRAME;
  const per = 2 * (w + h);
  return (
    <>
      {/* warm glow behind the award */}
      <div style={{ position: "absolute", left: x - 260, top: y - 200, width: w + 520, height: h + 400, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(233,180,60,0.30), transparent)", opacity: mat }} />
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 18, background: "#F4EBD9", boxShadow: "0 40px 90px rgba(90,60,25,0.22), inset 0 0 0 1px rgba(90,60,25,0.08)", opacity: mat }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <rect x={x} y={y} width={w} height={h} rx={18} fill="none" stroke="#3B2617" strokeWidth={22} strokeDasharray={`${per * d} ${per}`} />
        <rect x={x + 14} y={y + 14} width={w - 28} height={h - 28} rx={8} fill="none" stroke="#C9A24A" strokeOpacity={0.7 * mat} strokeWidth={2} />
      </svg>
      <div
        style={{
          position: "absolute",
          left: x + 36,
          top: y + h - 128,
          width: w - 72,
          height: 88,
          borderRadius: 8,
          background: "linear-gradient(180deg, #E9C66E, #C2922C)",
          boxShadow: "0 6px 14px rgba(90,60,25,0.25), inset 0 1px 0 rgba(255,255,255,0.6)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 4,
          opacity: plate,
          transform: `translateY(${(1 - plate) * 16}px)`,
          color: "#4A3208",
          fontFamily: MONO,
          letterSpacing: 1.2,
        }}
      >
        <div style={{ fontSize: 20, fontWeight: 500 }}>OUTSTANDING PEARSON LEARNER AWARDS</div>
        <div style={{ fontSize: 16, opacity: 0.8, letterSpacing: 2 }}>2026 · BEYOND THE GRADES</div>
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* Screen-level punch on the big hits                                   */
/* ------------------------------------------------------------------ */
const KICKS: [number, number][] = [
  [0.5, 0.02],
  ...HOBBIES.map((h): [number, number] => [h.at, 0.018]),
  [BACK, 0.045],
  [25.0, 0.015],
  [28.5, 0.015],
  [29.0, 0.015],
  [30.5, 0.025],
  [P3_AT, 0.035],
  [GOLD + 0.75, 0.025],
  [TITLE + 0.25, 0.015],
];
const kick = (t: number) => KICKS.reduce((k, [a, amp]) => (t >= a && t < a + 0.8 ? k + amp * Math.exp(-(t - a) * 7) : k), 0);
const shake = (t: number) => {
  let x = 0;
  for (const [h] of SCRATCHES) if (t > h && t < h + 0.25) x += 7 * Math.exp(-(t - h) * 14) * Math.sin((t - h) * 95);
  return x;
};

/* fast moves rendered with real sub-frame motion blur: [start, end, samples] */
const BLUR_WINDOWS: number[][] = [
  [0, 0.62, 10],
  ...HOBBIES.map((h) => [h.at - 0.08, h.at + 0.42, 6]),
  [HOBBY_END - 0.12, HOBBY_END + 0.15, 6],
  [14.42, 16.0, 4],
  [DARK_A - 0.05, DARK_B + 0.05, 14],
  [BACK - 0.05, BACK + 0.55, 14],
  [RES - 0.02, RES + 0.75, 6],
  [P3_AT - 0.02, P3_AT + 0.4, 6],
  [END - 0.05, END + 0.6, 6],
  [GOLD - 0.12, GOLD + 0.65, 6],
];

/* ================================================================== */
const V3Scene: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const k = 1 + kick(t);
  return (
    <AbsoluteFill>
      <Backdrop t={t} />
      {(t < DARK_A || t >= BACK + 0.5) && <Ambience t={t} tint={ORANGE} strength={0.45} />}
      <AbsoluteFill style={{ transform: `translateX(${shake(t)}px) scale(${k})`, transformOrigin: "540px 900px" }}>
        <Playlist t={t} />
        <AwardFrame t={t} />
        <Turntable t={t} />
        <Throb t={t} />
        <NowPlaying t={t} />
        <SoundTag t={t} />
        {/* side A: the hook */}
        <Kinetic t={t} text="My brain|never played|~one~ ~song~ at a time." inAt={0.75} outAt={3.95} accent="#FFFFFF" y={TY} size={88} />
        <Kinetic t={t} text="Every time I hit play|on ~study…~" inAt={4.55} outAt={6.02} accent="#FFFFFF" y={TY} size={80} />
        <Hijacks t={t} />
        <Kinetic t={t} text="My focus?" inAt={14.0} outAt={15.95} accent="#FFFFFF" y={TY - 52} size={92} />
        <Shifting t={t} />
        {/* the sick part */}
        <Kinetic t={t} text="Then I got|~really~ sick." inAt={16.85} outAt={19.5} accent={SICK} color={CREAM} y={960} size={100} weight={800} />
        <Kinetic t={t} text="Filled with|~headaches.~" inAt={19.75} outAt={22.3} accent={SICK} color={CREAM} y={960} size={96} weight={800} mode="focus" />
        <Kinetic t={t} text="But…" inAt={22.75} outAt={24.0} accent={SICK} color={CREAM} y={960} size={170} weight={800} />
        {/* the comeback */}
        <Kinetic t={t} text="I still studied" inAt={25.0} outAt={27.95} accent={ORANGE} y={TY - 52} size={96} weight={800} />
        <Kinetic t={t} text="with my ~heart.~" inAt={26.5} outAt={27.98} accent={ORANGE} y={TY + 58} size={96} weight={800} />
        <Heartline t={t} />
        <Kinetic t={t} text="Distracted." inAt={28.5} outAt={30.25} accent={SICK} y={TY - 56} size={112} weight={800} />
        <Kinetic t={t} text="*Sick.*" inAt={29.0} outAt={30.25} accent={SICK} y={TY + 64} size={112} weight={800} />
        <Kinetic t={t} text="Still worked ~hard.~" inAt={30.55} outAt={32.25} accent={ORANGE} y={TY} size={100} weight={800} />
        {/* side B: the result */}
        <Result t={t} />
        <Kinetic t={t} text="in *3 out of 4* subjects." inAt={35.0} outAt={38.25} accent="#FFFFFF" y={1458} size={64} />
        {/* the playlist + title */}
        <Kinetic t={t} text="Life was never|~one track.~" inAt={40.55} outAt={42.3} accent={ORANGE} y={TY} size={100} weight={800} />
        {/* gold: the award, then the push to the viewer */}
        <Kinetic t={t} text="Every gold record|has a ~side~ ~A.~" inAt={GOLD + 0.8} outAt={GOLD + 2.2} accent={GOLDC} y={1200} size={96} weight={800} />
        <Kinetic t={t} text="This year,|~mine~ went gold." inAt={GOLD + 2.7} outAt={GOLD + 3.95} accent={GOLDC} y={1200} size={96} weight={800} />
        <Kinetic t={t} text="Whatever's playing|in your life,|~keep~ ~going.~" inAt={GOLD + 4.4} outAt={GOLD + 5.95} accent={ORANGE} y={1200} size={88} />
        <Kinetic t={t} text="Your record could|go ~gold~ next." inAt={GOLD + 6.45} outAt={TITLE - 0.3} accent={GOLDC} y={1200} size={96} weight={800} />
        <Kinetic t={t} text="Beyond the|~Grades.~" inAt={TITLE + 0.25} outAt={99} accent={ORANGE} y={1150} size={130} weight={800} />
        <TypedTags t={t} at={TITLE + 1.1} lines={["#OPLA2026  #BeyondTheGrades", "#PearsonLearnerCreator"]} y={1352} accent={ORANGE} size={32} />
      </AbsoluteFill>
      <Sparkles t={t} at={P3_AT + 0.1} x={540} y={1120} color="#FFFFFF" n={12} spread={260} seed={3} />
      <Sparkles t={t} at={GOLD + 1.0} x={540} y={560} color="#E9B43C" n={14} spread={300} seed={8} />
      <Sparkles t={t} at={TITLE + 0.6} x={760} y={1225} color={ORANGE} n={10} spread={200} seed={9} />
    </AbsoluteFill>
  );
};

export const V3: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ background: ORANGE }}>
      <Audio src={staticFile("audio/mix-v3.wav")} />
      <FilmBlur samples={blurSamples(t, BLUR_WINDOWS)}>
        <V3Scene />
      </FilmBlur>
      <FilmLook grain={0.06} vignette={0.14} />
    </AbsoluteFill>
  );
};
