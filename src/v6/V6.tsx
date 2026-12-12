import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import "../premium/fonts";
import { FilmBlur, blurSamples } from "../premium/components";
import { BOUNDARIES, C, CAPS, FPS, SHOTS } from "./theme";
import { B, Caption, F, SceneCam, Stone, Tag, TunnelDust, YearCounter, clamp01 } from "./kit";
import { ConcreteScene, IceHouseScene, PillarScene } from "./scenes-a";
import { CupScene, EndingScene, MechanismScene } from "./scenes-b";

export { V6_DURATION, V6_FRAMES } from "./theme";

// motion-blur windows [from, to, samples] (seconds): only where things move fast
const BLUR_WINDOWS = [
  [B(0.15), B(4.1), 4], // the hook counter spins back to 50 BC
  [B(6.6), B(6.6) + F(21), 6], // big counter demotes to the HUD
  ...BOUNDARIES.map((b) => [B(b) - F(13), B(b) + F(12), 8]), // dark-tunnel seams + counter spins
  [B(16), B(16) + F(15), 6], // the loupe focuses
  [B(32), B(37), 4], // 400 AD -> 2026 time-lapse
  [B(59.25), B(61.1), 24], // push into the glass
  [B(67.4), B(67.4) + F(20), 6], // layers burst apart
  [B(72) - F(19), B(72) + F(3), 8], // layers snap together
  [B(80.1), B(80.1) + F(28), 6], // the five fly in
  [B(88) - F(8), B(88) + F(3), 16], // "Just genius." crash zoom
  [B(94.5), B(94.5) + F(21), 6], // counter returns to the centre (loop)
];

/** camera kicks: slams 1 and 3 (slam 2 is the assembly shake inside the mechanism scene) */
const kick = (t: number) => {
  let k = 0;
  for (const b of [4, 88]) {
    const s = t - B(b);
    if (s >= 0 && s < 0.5) k += 0.022 * Math.exp(-s / 0.07);
  }
  return 1 + k;
};
/** the grid breathes forward at each seam (the dark field is never dead) */
const gridScale = (t: number) => {
  let g = 0;
  for (const b of BOUNDARIES) {
    const k = (t - (B(b) - F(14))) / F(28);
    if (k > 0 && k < 1) g += Math.sin(Math.PI * k);
  }
  return 1 + 0.05 * clamp01(g);
};

const V6Scene: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill>
      <Stone t={t} gridScale={gridScale(t)} />
      <TunnelDust t={t} boundaries={BOUNDARIES} />
      <AbsoluteFill style={{ transform: `scale(${kick(t)})` }}>
        <SceneCam t={t} from={SHOTS.concrete.from} to={SHOTS.concrete.to} push={0.03}>
          <ConcreteScene t={t} />
        </SceneCam>
        <SceneCam t={t} from={SHOTS.pillar.from} to={SHOTS.pillar.to} origin="470px 380px">
          <PillarScene t={t} />
        </SceneCam>
        <SceneCam t={t} from={SHOTS.icehouse.from} to={SHOTS.icehouse.to}>
          <IceHouseScene t={t} />
        </SceneCam>
        <SceneCam t={t} from={SHOTS.cup.from} to={SHOTS.cup.to} push={0.02}>
          <CupScene t={t} />
        </SceneCam>
        <SceneCam t={t} from={SHOTS.mechanism.from} to={SHOTS.mechanism.to} push={0.03} origin="540px 790px">
          <MechanismScene t={t} />
        </SceneCam>
        <SceneCam t={t} from={SHOTS.ending.from} to={SHOTS.ending.to} push={0.025}>
          <EndingScene t={t} />
        </SceneCam>
      </AbsoluteFill>
      <YearCounter t={t} />
      <Tag t={t} />
      {CAPS.map((c, i) => (
        <Caption key={i} t={t} cap={c} />
      ))}
    </AbsoluteFill>
  );
};

export const V6: React.FC<{ bgm?: boolean }> = ({ bgm = true }) => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ background: C.stone }}>
      <Audio src={staticFile(bgm ? "audio/mix-v6.wav" : "audio/mix-v6-nobgm.wav")} />
      <FilmBlur samples={blurSamples(t, BLUR_WINDOWS)}>
        <V6Scene />
      </FilmBlur>
    </AbsoluteFill>
  );
};
