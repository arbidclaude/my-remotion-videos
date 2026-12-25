# Jarvis: visual upgrade

Hi Claude. You've nearly finished building my Jarvis, and it works. **Now I want it to look great.** This message is only about looks and motion. Please don't change how Jarvis hears, thinks, talks or controls anything, and don't add new features.

I'm attaching **`jarvis-filament-demo.html`**, a working example of the look. Open it in a browser and watch it for about 40 seconds before you start. **This is the look I want.** It replaces our blue rings, the glowing centre and the sound bars. Match it as closely as you can.

**Start building right away.** You don't need to send me a plan or wait for my approval. When you're done, tell me briefly what you changed, where each thing we already had went, and anything that didn't fit.

---

## 1. The idea: Jarvis is one lit wire

Most Jarvis screens are blue rings, spinning dials and fake numbers. Ours is a single glowing wire, like the filament in an old bulb. **How hot it is shows how busy he is**, so I can tell what he's doing from across the room.

| State | What the wire does |
|---|---|
| **Asleep** | A thin, dead, grey-brown loop with no glow |
| **Idle** | A dim ember, breathing very slowly |
| **Listening** | Catches light the moment he hears me, then ripples with my real voice |
| **Thinking** | Tangles into a slow knot while one bright spot runs along it |
| **Speaking** | Turns amber to white-hot and moves with his real voice, most at the top |
| **Asking permission** | Untangles and unrolls into a straight line above the question |
| **Error** | Flickers, then goes dim, with a plain sentence saying what went wrong |

There is only ever **one** wire. It changes shape and never gets swapped for another object.

**If we ask permission before doing things,** the line above the question is also the timer. It burns down like a fuse from right to left. If it runs out, the answer is **no**. If our questions have no time limit today, just keep the line lit.

## 2. What we already have, and where it goes

Every function on our current screen stays and keeps working. Only the look changes.

| Now | In the new look |
|---|---|
| Blue rings and glowing centre | The wire |
| Sound bars | Gone. The wire moves with the sound instead |
| Green for listening, orange for working | Gone. The wire's heat and shape show it |
| "Listening" and "Speaking" labels | Gone from view, but keep them for screen readers |
| Live steps, like "Clicking Play button" | Small grey text under what I said, while the wire is in its **thinking** shape |
| What I said, and his reply | As in the demo: mine small and grey, his large and serif |
| "Say Hey Jarvis" and the "Try:" list | Small grey text on the right, only while he's idle and nothing has been said yet |
| "Or type a command" box | Bottom right, in line with the words. Plain dark fill, no blue border |
| "Hey Jarvis: on", "Speech: on", Settings | Bottom left, small and grey, under the wire |
| The spaced-out "JARVIS" title and the clock | Remove both. Windows already shows them |

If we don't have one of the demo's states yet, such as asking permission, skip it and tell me. Don't build it as part of this.

## 3. Layout

- Wire on the left, words on the right, lots of empty space.
- **What I said:** small and grey. **What Jarvis says:** large, in a serif font. No chat bubbles.
- Each word appears as he says it, in amber, then cools to cream.
- Show one exchange at a time.
- When an answer needs more than words (a list, a timer, the weather), show it under his reply as plain, well-spaced text. No grid of cards.
- Open the window wide, like the demo. If I make it narrow, the wire moves to the top.

## 4. Exact values

| Thing | Value |
|---|---|
| Background | `#0A0C0B` |
| Main text | `#F3EAD9` |
| Quiet text | `#8D8A80` |
| Wire, cold to hot | `#36322E` → `#682A14` → `#C4501B` → `#FF8A30` → `#FFBE68` → `#FFF4E0` |
| Jarvis's words | Newsreader, 28 to 50 px, line height 1.2 (free licence, already inside the demo) |
| Everything else | Segoe UI, 18 px, never under 15 px |
| Things arriving | fast start, soft landing: `cubic-bezier(.16,1,.3,1)`, 0.3 to 0.5 s |
| Things leaving | about half that time |
| Wire changing shape | a spring with almost no bounce, not a fixed-length animation |

**Light:** only one bright thing on screen at a time, and it should be the thing that's moving. The soft glow in the room follows the hottest part of the wire and fades naturally, with no visible edge.

## 5. Please don't use

- Blue or cyan "hologram" colours, spinning rings, radar sweeps or hexagons
- Dot grids or line grids in the background
- Fake data, such as made-up percentages, scrolling code or "SYSTEM ONLINE"
- Small all-capitals labels in a typewriter font
- Purple gradients, glass cards, or glow on everything
- Emojis as icons
- Text that keeps moving after it has arrived

## 6. How to connect it

The demo has a small set of commands. If our interface is a web page (including Electron, Tauri or pywebview), use its code directly:

```js
jarvis.setState('listening')   // asleep, idle, listening, thinking, speaking, error
jarvis.setLevel(0.6)           // 0 to 1: live loudness of my mic, or of his voice
jarvis.you('what I said')
jarvis.reply('his full answer')
jarvis.word(3)                 // light up word number 3 (the first word is 0)
const ok = await jarvis.ask({ title: 'Send this to Rafi?', more: 'the message',
                              yes: 'Send it', no: 'Don’t send', seconds: 20 })
```

- **Use real sound levels.** The demo fakes them with random numbers. Measure the loudness of the mic and of his voice about 30 times a second and pass it to `setLevel`.
- **Time the words to his voice.** If our voice tool gives word timings, use them. If not, spread the words across the length of the audio by how long each word is.
- **If we have permission questions,** keep our spoken "yes" and "no" working, and show the exact action in the question.
- Delete the part marked "Demo only".
- If our interface **isn't** a web page, choose the less risky option yourself: rebuild this look in what we have, or switch only the screen to a web page. Keep a copy of the current screen so we can go back, and tell me which you chose and why.

## 7. Before you say it's done

- [ ] Every state we have looks right in a big window and a small one
- [ ] A very long answer and a one-word answer both fit
- [ ] The wire reacts to my real voice and to his
- [ ] Everything in the table in section 2 still works
- [ ] If we have permission questions, no answer counts as "no", and Escape does too
- [ ] It runs smoothly on my computer, which isn't very powerful. When he's idle or asleep, draw about 15 to 20 frames a second, and stop drawing when the window is hidden
- [ ] It still works with Windows' "reduce animation" setting turned on
- [ ] Send me a screenshot of each state, and tell me what you couldn't test
