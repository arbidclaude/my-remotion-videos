import React from "react";
import { AbsoluteFill } from "remotion";
import { SANS, SANS_VAR, SERIF, SERIF_TEXT } from "../premium/fonts";
import { Cursor, Kinetic } from "../premium/components";
import { clamp, easeInOut, easeOut, easeOutBack, easeOutExpo, lerp, mixColor, prog, rand } from "../premium/lib";
import { C, P, PROMPT, PROMPT_SP60, PROMPT_W60, T } from "./theme";

/* ------------------------------------------------------------------ */
/* The spark: our own orange starburst (12 rounded rays + a core).      */
/* `amp` = how much the rays breathe while thinking, `rot` in degrees.  */
/* ------------------------------------------------------------------ */
export const Spark: React.FC<{ size: number; t: number; amp: number; rot: number; color?: string }> = ({ size, t, amp, rot, color = C.orange }) => (
  <svg width={size} height={size} viewBox="-1 -1 2 2" style={{ overflow: "visible", display: "block" }}>
    <g transform={`rotate(${rot})`}>
      {Array.from({ length: 12 }, (_, i) => {
        const a = ((i * 30 + 15) * Math.PI) / 180;
        const len = (0.74 + 0.2 * rand(i * 3.7 + 1)) * (1 + 0.17 * amp * Math.sin(t * 2 * Math.PI * 1.4 - (i * Math.PI) / 6));
        return <line key={i} x1={Math.cos(a) * 0.2} y1={Math.sin(a) * 0.2} x2={Math.cos(a) * len} y2={Math.sin(a) * len} stroke={color} strokeWidth={0.15} strokeLinecap="round" />;
      })}
      <circle r={0.27} fill={color} />
    </g>
  </svg>
);

/** thinking amplitude: on from T.thinking, eases off after we come back out */
const thinkAmp = (t: number) => (t < T.thinking ? 0 : t < 31.2 ? 1 : 1 - clamp((t - 31.2) / 0.5));
/** spark rotation = 24°/s integrated over the amplitude, so it slows down instead of snapping back */
const sparkRot = (t: number) => {
  if (t <= T.thinking) return 0;
  const L = 0.5;
  const full = Math.min(t, 31.2) - T.thinking;
  const u = clamp(t - 31.2, 0, L);
  return 24 * (full + (u - (u * u) / (2 * L)));
};

/* ------------------------------------------------------------------ */
/* The typed prompt: 8 word objects that travel hero box -> docked      */
/* input -> sent bubble, re-flowing between layouts.                    */
/* ------------------------------------------------------------------ */
const START = (() => {
  const s: number[] = [];
  let c = 0;
  for (const w of PROMPT) {
    s.push(c);
    c += w.length + 1;
  }
  return s;
})();
const TOTAL = PROMPT.join(" ").length;
const shown = (t: number) => clamp(Math.floor((t - T.typeAt) * T.cps), 0, TOTAL);
const typeEnd = (i: number) => T.typeAt + (START[i] + PROMPT[i].length) / T.cps;
const typingDone = T.typeAt + TOTAL / T.cps;
const wAt = (f: number) => PROMPT_W60.map((w) => (w * f) / 60);
const spAt = (f: number) => (PROMPT_SP60 * f) / 60;
const run = (ws: number[], sp: number, from: number, to: number) => {
  let x = 0;
  for (let j = from; j < to; j++) x += ws[j] + sp;
  return x;
};

// line 2 ("maths homework?") starts when the space after "my" is typed: the box grows a line
const grow = (t: number) => prog(t, T.typeAt + START[6] / T.cps - 0.04, T.typeAt + START[6] / T.cps + 0.3, easeOutExpo);
const heroH = (t: number) => 218 + 78 * grow(t);
// the prompt keeps one 2-line layout ("can you help me with my" / "maths homework?") everywhere,
// so it travels hero box -> docked input -> sent bubble as a single block
const SMALL = 2 / 3; // 60px -> 40px
const L1W = run(wAt(60), spAt(60), 0, 6) - spAt(60); // 694.7
const DOCK = { x: 40, y: 1290, w: 950, h: 210 };
const BUB = { w: Math.round(L1W * SMALL + 68), h: 144, x: 0, y: 320 };
BUB.x = 1010 - BUB.w;
const offs = PROMPT.map((_, i) => ({ dx: run(wAt(60), spAt(60), i < 6 ? 0 : 6, i), dy: i < 6 ? 0 : 78 }));
const pullP = (t: number) => prog(t, T.pullBack, T.pullBack + 0.55, easeInOut);
const sendP = (t: number) => prog(t, T.click + 0.04, T.click + 0.5, easeOutExpo);
const blockAt = (t: number) => {
  const p1 = pullP(t);
  const p2 = sendP(t);
  const hx = 114;
  const hy = 960 - heroH(t) / 2 + 44;
  const x = lerp(lerp(hx, DOCK.x + 36, p1), BUB.x + 34, p2);
  const y = lerp(lerp(hy, DOCK.y + 32, p1), BUB.y + 26, p2) - 36 * Math.sin(Math.PI * p2);
  return { x, y, s: lerp(1, SMALL, p1) };
};
const wordPos = (i: number, t: number) => {
  const b = blockAt(t);
  return { x: b.x + offs[i].dx * b.s, y: b.y + offs[i].dy * b.s, f: 60 * b.s };
};

const PromptWords: React.FC<{ t: number }> = ({ t }) => {
  const n = shown(t);
  const caretWord = Math.max(0, START.filter((s) => s <= n).length - 1);
  const caretOn = t >= T.typeAt - 0.25 && t < T.pullBack && (t < typingDone || Math.floor((t - typingDone) / (P / 2)) % 2 === 0);
  return (
    <>
      {PROMPT.map((w, i) => {
        const vis = clamp(n - START[i], 0, w.length);
        const caretHere = caretOn && i === caretWord;
        if (vis === 0 && !caretHere) return null;
        const { x, y, f } = wordPos(i, t);
        const col = t < typeEnd(i) ? C.orange : mixColor(C.orange, C.ink, prog(t, typeEnd(i), typeEnd(i) + 0.45, easeOut));
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, fontFamily: SANS_VAR, fontWeight: 450, fontSize: f, lineHeight: 1, letterSpacing: "-0.01em", color: col, whiteSpace: "pre" }}>
            {w.slice(0, vis)}
            {caretHere && <span style={{ display: "inline-block", width: 4, height: "0.95em", marginLeft: 3, verticalAlign: "-0.14em", background: C.orange, borderRadius: 2 }} />}
          </div>
        );
      })}
    </>
  );
};

/* ------------------------------------------------------------------ */
/* The input box: an orange line slides in from the left and opens     */
/* into the hero box, then settles into the docked chat input.          */
/* ------------------------------------------------------------------ */
const boxGeom = (t: number) => {
  const rot = lerp(-14, 0, prog(t, T.lineIn, T.boxOpen + 0.12, easeOut));
  if (t < T.boxOpen) {
    const p = prog(t, T.lineIn, T.boxOpen + 0.05, easeOutExpo);
    const w = 340;
    return { x: lerp(-300, 540, p) - w / 2, y: 955, w, h: 10, r: 5, rot, fill: C.orange, border: C.orange, content: 0, shadow: 0 };
  }
  const q = prog(t, T.boxOpen, T.boxOpen + 0.5, easeOutExpo);
  const w0 = lerp(340, 940, q);
  const h0 = lerp(10, heroH(t), q);
  const pb = pullP(t);
  return {
    x: lerp(540 - w0 / 2, DOCK.x, pb),
    y: lerp(960 - h0 / 2, DOCK.y, pb),
    w: lerp(w0, DOCK.w, pb),
    h: lerp(h0, DOCK.h, pb),
    r: lerp(lerp(5, 34, q), 30, pb),
    rot,
    fill: mixColor(C.orange, C.white, prog(t, T.boxOpen + 0.02, T.boxOpen + 0.2, easeOut)),
    border: mixColor(C.orange, C.border, prog(t, T.boxOpen + 0.35, T.boxOpen + 0.9)),
    content: prog(t, 0.92, 1.12),
    shadow: q,
  };
};

const InputBox: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.lineIn) return null;
  const g = boxGeom(t);
  const s = lerp(1, 0.82, pullP(t));
  const rowY = g.y + g.h - 50 * s;
  const hasText = shown(t) > 0 && t < T.click + 0.06;
  const sendCol = mixColor("#E6E1D8", C.orange, hasText ? prog(t, T.typeAt, T.typeAt + 0.2) : 1 - prog(t, T.click + 0.06, T.click + 0.3));
  const squash = 1 - 0.13 * Math.sin(Math.PI * prog(t, T.click, T.click + 0.24));
  const ph1 = g.content * (shown(t) === 0 && t < T.typeAt + 0.05 ? 1 : 0) * (1 - pullP(t));
  const ph2 = prog(t, T.click + 0.45, T.click + 0.75);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: g.x,
          top: g.y,
          width: g.w,
          height: g.h,
          borderRadius: g.r,
          background: g.fill,
          border: `2px solid ${g.border}`,
          boxSizing: "border-box",
          transform: `rotate(${g.rot}deg)`,
          boxShadow: `0 ${18 * g.shadow}px ${50 * g.shadow}px rgba(70,45,20,${0.09 * g.shadow}), 0 2px 6px rgba(70,45,20,${0.05 * g.shadow})`,
        }}
      />
      {g.content > 0.01 && (
        <>
          {/* placeholders */}
          <div style={{ position: "absolute", left: 114, top: 960 - heroH(t) / 2 + 44, fontFamily: SANS_VAR, fontWeight: 400, fontSize: 60, lineHeight: 1, letterSpacing: "-0.01em", color: "#A8A39A", opacity: ph1 }}>Ask Claude anything</div>
          <div style={{ position: "absolute", left: DOCK.x + 36, top: DOCK.y + 34, fontFamily: SANS_VAR, fontWeight: 400, fontSize: 40, lineHeight: 1, color: "#A8A39A", opacity: ph2 }}>Reply to Claude…</div>
          {/* + button */}
          <div style={{ position: "absolute", left: g.x + 36, top: rowY - 30 * s, width: 60 * s, height: 60 * s, borderRadius: "50%", border: `2px solid #D9D3C8`, boxSizing: "border-box", opacity: g.content }}>
            <svg width="100%" height="100%" viewBox="0 0 24 24">
              <path d="M12 7v10M7 12h10" stroke="#6E6961" strokeWidth={1.8} strokeLinecap="round" />
            </svg>
          </div>
          {/* send button */}
          <div style={{ position: "absolute", left: g.x + g.w - 36 - 68 * s, top: rowY - 34 * s, width: 68 * s, height: 68 * s, borderRadius: "50%", background: sendCol, opacity: g.content, transform: `scale(${squash})` }}>
            <svg width="100%" height="100%" viewBox="0 0 24 24">
              <path d="M12 17V7M7.5 11.5 12 7l4.5 4.5" stroke="#FFFFFF" strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
          </div>
        </>
      )}
    </>
  );
};

/* ------------------------------------------------------------------ */
/* App chrome: top bar, greeting, sent bubble, thinking row, reply      */
/* ------------------------------------------------------------------ */
const TopBar: React.FC<{ t: number }> = ({ t }) => {
  const a = prog(t, T.pullBack + 0.1, T.pullBack + 0.55, easeOut);
  if (a <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 0, top: 170, width: 1080, height: 64, opacity: a, transform: `translateY(${(1 - a) * -18}px)` }}>
      <svg width={44} height={44} viewBox="0 0 24 24" style={{ position: "absolute", left: 64, top: 10 }}>
        <path d="M4 7h16M4 12h16M4 17h11" stroke="#3B3934" strokeWidth={1.7} strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 4, textAlign: "center", fontFamily: SERIF_TEXT, fontWeight: 500, fontSize: 46, color: C.ink, letterSpacing: "-0.01em" }}>Claude</div>
      <svg width={44} height={44} viewBox="0 0 24 24" style={{ position: "absolute", left: 972, top: 10 }}>
        <path d="M12 5H6.5A1.5 1.5 0 0 0 5 6.5v11A1.5 1.5 0 0 0 6.5 19h11a1.5 1.5 0 0 0 1.5-1.5V12" stroke="#3B3934" strokeWidth={1.7} fill="none" strokeLinecap="round" />
        <path d="M17.6 4.6a1.6 1.6 0 0 1 2.3 2.3L13 13.8l-3 .7.7-3z" stroke="#3B3934" strokeWidth={1.7} fill="none" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

const Greeting: React.FC<{ t: number }> = ({ t }) => {
  const a = prog(t, T.pullBack + 0.15, T.pullBack + 0.62, easeOut);
  const out = prog(t, T.click + 0.0, T.click + 0.2, easeInOut);
  if (a <= 0 || out >= 1) return null;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, opacity: a * (1 - out), transform: `translateY(${(1 - a) * 24 - out * 40}px)` }}>
      <div style={{ position: "absolute", left: 540 - 46, top: 640 }}>
        <Spark size={92} t={t} amp={0} rot={0} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 770, textAlign: "center", fontFamily: SERIF_TEXT, fontWeight: 400, fontSize: 64, color: C.ink, letterSpacing: "-0.01em" }}>How can I help you today?</div>
    </div>
  );
};

const Bubble: React.FC<{ t: number }> = ({ t }) => {
  const a = prog(t, T.click + 0.16, T.click + 0.5, easeOutExpo);
  if (a <= 0) return null;
  return <div style={{ position: "absolute", left: BUB.x, top: BUB.y, width: BUB.w, height: BUB.h, borderRadius: 32, background: C.bubble, opacity: a, transform: `scale(${lerp(0.92, 1, a)})`, transformOrigin: "100% 100%" }} />;
};

/** spark centre in chat coordinates (the zoom target) */
export const SC = { x: 104, y: 575 };

const ThinkingRow: React.FC<{ t: number }> = ({ t }) => {
  const a = prog(t, T.thinking, T.thinking + 0.38, easeOutBack);
  if (a <= 0) return null;
  const lab = prog(t, T.thinking + 0.1, T.thinking + 0.42, easeOut) * (t < T.zoomOut ? 1 : 0);
  const sweep = ((t - T.thinking) * 95) % 220 - 60;
  return (
    <>
      <div style={{ position: "absolute", left: SC.x - 32, top: SC.y - 32, transform: `scale(${a})` }}>
        <Spark size={64} t={t} amp={thinkAmp(t)} rot={sparkRot(t)} />
      </div>
      {lab > 0 && (
        <div
          style={{
            position: "absolute",
            left: 156,
            top: SC.y - 22,
            fontFamily: SANS,
            fontWeight: 500,
            fontSize: 40,
            lineHeight: 1.1,
            opacity: lab,
            backgroundImage: `linear-gradient(90deg, ${C.inkSoft} ${sweep - 30}%, #E2DDD3 ${sweep}%, ${C.inkSoft} ${sweep + 30}%)`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Thinking
        </div>
      )}
    </>
  );
};

const REPLY = [["Sure!", "Let's", "start", "with", "question", "1."], ["What", "does", "it", "ask?"]];
const Reply: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.reply - 0.05) return null;
  let k = 0;
  return (
    <div style={{ position: "absolute", left: 70, top: 650, width: 940, fontFamily: SERIF_TEXT, fontWeight: 400, fontSize: 48, lineHeight: 1.42, color: C.ink, letterSpacing: "-0.005em" }}>
      {REPLY.map((line, li) => (
        <div key={li}>
          {line.map((w, wi) => {
            const at = T.reply + k++ * (P / 2);
            const p = prog(t, at, at + 0.22, easeOut);
            return (
              <span key={wi} style={{ display: "inline-block", marginRight: "0.26em", opacity: p, transform: `translateY(${(1 - p) * 10}px)`, filter: p < 1 ? `blur(${(1 - p) * 5}px)` : undefined, color: mixColor(C.orange, C.ink, prog(t, at + 0.1, at + 0.5)) }}>
                {w}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Camera: an exponential zoom into the spark's core and back out.      */
/* screen = SC + (world - SC) * s + (centre - SC) * u                    */
/* ------------------------------------------------------------------ */
const ZMAX = 150; // the core (r = 0.27 * 32 px) then covers the whole frame
export const camera = (t: number) => {
  if (t < T.zoomIn) return { s: 1, u: 0 };
  if (t < T.irisClose) {
    const p = clamp((t - T.zoomIn) / (T.inside - T.zoomIn));
    return { s: Math.pow(ZMAX, Math.pow(p, 2.4)), u: prog(t, T.zoomIn, T.zoomIn + 0.62, easeInOut) };
  }
  const p = clamp((t - T.zoomOut) / 0.68);
  const e = 1 - Math.pow(1 - p, 2.4);
  return { s: Math.pow(ZMAX, 1 - e), u: 1 - prog(t, T.zoomOut + 0.12, T.zoomOut + 0.72, easeInOut) };
};

export const ChatScene: React.FC<{ t: number }> = ({ t }) => {
  const { s, u } = camera(t);
  const dx = (540 - SC.x) * u;
  const dy = (960 - SC.y) * u;
  const bg = mixColor(C.white, C.app, prog(t, T.pullBack + 0.05, T.pullBack + 0.55));
  const others = s < 7; // everything but the spark is far off-screen beyond this zoom
  // the pointer lands on the docked send button: centre (DOCK.x + DOCK.w - 36 - 28, DOCK.y + DOCK.h - 41)
  const cx = lerp(1110, DOCK.x + DOCK.w - 36 - 28 - 4, prog(t, 3.45, 3.98, easeInOut));
  const cy = lerp(1850, DOCK.y + DOCK.h - 41 - 2, prog(t, 3.45, 3.98, easeInOut)) - 60 * Math.sin(Math.PI * prog(t, 3.45, 3.98));
  // read holds keep moving: a slight push while the prompt types, and while the answer streams and holds
  const typingPush = 0.025 * prog(t, T.typeAt - 0.1, typingDone, easeInOut) * (1 - prog(t, T.pullBack, T.pullBack + 0.55, easeInOut));
  const drift = 1 + typingPush + 0.045 * prog(t, T.reply - 0.2, T.notMagic + 0.4, easeInOut);
  return (
    <AbsoluteFill style={{ background: bg }}>
      <AbsoluteFill style={{ transformOrigin: t < T.click ? "540px 960px" : "540px 820px", transform: `scale(${drift})` }}>
      <AbsoluteFill style={{ transformOrigin: `${SC.x}px ${SC.y}px`, transform: `translate(${dx}px, ${dy}px) scale(${s})` }}>
        {others && (
          <>
            <TopBar t={t} />
            <Greeting t={t} />
            <Bubble t={t} />
            <InputBox t={t} />
            <PromptWords t={t} />
            <Reply t={t} />
          </>
        )}
        <ThinkingRow t={t} />
      </AbsoluteFill>
      </AbsoluteFill>
      <Cursor t={t} x={cx} y={cy} clickAt={T.click} opacity={prog(t, 3.45, 3.62) * (1 - prog(t, T.click + 0.3, T.click + 0.55))} scale={1.15} />
      <Kinetic t={t} text="One *token* at a time." inAt={31.85} outAt={34.2} accent={C.orange} color={C.ink} y={1040} size={62} weight={700} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Ending: "Not magic." then "Maths." slams in, then all goes white.   */
/* ------------------------------------------------------------------ */
export const Ending: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.notMagic - 0.3) return null;
  const veil = prog(t, T.notMagic - 0.3, T.notMagic + 0.12, easeInOut);
  const white = prog(t, T.toWhite, T.toWhite + 0.55, easeInOut);
  const word = "Not magic.";
  const m = prog(t, T.maths, T.maths + 0.45, easeOutExpo);
  const drift = 1 + 0.03 * prog(t, T.notMagic, T.toWhite + 0.6, easeInOut);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: C.app, opacity: veil * 0.94 }} />
      <AbsoluteFill style={{ transformOrigin: "540px 960px", transform: `scale(${drift})` }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 800, textAlign: "center", fontFamily: SANS_VAR, fontSize: 132, letterSpacing: "-0.04em", lineHeight: 1, color: C.ink }}>
        {word.split("").map((ch, i) => {
          const p = prog(t, T.notMagic + i * 0.028, T.notMagic + 0.5 + i * 0.028, easeOutExpo);
          return (
            <span key={i} style={{ display: "inline-block", whiteSpace: "pre", opacity: clamp(p * 1.6), transform: `translateY(${(1 - p) * 60}px)`, fontVariationSettings: `'wght' ${lerp(220, 740, prog(t, T.notMagic + 0.1 + i * 0.028, T.notMagic + 0.75 + i * 0.028, easeInOut))}`, filter: p < 1 ? `blur(${(1 - p) * 6}px)` : undefined }}>
              {ch}
            </span>
          );
        })}
      </div>
      {m > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 960, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 250, lineHeight: 1, letterSpacing: "-0.01em", color: C.orange, opacity: clamp(m * 2), transform: `scale(${lerp(1.35, 1, m)})`, filter: m < 1 ? `blur(${(1 - m) * 14}px)` : undefined }}>
          Maths.
        </div>
      )}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: C.white, opacity: white }} />
    </AbsoluteFill>
  );
};
