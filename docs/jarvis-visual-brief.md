# Jarvis: visual upgrade

Hi Claude. You've nearly finished building my Jarvis, and it works. **Now I want it to look great.** This message is only about looks and motion. Please don't change how Jarvis hears, thinks, talks or controls anything.

I'm attaching **`jarvis-filament-demo.html`**, a working example of the look. Open it in a browser and watch it for about 40 seconds before you plan anything. The person who wrote this hasn't seen my Jarvis, so fit the ideas to what we really have.

**First, reply with a short plan:** what our interface is built with, which parts of the demo can be used directly, what you'd change on each screen, and anything here that doesn't suit our app. Wait for me to say "build it".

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

**The permission line is also the timer.** It burns down like a fuse from right to left. If it runs out, the answer is **no**. Keep that rule.

## 2. Layout

- Wire on the left, words on the right, lots of empty space. On a narrow window, the wire goes on top.
- **What I said:** small and grey. **What Jarvis says:** large, in a serif font. No chat bubbles.
- Each word appears as he says it, in amber, then cools to cream.
- Show one exchange at a time. Older ones go in a history screen that I open when I want it.
- When an answer needs more than words (a list, a timer, the weather), show it under his reply as plain, well-spaced text. No grid of cards.
- If we have a small always-on-top window, show only the wire, and grow it to the full layout when he speaks.

## 3. Exact values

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

## 4. Please don't use

- Blue or cyan "hologram" colours, spinning rings, radar sweeps or hexagons
- Dot grids or line grids in the background
- Fake data, such as made-up percentages, scrolling code or "SYSTEM ONLINE"
- Small all-capitals labels in a typewriter font
- Purple gradients, glass cards, or glow on everything
- Emojis as icons
- Text that keeps moving after it has arrived

## 5. How to connect it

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
- **Saying "yes" or "no" must work too.** Connect it to the same answer as the buttons.
- **Always show the exact action** in the question: who it goes to and the full message, or which file.
- Delete the part marked "Demo only".
- If our interface **isn't** a web page, tell me in your plan whether to rebuild this look in what we have or switch only the screen to a web page. Explain which is less risky.

## 6. Sound

Optional, and quiet: a soft tick when he wakes, a low hum that fades in while he thinks, and a gentle click when I answer. Use real recordings with a free licence, not beeps made in code. Add a mute setting.

## 7. Before you say it's done

- [ ] Every state looks right, including error and asleep, in a big window and a small one
- [ ] A very long answer and a one-word answer both fit
- [ ] The wire reacts to my real voice and to his
- [ ] No answer to a question counts as "no", and Escape does too
- [ ] It runs smoothly on my computer, which isn't very powerful. When he's idle or asleep, draw about 15 to 20 frames a second, and stop drawing when the window is hidden
- [ ] It still works with Windows' "reduce animation" setting turned on
- [ ] Send me a screenshot of each state, and tell me what you couldn't test
