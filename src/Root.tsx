import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { V1, V1_DURATION } from "./v1/V1";
import { V2, V2_DURATION } from "./v2/V2";
import { V3, V3_DURATION } from "./v3/V3";
import { V4, V4_DURATION } from "./v4/V4";
import { V5, V5_DURATION } from "./v5/V5";
import { V6, V6_FRAMES } from "./v6/V6";
import { V7, FRAMES7, FPS7 } from "./v7/V7";
import { ToolkitCheck } from "./lab/ToolkitCheck";
import { RemocnCheck } from "./lab/RemocnCheck";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition id="V1-YourDot" component={V1} durationInFrames={Math.round(V1_DURATION * 30)} fps={30} width={1080} height={1920} />
      <Composition id="V2-GetThe60" component={V2} durationInFrames={Math.round(V2_DURATION * 30)} fps={30} width={1080} height={1920} />
      <Composition id="V4-StudyTips" component={V4} durationInFrames={Math.round(V4_DURATION * 30)} fps={30} width={1080} height={1920} />
      <Composition id="V5-HowClaudeWorks" component={V5} durationInFrames={Math.round(V5_DURATION * 30)} fps={30} width={1080} height={1920} />
      <Composition id="V7-ThinkItThrough" component={V7} durationInFrames={FRAMES7} fps={FPS7} width={1080} height={1920} defaultProps={{ audio: false }} />
      <Composition id="V6-BuiltDifferent" component={V6} durationInFrames={V6_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ bgm: true }} />
      <Composition id="V3-OnRepeat" component={V3} durationInFrames={Math.round(V3_DURATION * 30)} fps={30} width={1080} height={1920} />
      <Composition id="Lab-ToolkitCheck" component={ToolkitCheck} durationInFrames={120} fps={30} width={1080} height={1920} />
      <Composition id="Lab-RemocnCheck" component={RemocnCheck} durationInFrames={150} fps={30} width={1080} height={1080} />
    </>
  );
};
