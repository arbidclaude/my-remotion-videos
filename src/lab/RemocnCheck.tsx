// Smoke test for Remocn components (installed with scripts/remocn-add.mjs).
import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { SANS } from "../premium/fonts";
import { RGBGlitchText } from "@/components/remocn/rgb-glitch-text";
import { KineticMorphText } from "@/components/remocn/kinetic-morph-text";

// Remocn components read their font from --font-geist-sans; point it at our Inter.
export const RemocnCheck: React.FC = () => (
  <AbsoluteFill style={{ ["--font-geist-sans" as string]: SANS }}>
    <Sequence durationInFrames={50}>
      <RGBGlitchText text="GLITCH" fontSize={180} glitchAt={10} glitchDuration={20} intensity={14} />
    </Sequence>
    <Sequence from={50} durationInFrames={100}>
      <KineticMorphText text="MORPH" fontSize={180} />
    </Sequence>
  </AbsoluteFill>
);
