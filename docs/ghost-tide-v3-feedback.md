# Ghost Tide v2: feedback, please build v3

Hi Claude. I played **GhostTide-v2.rbxlx** and recorded it. Below is a review of that recording and of a fly-over of the map. Please use it to make **GhostTide-v3.rbxlx**.

**The biggest complaint: the menus look AI-made, and the four islands look like the same island recoloured.** Fix those two first.

How to work:
- Build on v2. Don't restart, and don't remove features that work.
- First reply with a short plan, including a description of the new menu style. Wait for my "build it".
- Times like (0:54) refer to my gameplay recording. You may not be able to see it, so each problem is described in full.
- You can read the scripts and I can't judge them from a video. If something below turns out to be wrong in the code, tell me.

## Keep these, they already work
- The crab, turtle and jellyfish are cute and easy to tell apart.
- The turtle's attack circle that fills up before it slams, and enemies glowing red before attacking.
- The pale "recent damage" part on health bars.
- The dash, with ghost copies and white speed lines.
- Critical hits, the combo counter, and shop cards appearing one after another.
- The idea of collecting materials for a key that opens the next gate.

## 1. Menus and on-screen display (top priority)

### Why it looks AI-made
- Everything is the same box: dark navy, rounded corners, thin purple-blue outline. The buttons, goal panel, shop, cards and pop-ups all look like a website dashboard, not a sea game.
- Green, yellow, pink-red and purple are all used as accents with no clear meaning.
- Almost no icons. "Swords", "Settings" and "Test" are plain words in boxes. The coin is a flat yellow circle, and both materials are the same small diamond in different colours.
- Two fonts that don't belong together: a gothic one for titles and the combo counter, a plain one for the rest.

### The new style: "salvaged from a shipwreck"
Choose one material language and use it everywhere:
- **Panels:** dark, wet ship planks with a worn brass edge. Real plank lines, a few nails, slightly uneven edges. Square or cut corners, not rounded ones.
- **Prices, names and goals:** old paper tags or a torn map piece, with dark ink text.
- **Colours:** dark wood, aged brass, paper, plus **one** glowing sea-green for "ghost" things. Red means danger only. Gold means coins only.
- **Fonts:** one display font with a nautical feel for titles, one very readable font for everything else. Use the display font only for big text.
- **No** neon outlines, glassy see-through navy boxes, dot grids or gradient buttons.

You can build this without uploading images: layered Frames, `UIStroke`, `UIGradient` for wood shading, small rotated Frames for cut corners and nails, and **`ViewportFrame`s showing the real 3D sword, coin, shell and goo as icons**.

### Screen by screen

**Title screen (missing).** For about 12 seconds after Play I only saw blurry blue sky (0:07 to 0:19). Some of that may be Studio loading. Then the game appears with the camera inside a dark object and the character not visible (0:20), and the interface shows up tiny before jumping to full size.
- Add a title screen in `ReplicatedFirst`: "GHOST TIDE", a slow camera move across the first island, and a Play button.
- Only show the game once the character, camera and interface are ready. No size jump.

**Right-side buttons.** Three big text boxes that cover the shopkeeper and the action.
- Replace them with two compact icon buttons with small labels: a 3D sword and a ship's wheel or gear.
- "New sword!" currently replaces the word "Swords". Keep the label the same and add a small glowing badge.
- **Hide "Test" and the "Test mode: progress is not being saved" message from real players.** Show them only in Studio, using `RunService:IsStudio()`, and check test actions on the server too.

**Goal panel (top middle).** It covers enemies, and the text is squeezed: "0/10 Jelly Goo" reads as one thing because the two items almost touch, while both sides of the panel are empty.
- Make it a slim paper strip with a 3D icon and count for each item, well spaced.
- Mark a finished item with a tick stamp. When all are done, change it to "Take these to the gate" and point the way.

**Materials are shown twice,** in the goal panel and again under the coins on the left. Show them once.

**"Ghost Tide in 3:50".** This is the game's namesake event, but it's tiny grey text that enemy names cover up. Make it a small moon or tide gauge that fills, and warn players clearly for the last 30 seconds.

**Health and dash bars.** Two plain bars with no labels; nobody can tell that the blue one is the dash.
- Give health a heart or life-ring icon, and turn it red when low.
- Show the dash as an icon with its key (Q), which refills and flashes when ready.

**Weapon slot.** This is the default Roblox box with text, and "Coral Blade" is cut off on both sides (0:58). Hide the default bar with `StarterGui:SetCoreGuiEnabled(Enum.CoreGuiType.Backpack, false)` and show the 3D sword instead.

**Shop.** Five identical cards that only differ in colour.
- Make it a shopkeeper's wooden rack: a list of swords on one side, and the selected sword large and slowly turning on the other.
- Show what I gain: "10 to 18 damage", not only "18 damage".
- For swords I can't afford, show how many coins are missing.
- Give each sword a different shape and one special trait. Now they are mostly the same blade in new colours. Kraken's Fang also touches the top of its frame.
- While the shop is open, darken the game behind it and hide the other panels. At the moment the panels stick out from behind it.
- **Protect the player while the shop is open.** Enemies keep moving, and my health was lower when I closed it (97 before, 92 after).

**New sword pop-up.** A big box covers the middle of the fight right after the shop closes (0:57), while the shop is still shrinking on top of it. Show the reward inside the shop, before it closes.

**Combo counter.** It sits in the lower middle, over the fight. Move it to one side, make it pop on each hit, and grow at 5, 10 and 20.

**Damage flash.** The entire screen turns dark red on every hit, even for 6 damage, and leaves an uncoloured strip along the top (0:32). Use a soft red edge only, sized to the damage, and set `IgnoreGuiInset = true` so it covers the whole screen.

**Movement and sound:** menus arrive in 0.25 to 0.35 s and leave in half that. Buttons shrink slightly when pressed and make a wooden or metal click. Everything must also fit a phone screen.

## 2. The map (second priority)

What I see from above: four flat discs in a straight line, joined by straight bridges. Each one is a ring of sand around a dark circle, with small props spaced evenly around the edge. Only the colours and a few props change. You can see the straight sides of each disc.

- **Break the circle.** Every island needs its own outline, with bays, cliffs and different heights. Use Terrain made at startup, or many overlapping parts, so no straight disc edges show.
- **Add height:** ledges, slopes, rock arches, shallow pools. Right now everything is one flat floor.
- **One huge landmark per island,** visible from the previous one. Suggestions that fit what's there:
  1. **Glow Reef** (palms): giant glowing coral and a small fishing camp.
  2. **Shipwreck Bay** (it already has some ship ribs): a massive broken ship you can walk through.
  3. **Third island:** a sunken temple, or a whale skeleton forming a tunnel.
  4. **Kraken's Grave** (magenta, masts): a giant whirlpool, with tentacles rising out of the water around the boss arena.
- **Remove the thick neon outline** around every island and bridge. This is the biggest "AI-made" sign on the map. Use wet sand, foam and rocks at the edge instead.
- **Make the sea look like a sea.** It's a flat, nearly black surface. Add real water with waves, foam at the shore, moonlight on the surface, and fog or distant rocks at the horizon.
- **The sky is almost empty black.** Add a large moon, visible stars, thin clouds and a dark blue horizon.
- **Group the props** into small scenes, such as a camp, a wreck pile or a coral garden, with empty space between them. Vary their size and rotation.
- **Curve and vary the bridges:** broken planks, a rope bridge, stepping stones, the deck of a wreck.
- **Gates:** each is a flat glowing rectangle in a plain frame, and the writing on it is thin and unreadable (0:42). Make them look like coral, ship or bone gates, with large text and the item icons that are needed. Opening one should be a big moment.
- **Glowing squares on the ground** near the start of each island have no explanation. If they are spawn points or healing spots, make them look like it. If not, remove them.
- **A dark block with a pale arch** stands in the first arena, almost invisible, and players bump into it (0:48). Light it and explain it, or remove it.

## 3. Lighting

- The fighting area is the darkest place on the map, and the empty sand around it is the brightest. **Swap that.** Players should look at the fight.
- Dark red crabs on a black-green floor are hard to see. Give the ground a mid tone and enemies a light edge.
- The coloured lights make hard, unrelated patches of cyan, orange and green on the same sand. Choose two light colours per island: one cool moonlight and one warm or ghostly accent.
- Large flat neon shapes (crystals, palm leaves, gates) look like cut-out paper. Use normal materials with small glowing parts.
- Set this up in Lighting: `Atmosphere`, soft `Bloom`, `ColorCorrection`, and enough ambient light to see the character clearly at the spawn point, where it was almost a silhouette (0:22).

## 4. Fighting

- **There is no danger.** Whenever I could see my health, it never went below 88. Several times it jumped straight back to 100 the moment I killed something: 88 to 100 at 0:30, and again at 1:12 right after a turtle slam. Remove the big heal on kills or make it very small, and let health return slowly out of combat.
- **The turtle slam** is the best attack in the game but does only 12 damage. I stood in the middle and it didn't matter. Make it worth dodging.
- **Too many enemies in one ring.** Their names and health bars pile up into an unreadable stack and show through the goal panel. Show a bar only on enemies that are hurt or targeted, show names only up close, and give each kind its own zone.
- **Damage numbers overlap.** Several "CRIT 20" and "+6 coins" land on top of each other (0:49, 1:05). Spread them out, and send coins flying to the coin counter instead of using text.
- **The sword trail** is a solid grey wedge with hard edges. Make it a thin curved streak that fades, in the sword's colour.
- **Defeated enemies burst into plain red and yellow cubes.** Use shell pieces, goo drops, bubbles and real round coins.
- Give each enemy a clearly different role: the crab blocks from the front, the jellyfish shocks an area, the turtle is slow and slams.
- Swings need more weight: a short pause on hit, a small push back, and three different swings in a row.

## 5. Guiding the player

- The first message, "Press Q to dash when enemies glow red", appears before I've learned to attack. Teach one thing at a time: move, attack, dodge, collect, gate.
- Show the real control for phone and controller players, not only "Q".
- Make clear where to go when the goal is complete, with a light beam or a glowing path.
- Check the prices. Going from 50 coins to 800, 6,000 and 15,000 may be a long grind. Tell me roughly how many minutes each sword takes to earn.

## 6. Not shown in my recording

I didn't open Settings, go through a gate, play the other islands, see a Ghost Tide or fight the boss. Please check those yourself in the code, apply the same style, and tell me what state each one is in.

## Suggested order
1. Menus, title screen, and hiding the test tools.
2. Lighting, sea and sky, and the full rebuild of island 1.
3. Fighting and balance fixes.
4. Islands 2 to 4 and the gates.
5. Boss and Ghost Tide polish.

If that's too much for one version, do steps 1 to 3 properly as v3. **One finished island is better than four plain ones.**

## Before you send v3, check
- [ ] No navy rounded boxes with thin outlines remain, including in Settings.
- [ ] No text is cut off or overlapping, on PC or phone size.
- [ ] No "Test" button outside Studio.
- [ ] From above, no two islands have the same outline.
- [ ] The fighting area is brighter than the empty sand.
- [ ] A careless player can die on island 1.
- [ ] The file opens, every script passes a syntax check, and there are no made-up asset IDs.
- [ ] You tell me what you couldn't test and exactly what I should try.
