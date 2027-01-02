# Cold Perimeter: bugs, animations and visual upgrades

Hi Claude. The game works and looks great, so **keep the setting, the weapons, the mission and the controls as they are**. I recorded about 4½ minutes of play, and another Claude then ran the published version (`1798838812-281c`) to find out what causes each problem. Please start right away, no plan needed.

**Attached:**
- `cold-perimeter-code.md`: 33 exact changes (find this, replace with that). They were run together in the real game.
- `cold-perimeter-preview.jpg`: before and after pictures, and every new animation.

Work in this order: part 1, part 2, part 3, then part 4. Change numbers below refer to the code file.

---

## 1. Bugs, with tested fixes

| Seen in the video | What was wrong | Result after the fix | Changes |
|---|---|---|---|
| **1:18** I lost about 20 health right after a restart, with nobody near | Running downhill and jumping counts as a big fall. `land()` looks only at vertical speed | Routes from the start that hurt you: 38 of 40 before, 0 of 40 after. Real falls still hurt | 1, 2 |
| **3:38** A guard ran past me at 2 to 5 m without shooting | In `s_fight`, only `flank` guards stop when they see you close up, not `run` guards | Before: 36 seconds of guards running past in plain view, 0 shots. After: they stop within 0.1 s | 3 |
| Not in the video: **an old alarm goes off in a new run** | `AI.reset()` keeps delayed events from the last run | Before: alarm 5.2 s after a restart. After: none | 4 |
| Not in the video: **rifle shots never raise the alarm again** if you load within about 3 s of firing | The flag `sh` stays on | Works again after loading | 4 |
| **1:05, 4:25** A guard turns solid white when he fires near me | His muzzle light is half a metre from his own chest | He stays visible, with a small flash | 5, 6, 7 |
| **1:04, 3:56, 4:15** My sleeve glows white in huts and under floodlights | Bright light on a near-white sleeve, with no limit | The camouflage is visible everywhere | 8 |
| **3:56, 4:16** Doors are pure black with one white line | The lamp hangs right above them, so the maths gives their front no light | You can see the wood and the blue paint | 9 |
| **1:04** The knife is a thin line, and the stab shows the cut-off end of the arm | Small blade, and the arm swings too far across | Bigger steel blade, and the arm end stays off screen | 11, 31 to 33 |
| **1:05** When I die, legs and a rifle fill the screen | The camera just drops | It turns to the guard who shot you | 26, 27 |
| **4:24** I could save with almost no health while being shot at | `canSave()` doesn't check for a fight | Blocked while a guard can see and fight you | 28 |
| **1:36** "Don't leave him in the open" about a guard up in a tower | The line plays for every kill | Skipped for tower guards | 29 |

Changes 28 and 29 ran without errors, but those two situations weren't played out, so check them.

**Check the difficulty after change 3.** Close guards now fire about twice as often. If Normal feels unfair, lower the guards' accuracy a little within 9 m, and don't undo the fix.

---

## 2. New hand animations

Until now the gun just dropped off screen while I did things. These use the hands already in the game and a few simple tool models (changes 10 to 25).

| Action | What you see | Length |
|---|---|---|
| Cut the fence | Two hands on bolt cutters that snap shut with each snip sound | 2.9 s |
| Climb a ladder | Hand over hand, in step with the climbing sounds | follows your speed |
| Climb up a ledge | Both palms reach the edge, then push down | follows the climb |
| Open or close a door | The left palm pushes it | 0.5 s |
| Pick something up | The left hand grabs it and brings it back | 0.5 s |
| Hack the computer | Both hands type, with short pauses | whole hack |
| Plant a charge | Carried up, pressed on, then armed with a finger | 2.5 s |
| Use a med kit | An injector goes into the left forearm | 1.6 s |
| Cut the power | The left palm pushes the switch | 1.1 s |

The ladder, fence, door, pick-up and med kit were played with the real controls. The climb, hacking, charge and power ones were only checked as poses, so try those in the mission.

They are good first versions. Two things to polish: the fingers should close around the ladder rungs, and the injector is partly hidden behind the arm.

---

## 3. Still needed (not built or tested, so use your judgement)

**Animations**
1. **Guard reload:** he crouches for 2.3 s but his hands don't move. Left hand from the handguard to the magazine (0 to 0.5 s), down to the belt (0.5 to 1.0), back up (1.0 to 1.6), then the bolt (1.7 to 2.1).
2. **Guard calling the alarm:** he has 3.1 s before it goes off. Show him with a hand on his shoulder radio, so I know I can still stop him.
3. **Silent takedown from behind:** left hand over the mouth, knife in, then lower him to the ground. About 1.1 s, camera 15 cm closer, no loud thud.
4. **Guard hit reaction:** turn the shoulder that was hit about 12° back for 0.25 s, plus one half step.
5. **Sprint pose:** the gun lies sideways across the bottom of the screen. Tilt the barrel up across the chest and lower it, so it covers less.
6. **Shell casings:** you hear them but never see them. Throw one brass casing to the right per shot, spinning, gone after 0.6 s. The model `case` is already in the tool list.

**On-screen information**
1. **Claude's round chat button covers my reserve ammo and saves** in the bottom right corner. Move `#right` up by about 60 px.
2. **Subtitles are hard to read** over the gun and snow. Add a soft dark strip behind them.
3. **The F prompt hides behind the gun.** Move it up, just under the crosshair.
4. **I died twice with an unused med kit.** Below 45 health, show "H: use med kit" in the middle for 3 seconds. The radio tells me to look for kits even when I have one.
5. **Hit feedback:** a small white tick on a hit, a red one on a kill, each for about 0.12 s, with an option to turn it off.
6. **End screen:** say what killed me, such as "Shot by a guard, 6 m away" or "Fell".
7. **Map:** the task list covers part of the map and my own marker. Put it in a side column, and make the legend text bigger.

**Tower guards**
- I fired about 25 pistol shots from below at 0:40 and hit nothing. The game is right, because his wall hides him from close range, but it felt broken. Show sparks on the wall where shots land, and let me **shoot out the searchlight**.
- The light's glare is a big white ball that hides the whole platform. Make it about half the size.

---

## 4. Ideas to make it feel like IGI and Call of Duty

Use them as inspiration only. Please don't copy their names, logos, maps or sounds.

1. **Mission opening (about 6 s):** binocular view of the yard, three targets marked one by one, then the view lowers into my hands.
2. **Breath in the cold:** a small puff every 4 s, faster after running.
3. **Snow on the gun and sleeves** that builds up slowly outside and melts indoors.
4. **Bullets passing close:** a tiny camera kick and a short blur at the edge of the screen.
5. **The last guard in a fight:** music drops out for half a second, then one low note, so I know it's over.
6. **Snow under lamps (1:57, 2:46)** turns into flat yellow-white. Lower the highest exposure (`2.7` in `main.js`) towards 2.0 and check you can still see in dark places.
7. **Smaller download:** `workshop/backup.json` (5.4 MB) is published with the game but never used. Keep a copy, then leave it out.

---

## When you're done

Play these yourself and tell me the result of each:
1. Run down the first hill, jumping all the way. No health lost.
2. Raise the alarm, restart, and wait 15 s. No alarm.
3. Let a guard see you from 5 m. He stops and shoots, and you can see him while he fires.
4. Stand in the control tower and every hut with the rifle. The sleeve is never solid white.
5. Look at every door from both sides. None is black.
6. Do all nine actions in part 2, and switch weapon straight after each one.
7. Die to a guard, then die from a fall.

Then tell me what you changed, what you skipped and why.
