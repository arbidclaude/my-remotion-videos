# Jarvis: visual polish, round 2

Hi Claude. The glowing wire look you built is great. This round makes it feel more alive. **Start building right away.** You don't need to send me a plan or wait for my approval.

I'm attaching a new **`jarvis-filament-demo.html`**. It replaces the old demo. Watch it for about 40 seconds, then use it yourself: type a command, click an example, move the mouse near the wire, and click the switches.

**Don't change** how Jarvis hears, thinks, talks or controls anything. The layout, fonts and colours stay as they are.

---

## 1. What's new in the demo

| Moment | What happens |
|---|---|
| **Opening Jarvis** | A spark runs round the dark wire and lights it, then the text fades in |
| **Sending a command** | My words lift out of the typing box into their place. A spark flies to the wire, and heat spreads both ways from where it lands |
| **Thinking** | A stronger, warmer glow. The wire folds into a knot, and its strands pass over and under each other. The bright spot speeds up and slows down |
| **Speaking** | The wire goes white-hot, but its light stays amber. His words nearest the wire catch some of that light |
| **After speaking** | The wire cools down slowly, like a bulb switching off |
| **Task finished** | One bright pulse runs round the wire |
| **Mouse near the wire** | The wire leans gently towards the cursor, so I can tell it's clickable |
| **Example commands** | They appear one after another and turn amber when I point at them. Clicking one runs it |
| **Switches** | "Hey Jarvis" and "Speech" each have a small wire that's lit when on and dark when off |
| **Background** | A faint reflection under the wire, and very fine grain that hides the bands in the dark glow |

## 2. How to put it in

The drawing code is everything inside `const jarvis = (() => { ... })()`. The old commands still work the same way, so you should be able to swap that whole block in, then copy over the new HTML and CSS. **Copy the glow code exactly.** It's drawn at a small size and scaled up, which is what keeps it fast.

New commands to connect:

```js
await jarvis.start()             // once, when the window opens
jarvis.tips(['Open GTA 5'])      // show the examples; jarvis.tips() hides them
jarvis.onCommand = async (text, from) => {   // typed text, or a clicked example
  await jarvis.send(text, from)  // plays the flight and the spark, then starts thinking
  // ...run the command the way we already do
}
jarvis.onWire = () => {}         // the wire was clicked: start listening
jarvis.done()                    // ONLY when a task really worked
```

- **`done()` must be honest.** Call it only when the action succeeded. If it failed, use the error state and say what went wrong. For a normal chat answer, don't call it at all.
- **Don't make me wait for the animation.** Start the real work the moment I press Enter, while the spark is still flying.
- **The switches** in the demo only change their own label. Connect them to our real settings, and show the real state when Jarvis opens.
- Keep the "Say Hey Jarvis" line above the examples.
- Delete everything under "Demo only".

## 3. Three fixes, if you haven't done them yet

1. **Quiet room:** when I click the wire and say nothing, it still ripples strongly. Check that it uses my real mic level, and ignore background noise, so it's almost still in silence.
2. **No speech:** if I say nothing for about 5 seconds, go back to idle without thinking, and show "I didn't hear anything" in small grey text for 3 seconds.
3. **Keep the last answer** on screen until I actually start speaking or send a command.

## 4. Before you say it's done

- [ ] It looks and moves like the demo, side by side
- [ ] Typing, clicking an example, clicking the wire and saying "Hey Jarvis" all work
- [ ] Sending a second command while he's still thinking or talking doesn't break anything
- [ ] The wire follows my real voice and his, and his words appear in time with his speech
- [ ] It's smooth on my computer, which isn't very powerful. If it isn't, first lower the canvas sharpness (`dpr`) to 1, and tell me
- [ ] It still works with Windows' "reduce animation" setting turned on

When you're done, tell me briefly what you changed and what you couldn't test.
