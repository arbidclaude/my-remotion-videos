# Ghost Tide v3: feedback, please build v4

Hi Claude. **v3 is a huge improvement, thank you.** I recorded two more play sessions, and this is a review of both. Please make **GhostTide-v4.rbxlx**.

- Build on v3. Don't restart, and don't remove what works.
- Reply with a short plan first, then wait for my "build it".
- Times like (1:02) are from my main 4-minute recording. Times like (clip 0:15) are from a short boss clip. You may not see them, so each problem is described in full.
- You can read the scripts and I can't judge them from a video. If something here doesn't match the code, tell me.

## Keep these, they're great
- The wood, brass and torn-paper style, the 3D icons, and the sword rack.
- The title screen with the big moon.
- The real island shapes with hills, rock arches, crystals and the dock bridges.
- The lifebuoy health bar and the dash button that refills.
- The five upgraded swords, each with its own shape and ability.
- Step-by-step hints, Old Marlow, crafting the key, and the light beam showing the way.
- Captain Dreadmoor: the silhouette entrance, three phases and attack warnings.
- Coins flying to the counter, and the ghost dash.

## 1. New: a death screen (most important)

**Now:** my character breaks into blocks and my head rolls away. The health bar says 0, the rest of the screen stays the same for about 3 to 4 seconds, and then I suddenly stand at the start (1:03 and 2:14). Nothing says that I died, what killed me, or what I kept.

**The idea: "The tide took you."** Being defeated should feel like being pulled under the ghostly sea.

| Time after death | What happens |
|---|---|
| 0.0 s | Very short slow-motion feel on my screen only, a deep underwater thud, music becomes muffled |
| 0.0 to 0.4 s | All other panels slide away. Colours fade towards cold green-grey |
| 0.2 to 1.0 s | Dark sea-green water **rises from the bottom of the screen** with a wavy, foamy edge and a few bubbles. My character sinks instead of breaking into blocks |
| 0.7 s | Title: **"The tide took you"** in the same font as the game title |
| 1.0 s | A torn paper note with the information below, then the button |
| On button press | The water drains downward and I'm back at the island's start, with the protective bubble that already exists |

**On the paper note:**
- What defeated me, with its 3D icon: "Defeated by: Jellyfish".
- One useful tip for that enemy. For example: "Jellyfish shock everything inside the orange circle. Dash out before it fills."
- "You kept: 156 coins, 7 Jelly Goo", so players know nothing is lost.
- My best "hits in a row" for that life.

**Buttons:**
- One big paper button: **"Swim back"**. It also works with Space, Enter and the controller, and has a 10-second countdown that returns the player automatically.
- A smaller **"Sword rack"** button, only if I can afford a better sword.

**For the boss,** change the text: "Captain Dreadmoor had 38% left", plus the button "Face him again", which puts me near the arena.

**Rules**
- The button must be usable after about 1 second. Never make people wait for the animation.
- If a player dies again within 30 seconds, use a faster version.
- No red flashing, no gore, and don't sell revives on this screen.
- It must fit a phone screen.

**Technical notes**
- Turn off `Players.CharacterAutoLoads` and let the **server** respawn the player after the button press or the countdown. The server must check that the player is really dead and ignore repeated requests. Load the first character yourself too, or nobody will spawn when joining.
- Always respawn on the server after the countdown, even if the player's screen never answers, so nobody gets stuck.
- Set `Humanoid.BreakJointsOnDeath = false` on the server so the character stays in one piece.
- Set `ResetOnSpawn = false` and `IgnoreGuiInset = true` on this screen.
- The server should remember the last enemy that did damage, so "Defeated by" is always correct. Handle falling into the sea and the Reset button too.

## 2. Lighting: too bright and washed out

This is now the biggest visual problem.
- **Island 1 is overexposed.** The sand near the crystals turns into a flat, glowing mint-white area, and the start area glows bright yellow (0:10, 0:28, 1:00). My character and even the sword turn almost pure white.
- **It hides attacks.** The orange warning circles are pale on that ground, so players get hit by something they can barely see.
- Reduce the brightness and range of those lights, lower Bloom, and use fewer, softer lights. Keep it a **moonlit night**: dark blue shadows, soft moonlight, small warm lamps.
- Rule: the ground must never reach white. The brightest things should be attacks, ghosts and treasure.
- **Ground on islands 2 to 4** looks like coloured TV noise, with red, green and blue specks, because a rough texture is lit by strongly coloured lights. Use calmer terrain materials and less saturated light.

## 3. Attack warnings must always be readable

- **Circles disappear into the hills.** On uneven ground, parts of the orange circle are cut off and only strange pieces remain (0:46, 1:00). Follow the ground: use several small pieces placed with raycasts, or a ring that sits slightly above it.
- **Boss warnings stick out over the sea** as huge flat orange sheets (clip 0:04 and 0:12). Cut them off at the island's edge.
- **The boss's wave** is a flat, see-through blue slab (clip 0:06). Make it a real wave with foam, a curved top and one clear gap.
- Give every warning a bright outline, not only a fill, so it works on any ground colour.

## 4. Fair fights

- **The jellyfish chain hits.** At 1:00 to 1:03 I went from 32 to 19, 3 and then 0 in about three seconds, with several overlapping circles. Let only **two enemies attack at the same time**. The others circle and wait.
- After a hit, give the player about 0.6 s when they can't be hit again.
- **"He's worn out. Strike now!" is on screen most of the boss fight,** even while he is moving far away. Show it only during a real opening of 2 to 3 seconds, and make him kneel or lower his sword so I can see it without reading.
- Check the boss's health against the sword a normal player has by then. With the Coral Blade I removed only about 6% in 30 seconds. A good length is 3 to 4 minutes.

## 5. The boss: make him the highlight

- **His name and health bar cover his face** when I stand close, and messages like "Dodged!" land on top of him (2:46, 2:51). Move the boss bar to the very top, slimmer, and put short messages at the side.
- **He looks more basic than the rest of the game:** big flat blocks, plain magenta eyes and a magenta blob underneath. Give him a torn coat, a tattered hat, a beard with some movement, a ghostly fading tail, dark materials with small glowing details, and a sword with a real blade shape.
- When he is close he fills the whole screen (2:59). Pull the camera back a little during the fight, and fade him if he blocks the player.
- **Each phase should look different,** such as his ship's lanterns turning on, rain and lightning, then green fire.
- **The Ghost Tide started in the middle of the fight,** and its announcement covered the centre of the screen (3:54). Pause its timer during boss fights, or make it part of his last phase on purpose.

**Victory is too small.** After a whole game, I get a little box for a few seconds, he turns into a plain white shape, and another message hides behind the box (clip 0:15 to 0:19). Please add:
- A long final hit pause, then he breaks apart into ghostly light that rises to the moon, and the sky clears.
- A full "Victory" screen in the same style as the death screen: your time, your best hits in a row, the coins earned.
- A treasure chest with a special reward, such as the Captain's Hat, and a reason to continue: harder version, new title, or a secret area.
- After that, hide the empty boss bar. "The Captain returns in 0:57" can be a small note at the side.

## 6. Sea and horizon

- **During the Ghost Tide, the sea becomes one flat bright green colour** like a green screen (4:01, and the whole clip). Keep it dark, with green glow only on the wave tops, foam and mist.
- The rocks on the horizon are plain black rectangles. Use a few irregular shapes, partly hidden in fog.
- Add gentle foam where the water meets the islands, and moonlight on the water.

## 7. Small menu fixes

- **The large sword preview is often empty** for a moment when I open the rack or click another sword (3:26, 3:30, 3:32). Prepare the models earlier and keep the old one visible until the new one is ready.
- The preview turns until the sword is seen edge-on and looks like a thin line. Swing it gently left and right instead of a full circle.
- Dark handles disappear on the dark background, and the Rusty Cutlass is almost invisible in the weapon slot. Add a soft light behind the swords.
- The ability text on the paper is small and pale grey. Make it darker and bigger.
- "Buy the one before first" sounds strange. Write "Buy Stormcaller first", using the real name.
- "You're safe while you read" is sometimes missing (3:24), so I can't tell whether I'm protected. Make it always true and always shown, or don't let menus open during the boss fight.
- The "Craft a key" and "Use Shipwreck Key" prompts are still the grey Roblox default. Make them wood and paper, like everything else.
- The goal panel covers the gate's sign when I walk up to it (1:38). Fade it near gates.
- On the title screen, the title first appears in a plain font and then changes. Load the font before showing it.
- The sword trail still sometimes shows as a flat, pale rectangle (2:28). Make it a thin curved streak that fades at both ends.
- Announcements like "Shipwreck Key" cover the middle of the screen for several seconds while I'm walking (1:33 to 1:36). Make them smaller, higher and shorter.

## 8. If there's time

- Landmarks you remember: a huge broken ship on island 2, a whale skeleton or sunken temple on island 3.
- A reason for each animal to feel different: sharks circle and rush in, rays glide past and drop shocks, deckhands block for each other.
- Small life everywhere: fish shadows, seagulls, swaying plants, drifting fog, lantern flicker.
- Sounds for every button, hit, dash, death and victory. Give me a list of the sounds that still have no ID.

## Suggested order
1. Death screen, then the victory screen with the same parts.
2. Lighting on all islands, and readable attack warnings.
3. Fair fights and boss fixes.
4. Sea, horizon and small menu fixes.
5. The extras in section 8.

**If that's too much for one version, do steps 1 and 2 completely as v4 and the rest as v5.**

## Before you send v4, check
- [ ] Dying to each enemy, to the boss, by falling in the sea and by using Reset all show the death screen with the right cause.
- [ ] The player always comes back, even without touching anything.
- [ ] Coins, materials and swords are the same before and after dying.
- [ ] Joining the game still works: the character spawns normally.
- [ ] No ground is pure white, and warning circles are complete on hills.
- [ ] Never more than two enemies attack at once.
- [ ] No sword preview is empty.
- [ ] Every script passes a syntax check, and there are no made-up asset IDs.
- [ ] You tell me what you couldn't test and exactly what I should try.
