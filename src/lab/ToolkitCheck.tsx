// Smoke test for the installed toolkit: @remotion/effects (WebGL2), @remotion/transitions,
// @remotion/noise and the variable fonts. Render a few stills to confirm they work in this setup:
//   node scripts/stills.mjs Lab-ToolkitCheck <outDir> 0.5 1.5 2.5 3.5
import React from "react";
import { AbsoluteFill, HtmlInCanvas, interpolate, useCurrentFrame } from "remotion";
import { glow } from "@remotion/effects/glow";
import { chromaticAberration } from "@remotion/effects/chromatic-aberration";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { wipe } from "@remotion/transitions/wipe";
import { noise2D } from "@remotion/noise";
import { SANS_VAR, FLEX } from "../premium/fonts";

const W = 1080;
const H = 1920;

const GlowWord: React.FC = () => {
  const f = useCurrentFrame();
  const wght = interpolate(f, [0, 45], [100, 900], { extrapolateRight: "clamp" });
  const dx = noise2D("drift", f / 60, 0) * 30;
  const dy = noise2D("drift", 0, f / 60) * 30;
  return (
    <HtmlInCanvas width={W} height={H} effects={[glow({ radius: 40, intensity: 1.4, color: "#8FD728" }), chromaticAberration({ amount: interpolate(f, [0, 45], [14, 2], { extrapolateRight: "clamp" }) })]}>
      <AbsoluteFill style={{ background: "#0B1405", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: SANS_VAR, fontVariationSettings: `'wght' ${wght}`, fontSize: 190, color: "#EAFED6", transform: `translate(${dx}px, ${dy}px)` }}>GLOW</div>
      </AbsoluteFill>
    </HtmlInCanvas>
  );
};

const FlexWord: React.FC = () => {
  const f = useCurrentFrame();
  const wdth = interpolate(f, [0, 40], [25, 151], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#24103D", alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontFamily: FLEX, fontVariationSettings: `'wdth' ${wdth}, 'wght' 900`, fontSize: 170, color: "#F3E8FF" }}>STRETCH</div>
    </AbsoluteFill>
  );
};

export const ToolkitCheck: React.FC = () => (
  <TransitionSeries>
    <TransitionSeries.Sequence durationInFrames={70}>
      <GlowWord />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={wipe({ direction: "from-left" })} timing={linearTiming({ durationInFrames: 15 })} />
    <TransitionSeries.Sequence durationInFrames={65}>
      <FlexWord />
    </TransitionSeries.Sequence>
  </TransitionSeries>
);
