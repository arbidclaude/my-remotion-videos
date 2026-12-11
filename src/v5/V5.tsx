import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import "../premium/fonts";
import { FilmBlur, blurSamples } from "../premium/components";
import { FPS, easeInExpo, easeOut, prog } from "../premium/lib";
import { C, T, beat } from "./theme";
import { ChatScene, Ending } from "./chat";
import { Interior } from "./inside";

export { V5_DURATION } from "./theme";

/** radius of the circle through which we see inside Claude (centred where the spark core sits) */
const IRIS_MAX = 1150;
const irisR = (t: number) => {
  if (t < T.inside) return 0;
  if (t < T.irisClose) return IRIS_MAX * prog(t, T.inside, T.inside + 0.38, easeOut);
  return IRIS_MAX * (1 - prog(t, T.irisClose, T.irisClose + 0.36, easeInExpo));
};

// motion-blur windows [from, to, samples]: only where things move fast
const BLUR_WINDOWS = [
  [0.12, 0.62, 6], // line slides in
  [T.pullBack, T.pullBack + 0.6, 8], // box settles
  [T.click + 0.04, T.click + 0.6, 8], // the message flies into the bubble
  [5.35, 6.0, 20], // zoom into the spark
  [6.0, 6.42, 8], // iris opens
  [beat(14), beat(15) + 0.4, 8], // tokens split, maths is cut
  [beat(22), beat(22) + 0.62, 4], // blocks to columns
  [T.meaning, T.meaning + 0.8, 5], // dots fly into the cloud
  [17.85, 18.5, 4], // cloud to ring
  [T.dive, 22.4, 12], // dive through the layers
  [21.95, 24.7, 10], // page tunnel
  [beat(49), beat(51) + 0.45, 4], // goal pills slam
  [T.irisClose, T.zoomOut + 0.72, 20], // back out of the spark
  [T.maths, T.maths + 0.4, 6], // "Maths." slam
];

const V5Scene: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const R = irisR(t);
  return (
    <AbsoluteFill style={{ background: C.white }}>
      {R < IRIS_MAX && <ChatScene t={t} />}
      {R > 0.5 && (
        <AbsoluteFill style={{ clipPath: R < IRIS_MAX ? `circle(${R}px at 540px 960px)` : undefined }}>
          <Interior t={t} />
        </AbsoluteFill>
      )}
      <Ending t={t} />
    </AbsoluteFill>
  );
};

export const V5: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ background: C.white }}>
      <Audio src={staticFile("audio/mix-v5.wav")} />
      <FilmBlur samples={blurSamples(t, BLUR_WINDOWS)}>
        <V5Scene />
      </FilmBlur>
    </AbsoluteFill>
  );
};
