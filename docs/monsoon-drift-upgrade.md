# Monsoon Drift: sound, visuals and CrazyGames upgrade

Hi Claude. This is for my racing game **Monsoon Drift**. Please read all of this, then **start building right away**. You don't need to send me a plan first.

I've attached `monsoon-drift-sounds.zip`: 26 real recorded sounds, 1.3 MB in total. You write all the code.

**Three rules for everything below**
1. **It must not run slower than now, especially on phones.** Compare the frame rate before and after.
2. **Don't change** the car handling, the tracks, the menu style or the music.
3. **Keep it small.** The whole game should stay under 10 MB.

Work in this order: CrazyGames fixes, sounds, visuals, then reasons to keep playing. If it's too much for one go, finish the first three properly and do the last part next.

---

## 1. CrazyGames fixes

I want to publish on CrazyGames. Someone checked the current code against their rules. Already fine: file size, relative paths, keyboard and touch controls, SDK muting, gameplay start and stop, and one click to start. These still need fixing:

| Problem now | What to do |
|---|---|
| **Ads can play over a race.** `adBreak` in `platform.js` gives up after 5 seconds and starts the race, but the ad can still arrive later. | Keep the buttons blocked until the SDK calls `adFinished` or `adError`. Show "Getting the next race ready". Use a 30-second safety limit only. If an ad still starts after that, pause the race and mute until it ends. Mute only once the ad has started. |
| **Two saves.** It writes to the SDK and to `localStorage`. | On CrazyGames, read and write only through the SDK's data module. Use `localStorage` only outside CrazyGames. |
| **Dial text is too small on phones.** The dial is 104 px wide in portrait, so its labels are about 8 px. The minimum is 11 px. | Make the dial about 128 px wide in portrait and size its text from its real width, so it never drops below 11.5 px. Move the hint above it so they don't overlap. |
| **Blurry on phones.** Automatic quality drops to 0.55 resolution, so the picture looks blocky. | Cut other things first, in this order: reflection size and distance, then spray amount and bloom steps, then distant detail. Lower the resolution last. Stop at 0.72, and go to 0.6 only if it's still under 25 fps. Clear old saved resolution values so current players get the sharper picture. |
| **Notches and phone edges.** The CSS uses `env(safe-area-inset-*)`. | Use `var(--safe-area-inset-top, env(safe-area-inset-top, 0px))`, and the same for the other sides. |
| **Sound on iPhone** can stay silent after a call or a tab switch. | Resume the audio on `touchend`, `click` and `keydown` whenever it isn't running. |

Also check:
- all text is at least 11 px in an 800 × 450 window
- there are no outside links and no custom fullscreen button
- nothing depends on the Escape key
- it plays the same at 60, 120 and 144 Hz

---

## 2. Real sounds

Unzip the files into `sounds/` next to `js/`. All of them are CC0, so they're free to use without credit. Keep `CREDITS.md` with them.

**How to load them**
- Download them in the background after the first menu appears, so they never slow the start.
- Load them by relative path with `fetch` and `decodeAudioData`.
- Keep today's computer-made sounds as a backup, used until a file has loaded or if it fails.
- Keep using the current effects volume, music volume, mute and limiter.

### One engine per car

Each car has two loops: one recorded at low revs and one at high revs. Play both all the time and blend between them as the revs rise.

- **Target pitch** = `idle + (top - idle) * revs`, where `revs` is the existing 0 to 1 value.
- **Playback speed of each loop** = target pitch ÷ that loop's base pitch.
- **Blend** from low to high across the range in the table, using an equal-power crossfade so the volume doesn't dip.
- Smooth every change over about 0.04 seconds so it never clicks.

| Car | Character | Low base | High base | Idle | Top | Blend between revs |
|---|---|---|---|---|---|---|
| Kite GT (`kite`) | light coupe | 42.7 | 72.7 | 32 | 138 | 0.20 and 0.45 |
| Heron V8 (`heron`) | deep V8 | 113 | 151 | 85 | 205 | 0.30 and 0.55 |
| Razorbill (`razor`) | high-revving racer | 131 | 149 | 105 | 285 | 0.15 and 0.40 |
| Comet R (`comet`) | turbo prototype | 100 | 162 | 75 | 260 | 0.20 and 0.45 |

Files are named `engine-kite-low.wav`, `engine-kite-high.wav` and so on.

- Make the engine louder and brighter on the throttle, and softer and duller when coasting. A low-pass filter from about 900 Hz to 9,000 Hz works well.
- Dip the engine briefly on each gear change and play `gear-shift.mp3`. For the Comet R, also play `turbo-blowoff.mp3` quietly.
- In the garage, play a short rev when I switch cars, so I can hear the difference before buying.

### Loops

These `.wav` files are already seamless, so set `loop = true` and change only their volume and speed.

| File | When |
|---|---|
| `tyre-skid-loop.wav` | Drifting and hard braking. Volume follows the slide, and the pitch rises slightly with speed |
| `nitro-loop.wav` | While nitro is on. Fade it in and out over 0.1 seconds |
| `wall-scrape-loop.wav` | While rubbing along a wall. The `scrape` event has no sound today |
| `rain-loop.wav` | Rainy tracks, quiet, following each track's rain amount |

### Single sounds

Vary the pitch by about 3% each time so repeats don't sound copied.

| File | When |
|---|---|
| `bump-1`, `bump-2`, `bump-3` | Light contact. Pick one at random, louder for harder hits |
| `crash-1`, `crash-2` | Hard hits, when the event's `k` is above about 0.42 |
| `nitro-start` | Nitro begins |
| `near-miss` | "Close one" |
| `pass-by` | A rival or traffic car goes past quickly. Pan it left or right |
| `coin` | Picking up a coin |
| `coin-tick` | Coins counting up on the results screen |
| `thunder` | 0.4 to 1.2 seconds after lightning, on stormy tracks |
| `win-cheer` | First place only |

Keep the current sounds for the countdown, Go, lap, drift points and menu clicks. They fit the music.

**Levels:** the engine sits underneath, and crashes, nitro and the cheer stand out. Allow about 14 single sounds at once, and never let the total distort. In my last recording everything was the same loudness, so let quiet moments be quiet.

---

## 3. Visuals

**Drift smoke**
- Thicker smoke that changes colour as the drift score climbs: normal, then gold `#f2b134`, then hot red-orange `#ff5a2e`, then electric cyan `#5fe0ea`.
- Blend smoothly between colours, and keep the smoke matched to the light on each track so it doesn't glow at night.
- Check what a normal corner scores, then set the steps at about 1, 2 and 4 times that.
- On phones, use fewer but denser puffs, so the smoke costs no more to draw than it does now.

**Drift points**
- Make the number about 60% bigger, in the same colour as the smoke, with a small pop at each new colour.
- When the drift ends, the points jump up as "+340" with "x2" beside it, hold for a moment, then fade. If I crash, they drop away in grey instead.

**Speed and nitro**
- Thin speed lines at the edges of the screen at high speed and during nitro. Draw them inside the existing final pass, not as an extra layer, and keep the middle clear.
- When nitro starts: a short kick lasting about 0.4 seconds. The view widens, the exhaust flames double in length then settle, and a quick cyan puff bursts out behind the car.

**The win moment**
- Crossing the line first: the cheer, confetti in the game's red, cream and gold for about 3 seconds, and a slow camera move around the car.
- On the results screen: the place slams in, the rows arrive one after another, then the prize, pickups and drift coins are added one at a time while the total counts up with ticks. My purse at the top counts up too.
- It should take under 2.5 seconds. "Race again" works straight away, even in the middle of the count.

**Reduced motion:** if the device asks for it, turn off the speed lines, the nitro kick and the pops.

---

## 4. Reasons to keep playing

CrazyGames' first launch is a test. The numbers to aim for are 10 minutes or more per visit, and 10 to 15% of players coming back the next day.

1. **Closer races.** I won by almost 11 seconds. On Normal, a good race should usually end within 1 to 3 seconds. Rivals should make small mistakes and fight back, but never teleport or suddenly speed up in front of the player.
2. **Championship.** All five circuits in a row with points for each place, a table between races, and a trophy and a big coin prize at the end. Save it so I can stop and continue later.
3. **Daily challenge.** One goal a day, the same for everyone, worked out from the date so it needs no server. For example: "Score 2,000 drift points in one lap on Old Fort". Show a streak for playing on several days, with a small coin bonus.
4. **A next goal on the results screen.** Always show one, such as "120 more coins for the Heron V8".

---

## 5. Check before you finish

- [ ] Race all five circuits with no errors in the console
- [ ] The frame rate is the same or better than before, on Low and Medium
- [ ] Portrait phone, sideways phone, 800 × 450 and full desktop: nothing overlaps or gets cut off
- [ ] All four engines sound different, with no clicks when they loop, change gear or pause
- [ ] Muting, switching tabs and pausing silence everything, and the sound comes back
- [ ] With the sound files missing, the old sounds still play
- [ ] An ad that arrives late never plays over a race
- [ ] My saved coins, cars and best times are still there

When you're done, tell me in simple words what changed, what you couldn't test, and what I should try on my own phone.
