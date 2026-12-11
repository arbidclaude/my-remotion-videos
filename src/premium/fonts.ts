import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

const faces: [string, string, string][] = [
  ["Inter", "500", "inter-latin-500-normal.woff2"],
  ["Inter", "600", "inter-latin-600-normal.woff2"],
  ["Inter", "700", "inter-latin-700-normal.woff2"],
  ["Inter", "800", "inter-latin-800-normal.woff2"],
  ["JetBrains Mono", "400", "jetbrains-mono-latin-400-normal.woff2"],
  ["JetBrains Mono", "500", "jetbrains-mono-latin-500-normal.woff2"],
];

for (const [family, weight, file] of faces) {
  loadFont({ family, weight, url: staticFile(`fonts/${file}`), format: "woff2" });
}
// serif italic for single "feeling" words (SIL OFL, see public/fonts/InstrumentSerif-OFL.txt)
loadFont({ family: "Instrument Serif", weight: "400", style: "italic", url: staticFile("fonts/instrument-serif-latin-400-italic.woff2"), format: "woff2" });

export const SANS = "Inter, sans-serif";
export const MONO = "'JetBrains Mono', monospace";
export const SERIF = "'Instrument Serif', serif";

// Variable fonts for kinetic typography (SIL OFL, see public/fonts/*-OFL.txt).
// Animate weight with `fontVariationSettings: "'wght' 100..900"` (or fontWeight),
// and Roboto Flex width with "'wdth' 25..151" plus its extra axes (GRAD, XTRA, YOPQ...).
loadFont({ family: "Inter Variable", weight: "100 900", url: staticFile("fonts/inter-variable-latin-wght.woff2"), format: "woff2" });
loadFont({ family: "Roboto Flex", weight: "100 1000", stretch: "25% 151%", url: staticFile("fonts/roboto-flex-variable-latin-full.woff2"), format: "woff2" });

export const SANS_VAR = "'Inter Variable', sans-serif";
export const FLEX = "'Roboto Flex', sans-serif";

// Regular serif for chat-style answers (SIL OFL, see public/fonts/Newsreader-OFL.txt).
loadFont({ family: "Newsreader", weight: "200 800", url: staticFile("fonts/newsreader-variable-latin-wght.woff2"), format: "woff2" });
export const SERIF_TEXT = "Newsreader, Georgia, serif";
