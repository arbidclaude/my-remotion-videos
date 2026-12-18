# Cliptalk style library (reference only)

From github.com/Cliptalk/claude-motion-graphics (MIT, commit 0e0c431, Dec 9 2026), saved Dec 18.
Gallery: https://www.cliptalk.pro/claude-motion-graphics

- `styles/`: 64 style cards from the most-liked Claude motion-graphics posts. Each has the look,
  type, motion, pacing, a link to the original video and a contact-sheet URL (cdn.cliptalk.pro).
  `styles/INDEX.md` groups them (bold reels, clean launches, illustrated, etc.).
- `craft.md`: concrete numbers (type sizes, hold times, staggers, one entrance + one move ease,
  when each transition is earned). `qa.md`: its automated check list.

We do NOT use the skill itself: it builds single-file HTML with GSAP, which our Remotion guardrails
forbid. Use these only as style vocabulary and as a checklist; build in Remotion as usual.
