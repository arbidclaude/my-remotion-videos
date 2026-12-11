import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import "../premium/fonts";
import { MONO, SANS, SERIF } from "../premium/fonts";
import { Ambience, FilmBlur, FilmLook, INK, Kinetic, Sparkles, TypedTags, blurSamples } from "../premium/components";
import { FPS, clamp, easeInExpo, easeInOut, easeOut, easeOutBack, easeOutExpo, lerp, prog } from "../premium/lib";

/* ================================================================== */
/* V4 "5 Study Tips Nobody Tells You": a notebook page, one tip per    */
/* two bars of Mixkit "Sweet September" (76 BPM, beat 0.7895 s; the    */
/* music starts on a downbeat at 12.652 s, so video beats = 0.7895k).  */
/* ================================================================== */
export const V4_DURATION = 48.5;

const PAPER = "#FBF7F0";
const RED = "#E5484D"; // red pen
const HL = "rgba(255,214,64,0.78)"; // highlighter
const GREY = "#8C877D";

const TIP_LEN = 6.316; // two bars
const TIPS_AT = [1, 2, 3, 4, 5].map((k) => k * TIP_LEN);
const O = 6 * TIP_LEN; // outro
const E = 7 * TIP_LEN; // end card
const DY = 70; // tip layout sits a little lower for balance
const CARD = { x: 110, y: 820 + DY, w: 860, h: 540 };

const typed = (s: string, at: number, cps: number, t: number) => s.slice(0, Math.max(0, Math.floor((t - at) * cps)));
const caret = (s: string, at: number, cps: number, t: number) => t >= at && (t - at) * cps < s.length + 4 && Math.floor(t * 3) % 2 === 0;
// highlighter swipe behind inline text (p: 0..1)
const hl = (p: number): React.CSSProperties => ({
  backgroundImage: `linear-gradient(transparent 56%, ${HL} 56%, ${HL} 92%, transparent 92%)`,
  backgroundSize: `${clamp(p) * 100}% 100%`,
  backgroundRepeat: "no-repeat",
  padding: "0 6px",
  margin: "0 -6px",
});

/* ------------------------------------------------------------------ */
/* The notebook page                                                    */
/* ------------------------------------------------------------------ */
const Notebook: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: PAPER }}>
    <AbsoluteFill
      style={{
        backgroundImage: "linear-gradient(rgba(70,110,160,0.09) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(70,110,160,0.09) 1.5px, transparent 1.5px)",
        backgroundSize: "54px 54px",
        backgroundPosition: `0px ${(t * 4) % 54}px`,
      }}
    />
    <div style={{ position: "absolute", left: 94, top: 0, bottom: 0, width: 2.5, background: RED, opacity: 0.28 }} />
    <AbsoluteFill style={{ background: "radial-gradient(100% 70% at 50% 40%, rgba(255,255,255,0.35) 0%, transparent 70%)" }} />
  </AbsoluteFill>
);

/* top: TIP 0X / 05 and five segments */
const Progress: React.FC<{ t: number }> = ({ t }) => {
  if (t < TIPS_AT[0] - 0.3 || t > O + 0.2) return null;
  const op = prog(t, TIPS_AT[0] - 0.3, TIPS_AT[0] + 0.2) * (1 - prog(t, O - 0.3, O + 0.1));
  const idx = Math.max(0, TIPS_AT.filter((a) => t >= a).length - 1);
  const W = 860;
  const gap = 12;
  const sw = (W - gap * 4) / 5;
  return (
    <div style={{ position: "absolute", left: CARD.x, top: 168 + DY, width: W, opacity: op }}>
      <div style={{ fontFamily: MONO, fontSize: 24, letterSpacing: 4, color: GREY }}>
        TIP <span style={{ color: INK }}>{String(idx + 1).padStart(2, "0")}</span> / 05
      </div>
      <div style={{ display: "flex", gap, marginTop: 14 }}>
        {TIPS_AT.map((a, i) => {
          const f = i < idx ? 1 : i === idx ? clamp((t - a) / TIP_LEN) : 0;
          return (
            <div key={i} style={{ width: sw, height: 6, borderRadius: 3, background: "rgba(28,30,36,0.10)", overflow: "hidden" }}>
              <div style={{ width: sw * f, height: 6, background: i === idx ? RED : INK }} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* big outlined tip number with a highlighter swipe behind it */
const TipNumber: React.FC<{ t: number; at: number; n: number }> = ({ t, at, n }) => {
  if (t < at - 0.05 || t > at + TIP_LEN + 0.05) return null;
  const pin = prog(t, at, at + 0.4, easeOutExpo);
  const sw = prog(t, at + 0.12, at + 0.45, easeOut);
  const out = prog(t, at + TIP_LEN - 0.45, at + TIP_LEN - 0.05, easeInExpo);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 268 + DY, height: 190, transform: `translateX(${-out * 900}px)`, opacity: 1 - out * 0.6 }}>
      <div style={{ position: "absolute", left: 540 - 150, top: 92, width: 300 * sw, height: 74, background: HL, transform: "skewX(-12deg) rotate(-2deg)", borderRadius: 6 }} />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          textAlign: "center",
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 200,
          lineHeight: 1,
          letterSpacing: "-0.04em",
          color: "transparent",
          WebkitTextStroke: `4px ${INK}`,
          transform: `scale(${lerp(1.5, 1, pin)})`,
          opacity: clamp(pin * 1.8),
          filter: pin < 0.95 ? `blur(${(1 - pin) * 12}px)` : undefined,
        }}
      >
        {String(n).padStart(2, "0")}
      </div>
    </div>
  );
};

/* white demo card: rises in, whips out left */
const Card: React.FC<{ t: number; at: number; outAt?: number; children: React.ReactNode }> = ({ t, at, outAt, children }) => {
  const o = outAt ?? at + TIP_LEN - 0.45;
  if (t < at + 0.7 || t > o + 0.45) return null;
  const pin = prog(t, at + 0.75, at + 1.25, easeOutExpo);
  const out = prog(t, o, o + 0.42, easeInExpo);
  return (
    <div
      style={{
        position: "absolute",
        left: CARD.x,
        top: CARD.y,
        width: CARD.w,
        height: CARD.h,
        borderRadius: 34,
        background: "#FFFFFF",
        boxShadow: "0 40px 90px rgba(90,60,25,0.15), 0 8px 22px rgba(90,60,25,0.08)",
        transform: `translate(${-out * 1000}px, ${(1 - pin) * 90}px) rotate(${-out * 4}deg)`,
        opacity: clamp(pin * 1.6),
        overflow: "hidden",
      }}
    >
      {children}
    </div>
  );
};
const Caption: React.FC<{ t: number; at: number; text: string; top?: number }> = ({ t, at, text, top = 452 }) => {
  const p = prog(t, at, at + 0.35, easeOutExpo);
  const h = prog(t, at + 0.2, at + 0.65, easeOut);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", opacity: p, transform: `translateY(${(1 - p) * 16}px)` }}>
      <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 39, letterSpacing: "-0.02em", color: INK, ...hl(h) }}>{text}</span>
    </div>
  );
};

/* ---------------- tip 1: the AI chat ---------------- */
const Tip1: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const A = "solve Q4 for me";
  const B = "explain step 1. why does it work?";
  const aAt = at + 1.4;
  const strike = prog(t, at + 2.3, at + 2.55, easeInOut);
  const bAt = at + 2.65;
  const bIn = prog(t, bAt - 0.1, bAt + 0.2, easeOutBack);
  const dots = t > at + 4.0 && t < at + 4.3;
  const reply = prog(t, at + 4.3, at + 4.75, easeOutExpo);
  const bubble = (txt: string, right: boolean, dark: boolean): React.CSSProperties => ({
    position: "absolute",
    [right ? "right" : "left"]: 34,
    padding: "16px 26px",
    borderRadius: 26,
    [right ? "borderBottomRightRadius" : "borderBottomLeftRadius"]: 8,
    background: dark ? INK : "#F2EDE3",
    color: dark ? PAPER : INK,
    fontFamily: SANS,
    fontWeight: 600,
    fontSize: 38,
    letterSpacing: "-0.01em",
    whiteSpace: "nowrap",
  });
  return (
    <Card t={t} at={at}>
      <div style={{ position: "absolute", left: 34, top: 28, display: "flex", alignItems: "center", gap: 10, fontFamily: MONO, fontSize: 22, letterSpacing: 3, color: GREY }}>
        {["#E5484D", "#E3A008", "#13B26B"].map((c) => (
          <span key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c, opacity: 0.7 }} />
        ))}
        <span style={{ marginLeft: 8 }}>AI STUDY CHAT</span>
      </div>
      {t >= aAt && (
        <div style={{ ...bubble(A, true, true), top: 92, opacity: 1 - 0.55 * strike }}>
          {typed(A, aAt, 20, t)}
          {caret(A, aAt, 20, t) && t < at + 2.3 && <span style={{ opacity: 0.6 }}>|</span>}
          <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, overflow: "visible" }} preserveAspectRatio="none" viewBox="0 0 100 100">
            <path d="M4 56 L96 46" stroke={RED} strokeWidth={6} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray={`${strike} 1`} vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
      )}
      {t >= bAt - 0.1 && (
        <div style={{ ...bubble(B, true, true), top: 190, transform: `scale(${lerp(0.85, 1, bIn)})`, transformOrigin: "100% 100%", opacity: clamp(bIn * 1.5) }}>
          {typed(B, bAt, 26, t) || " "}
          {caret(B, bAt, 26, t) && <span style={{ opacity: 0.6 }}>|</span>}
        </div>
      )}
      {(dots || reply > 0) && (
        <div style={{ ...bubble("", false, false), top: 292, width: dots ? 110 : 560, height: dots ? 70 : 128, padding: 0, transition: "none" }}>
          {dots ? (
            <div style={{ display: "flex", gap: 10, padding: "28px 26px" }}>
              {[0, 1, 2].map((k) => (
                <span key={k} style={{ width: 12, height: 12, borderRadius: 6, background: GREY, opacity: 0.4 + 0.6 * Math.abs(Math.sin(t * 8 + k)) }} />
              ))}
            </div>
          ) : (
            [500, 450, 300].map((w, k) => <div key={k} style={{ position: "absolute", left: 26, top: 24 + k * 30, width: w * clamp(reply * 1.4 - k * 0.2), height: 12, borderRadius: 6, background: "#CFC7B9" }} />)
          )}
        </div>
      )}
      {t >= at + 4.8 && <Caption t={t} at={at + 4.8} text="→ now try Q5 yourself." top={448} />}
    </Card>
  );
};

/* ---------------- tip 2: the sticky note ---------------- */
const Tip2: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const timer = prog(t, at + 1.5, at + 4.35, (x) => x);
  const peel = prog(t, at + 4.45, at + 4.85, easeInExpo);
  const tick = prog(t, at + 4.95, at + 5.25, easeInOut);
  const secs = Math.ceil(120 * (1 - timer));
  return (
    <Card t={t} at={at}>
      <div style={{ position: "absolute", left: 34, top: 30, fontFamily: MONO, fontSize: 22, letterSpacing: 3, color: GREY }}>QUESTION 3</div>
      <div style={{ position: "absolute", left: 34, top: 70, fontFamily: SANS, fontWeight: 700, fontSize: 50, letterSpacing: "-0.02em", color: INK }}>
        Differentiate&nbsp; x³ + 2x
      </div>
      <div style={{ position: "absolute", left: 34, top: 172, width: 792, height: 220, borderRadius: 22, border: "2.5px dashed rgba(28,30,36,0.18)" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 58, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 84, letterSpacing: "-0.03em", color: INK }}>
          = 3x² + 2
        </div>
        <svg width={90} height={90} viewBox="0 0 24 24" style={{ position: "absolute", right: 70, top: 64 }}>
          <path d="M4 12.5l5 5L20 6" fill="none" stroke={RED} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${tick} 1`} />
        </svg>
      </div>
      {/* the sticky note hides the answer until you've tried */}
      <div
        style={{
          position: "absolute",
          left: 196,
          top: 180,
          width: 470,
          height: 204,
          background: "#FFE27A",
          boxShadow: "0 18px 30px rgba(90,60,25,0.2)",
          transform: `translate(${peel * 320}px, ${-peel * 220}px) rotate(${lerp(-3, -30, peel)}deg)`,
          opacity: 1 - peel,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 30,
        }}
      >
        <span style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 64, color: INK }}>try it first!</span>
        <svg width={76} height={76} viewBox="-38 -38 76 76">
          <circle r={30} fill="none" stroke="rgba(28,30,36,0.15)" strokeWidth={6} />
          <circle r={30} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={`${1 - timer} 1`} transform="rotate(-90)" />
          <text y={7} textAnchor="middle" fontFamily="JetBrains Mono" fontSize={17} fill={INK}>
            {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, "0")}
          </text>
        </svg>
      </div>
      {t >= at + 5.0 && <Caption t={t} at={at + 5.0} text="Struggle first. It sticks better." top={436} />}
    </Card>
  );
};

/* ---------------- tip 3: spaced reviews (illustration) ---------------- */
const X0 = 60;
const XS = [200, 400, 700]; // review points: day 1, day 3, day 7
const X_END = 800;
const TOP = 82;
const BOT = 372;
const memY = (x: number, reviews: boolean) => {
  const segs = reviews ? [X0, ...XS] : [X0];
  const taus = [80, 230, 600, 1500];
  let k = 0;
  for (let i = 0; i < segs.length; i++) if (x >= segs[i]) k = i;
  const m = Math.exp(-(x - segs[k]) / taus[reviews ? k : 0]);
  return TOP + (1 - m) * (BOT - TOP);
};
const memPath = (reviews: boolean, upTo: number) => {
  const pts: string[] = [];
  for (let x = X0; x <= upTo; x += 3) {
    const y = memY(x, reviews);
    if (reviews && XS.some((r) => x >= r && x < r + 3)) pts.push(`L${x},${memY(x - 0.01, true).toFixed(1)}`);
    pts.push(`${pts.length ? "L" : "M"}${x},${y.toFixed(1)}`);
  }
  return pts.join(" ");
};
const Tip3: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const grey = prog(t, at + 1.2, at + 1.9, easeOut);
  const draw = prog(t, at + 1.9, at + 4.5, (x) => x);
  const xNow = lerp(X0, X_END, draw);
  const labels = ["DAY 1", "DAY 3", "DAY 7"];
  return (
    <Card t={t} at={at}>
      <div style={{ position: "absolute", left: 34, top: 26, fontFamily: MONO, fontSize: 24, letterSpacing: 3, color: GREY }}>HOW MUCH YOU REMEMBER</div>
      <div style={{ position: "absolute", right: 34, top: 26, fontFamily: MONO, fontSize: 17, letterSpacing: 2, color: "#B8B1A5" }}>ILLUSTRATION</div>
      <svg width={CARD.w} height={CARD.h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <line x1={X0} x2={X_END} y1={BOT + 8} y2={BOT + 8} stroke="rgba(28,30,36,0.15)" strokeWidth={2} />
        {/* cramming: no reviews, it just drains away */}
        <path d={memPath(false, lerp(X0, X_END, grey))} fill="none" stroke="#BDB6AA" strokeWidth={4} strokeDasharray="10 9" strokeLinecap="round" />
        {grey > 0.9 && (
          <text x={X_END} y={BOT - 12} textAnchor="end" fontFamily="JetBrains Mono" fontSize={19} fill="#A9A196" opacity={prog(t, at + 1.85, at + 2.2)}>
            NO REVIEWS
          </text>
        )}
        {/* spaced reviews: each one tops it back up and it fades slower */}
        {draw > 0 && <path d={memPath(true, xNow)} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
        {XS.map((x, i) => {
          const p = prog(xNow, x - 2, x + 30, easeOutBack);
          if (p <= 0) return null;
          return (
            <g key={i} opacity={clamp(p * 2)}>
              <circle cx={x} cy={TOP} r={18 * p} fill={HL} />
              <circle cx={x} cy={TOP} r={8} fill={RED} />
              <line x1={x} x2={x} y1={TOP + 14} y2={BOT + 8} stroke={RED} strokeOpacity={0.25} strokeDasharray="4 6" strokeWidth={2} />
              <text x={x} y={BOT + 44} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={500} fontSize={27} letterSpacing={2} fill={RED}>
                {labels[i]}
              </text>
            </g>
          );
        })}
        <text x={X0 - 26} y={BOT + 44} fontFamily="JetBrains Mono" fontSize={27} letterSpacing={2} fill={GREY}>
          LEARN
        </text>
      </svg>
      {t >= at + 4.75 && <Caption t={t} at={at + 4.75} text="Each review makes it stick longer." top={462} />}
    </Card>
  );
};

/* ---------------- tip 4: teach the wall ---------------- */
const BRICKS = (() => {
  const out: { x: number; y: number }[] = [];
  for (let r = 0; r < 10; r++) for (let c = -1; c < 4; c++) out.push({ x: c * 72 + (r % 2 ? 36 : 0), y: r * 36 });
  return out;
})();
const Tip4: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const S = "So basically, a derivative tells you how fast something changes…";
  const sAt = at + 1.35;
  const bubbleIn = prog(t, at + 1.15, at + 1.45, easeOutBack);
  const nod = prog(t, at + 4.0, at + 4.35, easeOutExpo);
  return (
    <Card t={t} at={at}>
      {/* the wall */}
      <div style={{ position: "absolute", left: 572, top: 40, width: 254, height: 360, borderRadius: 14, overflow: "hidden", background: "#EADFCC" }}>
        <svg width={254} height={360}>
          {BRICKS.map((b, i) => (
            <rect key={i} x={b.x + 3} y={b.y + 3} width={66} height={30} rx={3} fill={i % 3 === 0 ? "#C9674E" : i % 3 === 1 ? "#BF5D45" : "#D17155"} />
          ))}
        </svg>
      </div>
      <div style={{ position: "absolute", left: 572, width: 254, top: 410, textAlign: "center", fontFamily: MONO, fontSize: 20, letterSpacing: 1, color: GREY, opacity: nod, transform: `translateY(${(1 - nod) * 10}px)` }}>
        * the wall nods *
      </div>
      {/* the explanation */}
      <div
        style={{
          position: "absolute",
          left: 34,
          top: 70,
          width: 500,
          minHeight: 120,
          padding: "22px 28px",
          borderRadius: 28,
          borderBottomRightRadius: 8,
          background: INK,
          color: PAPER,
          fontFamily: SANS,
          fontWeight: 600,
          fontSize: 37,
          lineHeight: 1.28,
          letterSpacing: "-0.01em",
          transform: `scale(${lerp(0.8, 1, bubbleIn)})`,
          transformOrigin: "100% 100%",
          opacity: clamp(bubbleIn * 1.6),
        }}
      >
        {typed(S, sAt, 26, t)}
        {caret(S, sAt, 26, t) && <span style={{ opacity: 0.6 }}>|</span>}
      </div>
      {t >= at + 4.55 && <Caption t={t} at={at + 4.55} text="Can't explain it? You don't know it yet." top={462} />}
    </Card>
  );
};

/* ---------------- tip 5: the calendar ---------------- */
const CAL = { left: 45, top: 72, cw: 110, ch: 72 };
const cellXY = (d: number) => ({ x: CAL.left + ((d - 1) % 7) * CAL.cw, y: CAL.top + Math.floor((d - 1) / 7) * CAL.ch });
const EXAM = 28;
const Tip5: React.FC<{ t: number; at: number; outAt: number }> = ({ t, at, outAt }) => {
  const ring = prog(t, at + 1.35, at + 1.85, easeInOut);
  const flagIn = prog(t, at + 1.95, at + 2.25, easeOutBack);
  const slide = prog(t, at + 2.75, at + 3.55, easeInOut);
  const from = cellXY(25);
  const to = cellXY(4);
  const fx = lerp(from.x, to.x, slide);
  const fy = lerp(from.y, to.y, slide);
  const ex = cellXY(EXAM);
  return (
    <Card t={t} at={at} outAt={outAt}>
      <div style={{ position: "absolute", left: 34, top: 26, fontFamily: MONO, fontSize: 21, letterSpacing: 3, color: GREY }}>REVISION PLAN</div>
      {new Array(31).fill(0).map((_, i) => {
        const d = i + 1;
        const { x, y } = cellXY(d);
        const ticked = d >= 4 && d < EXAM && t > at + 3.65 + (d - 4) * 0.05;
        return (
          <div key={d} style={{ position: "absolute", left: x, top: y, width: CAL.cw - 8, height: CAL.ch - 8, borderRadius: 12, background: ticked ? "rgba(255,214,64,0.28)" : "rgba(28,30,36,0.035)" }}>
            <span style={{ position: "absolute", left: 12, top: 8, fontFamily: MONO, fontSize: 24, color: d === EXAM ? RED : GREY }}>{d}</span>
            {ticked && (
              <svg width={30} height={30} viewBox="0 0 24 24" style={{ position: "absolute", right: 10, bottom: 8 }}>
                <path d="M4 12.5l5 5L20 6" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        );
      })}
      <svg width={CARD.w} height={CARD.h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <ellipse cx={ex.x + 51} cy={ex.y + 32} rx={62} ry={42} fill="none" stroke={RED} strokeWidth={4.5} strokeLinecap="round" pathLength={1} strokeDasharray={`${ring} 1`} transform={`rotate(-6 ${ex.x + 51} ${ex.y + 32})`} />
      </svg>
      <div style={{ position: "absolute", left: ex.x + 18, top: ex.y + 66, fontFamily: MONO, fontSize: 18, letterSpacing: 2, color: RED, opacity: ring }}>EXAM</div>
      {flagIn > 0 && (
        <div style={{ position: "absolute", left: fx + 4, top: fy + 16, padding: "6px 14px", borderRadius: 999, background: RED, color: "#FFFFFF", fontFamily: MONO, fontSize: 20, letterSpacing: 2, transform: `scale(${flagIn}) rotate(-4deg)`, boxShadow: "0 8px 18px rgba(229,72,77,0.35)" }}>
          START
        </div>
      )}
      {t >= at + 4.85 && <Caption t={t} at={at + 4.85} text="Future you will thank you." top={460} />}
    </Card>
  );
};

/* ---------------- outro: comment 1-5 ---------------- */
const CHIPS = ["AI", "TRY", "SPACE", "TEACH", "EARLY"];
const Chips: React.FC<{ t: number }> = ({ t }) => {
  const a = O + 3.85;
  if (t < a || t > E + 0.1) return null;
  const out = prog(t, E - 0.35, E + 0.05, easeInExpo);
  return (
    <>
      {CHIPS.map((lab, i) => {
        const p = prog(t, a + i * 0.15, a + i * 0.15 + 0.35, easeOutBack);
        const x = 540 + (i - 2) * 168;
        return (
          <div key={i} style={{ position: "absolute", left: x - 62, top: 960, width: 124, textAlign: "center", transform: `scale(${p * (1 - out)}) translateY(${-Math.sin(Math.max(0, t - a - i * 0.15) * 3) * 4}px)`, opacity: clamp(p * 2) }}>
            <div style={{ width: 112, height: 112, margin: "0 auto", borderRadius: 56, border: `4px solid ${INK}`, background: i === 0 ? HL : "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 56, color: INK }}>{i + 1}</div>
            <div style={{ marginTop: 12, fontFamily: MONO, fontSize: 20, letterSpacing: 2, color: GREY }}>{lab}</div>
          </div>
        );
      })}
    </>
  );
};
const Bookmark: React.FC<{ t: number }> = ({ t }) => {
  if (t < E) return null;
  const p = prog(t, E + 0.05, E + 0.4, easeOutBack);
  const fill = prog(t, E + 0.55, E + 0.9, easeInOut);
  return (
    <svg width={96} height={96} viewBox="0 0 24 24" style={{ position: "absolute", left: 540 - 48, top: 330, transform: `scale(${p})`, overflow: "visible" }}>
      <defs>
        <clipPath id="v4bm">
          <rect x={0} y={24 - 24 * fill} width={24} height={24} />
        </clipPath>
      </defs>
      <path d="M6 3h12v18l-6-4.2L6 21z" fill={RED} clipPath="url(#v4bm)" />
      <path d="M6 3h12v18l-6-4.2L6 21z" fill="none" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
    </svg>
  );
};

/* ------------------------------------------------------------------ */
const KICKS = [0.15, ...TIPS_AT, O, E];
const kick = (t: number) => KICKS.reduce((k, a) => (t >= a && t < a + 0.8 ? k + 0.02 * Math.exp(-(t - a) * 7) : k), 0);
const BLUR_WINDOWS: number[][] = [
  ...TIPS_AT.map((a) => [a - 0.45, a + 0.4, 6]),
  [TIPS_AT[1] + 4.45, TIPS_AT[1] + 4.9, 6],
  [TIPS_AT[4] + 2.75, TIPS_AT[4] + 3.55, 6],
  [O - 0.45, O + 0.3, 6],
];

const HookUnderline: React.FC<{ t: number }> = ({ t }) => {
  if (t < 1.3 || t > 3.3) return null;
  const d = prog(t, 1.3, 1.75, easeInOut);
  const o = 1 - prog(t, 2.85, 3.2);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: o }}>
      <path d="M150 978 C 330 964, 560 990, 930 966" fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={`${d} 1`} />
    </svg>
  );
};

const V4Scene: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill>
      <Notebook t={t} />
      <Ambience t={t} tint="#E3A008" strength={0.4} />
      <AbsoluteFill style={{ transform: `scale(${1 + kick(t)})`, transformOrigin: "540px 860px" }}>
        {/* hook */}
        <Kinetic t={t} text="Stop letting AI|do your homework." inAt={-0.3} outAt={2.85} accent={RED} y={880} size={92} weight={800} />
        <HookUnderline t={t} />
        <Kinetic t={t} text="5 study tips|~nobody~ tells you." inAt={3.3} outAt={TIP_LEN - 0.55} accent={RED} y={880} size={92} weight={800} />
        <Progress t={t} />
        {TIPS_AT.map((a, i) => (
          <TipNumber key={i} t={t} at={a} n={i + 1} />
        ))}
        <Kinetic t={t} text="Don't ask AI|for the answer.|Ask it to ~explain.~" inAt={TIPS_AT[0] + 0.25} outAt={TIPS_AT[0] + TIP_LEN - 0.6} accent={RED} y={640 + DY} size={80} weight={800} />
        <Tip1 t={t} at={TIPS_AT[0]} />
        <Kinetic t={t} text="Try it ~before~|you check." inAt={TIPS_AT[1] + 0.25} outAt={TIPS_AT[1] + TIP_LEN - 0.6} accent={RED} y={620 + DY} size={88} weight={800} />
        <Tip2 t={t} at={TIPS_AT[1]} />
        <Kinetic t={t} text="Space it ~out.~|Review in 1, 3, 7 days." inAt={TIPS_AT[2] + 0.25} outAt={TIPS_AT[2] + TIP_LEN - 0.6} accent={RED} y={620 + DY} size={80} weight={800} />
        <Tip3 t={t} at={TIPS_AT[2]} />
        <Kinetic t={t} text="Teach it out loud.|Even to your ~wall.~" inAt={TIPS_AT[3] + 0.25} outAt={TIPS_AT[3] + TIP_LEN - 0.6} accent={RED} y={620 + DY} size={84} weight={800} />
        <Tip4 t={t} at={TIPS_AT[3]} />
        <Kinetic t={t} text="Start earlier|than you ~think.~" inAt={TIPS_AT[4] + 0.25} outAt={O - 0.6} accent={RED} y={620 + DY} size={88} weight={800} />
        <Tip5 t={t} at={TIPS_AT[4]} outAt={O - 0.45} />
        {/* outro */}
        <Kinetic t={t} text="Grades are the result.|~Habits~ are the work." inAt={O + 0.15} outAt={O + 2.75} accent={RED} y={880} size={84} weight={800} />
        <Kinetic t={t} text="Which tip do you|need most? ~1–5.~" inAt={O + 3.3} outAt={E - 0.45} accent={RED} y={760} size={84} weight={800} />
        <Chips t={t} />
        <Bookmark t={t} />
        <Kinetic t={t} text="Save this for|exam season." inAt={E + 0.15} outAt={99} accent={RED} y={560} size={72} weight={800} />
        <Kinetic t={t} text="Beyond the|~Grades.~" inAt={E + 0.95} outAt={99} accent={RED} y={900} size={130} weight={800} />
        <TypedTags t={t} at={E + 1.75} lines={["#OPLA2026  #BeyondTheGrades", "#PearsonLearnerCreator"]} y={1110} accent={RED} size={32} />
      </AbsoluteFill>
      <Sparkles t={t} at={E + 1.1} x={760} y={960} color={RED} n={10} spread={200} seed={7} />
    </AbsoluteFill>
  );
};

export const V4: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Audio src={staticFile("audio/mix-v4.wav")} />
      <FilmBlur samples={blurSamples(t, BLUR_WINDOWS)}>
        <V4Scene />
      </FilmBlur>
      <FilmLook grain={0.06} vignette={0.12} />
    </AbsoluteFill>
  );
};
