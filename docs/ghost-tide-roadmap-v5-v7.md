# Ghost Tide: plan for v5, v6 and v7

Hi Claude. This is where I want the game to go **after v4**. Please read all of it so your code is ready for it, but build **one version at a time**.

**How we work**
- Finish v4 first. I test it, and we fix its problems before v5 starts.
- For each version, reply with a short plan and wait for my "build it".
- Always build on the last version, and never remove something that works.
- If a version is too big, do its steps in order and tell me where you stopped. I'd rather have three finished things than six half-finished ones.
- All numbers here are starting points. Change them if they play badly, and tell me.

**The story in short:** the Captain guards the sea, and you beat him in v4. His chest holds a torn sea chart: *"The grave is empty..."* You repair your own ship, sail into the fog, and find out that the Kraken was never dead.

| Version | Name | What the player gets |
|---|---|---|
| **v5** | A Crew of Your Own | Companions, a ship to repair, a logbook, better islands |
| **v6** | The Deep | New sea area, two new islands, the Kraken |
| **v7** | Captain of the Tide | Steer your own ship, cannon fights, treasure hunts |

**Small tease for the end of v4, only if it's easy:** after the victory screen, show the torn chart with "The grave is empty..."

---

## v5: A Crew of Your Own

**Goal:** right now the game is nearly all fighting. v5 gives players things to collect, improve and come home to.

**1. Saving, before anything else**
- Save coins, swords, materials, keys, the hat, companions, ship repairs and the logbook.
- Put a version number in the save data, so old saves still load after updates.
- Saving only works in a published game. Tell me step by step how to publish it privately and test this.

**2. Sea companions**
- Animals sometimes drop an egg. Start with about a 3% chance, and guarantee one by the 40th defeat of that animal.
- The egg hatches after a number of fights, with a nice hatching moment.
- One companion follows you at a time, and each has one clear ability:

| Companion | What it does |
|---|---|
| Crab | Blocks one hit, then rests for 20 seconds |
| Jellyfish | Shocks enemies close to you |
| Turtle | Heals you slowly when you're out of a fight |
| Shark | Bites the enemy you're attacking |
| Ray | Makes your dash recharge faster |

- They gain levels from fighting beside you, up to level 10, and grow a little bigger.
- They must never block the camera, hide attack warnings or push the player.
- Eggs come only from playing. Don't sell them.

**3. Your ship**
- A small wreck lies at a dock on island 1. You repair it with materials and coins, so spare materials finally have a use.

| Repair | What it gives you |
|---|---|
| Hull | You can go aboard. Companions rest here |
| Cabin | A trophy wall for the Captain's Hat and other rewards |
| Mast and sail | Travel to any island you've unlocked |
| Figurehead | A small, permanent health bonus |

- Each repair visibly changes the ship, with a short building animation.
- **Travelling in v5 is not steering.** You choose an island on a paper map, a short sailing scene plays (skippable), and you arrive.
- The bridges stay, so nobody needs the ship to finish the game.
- If several players are on a server, each needs their own ship. Tell me in your plan how you'd do that.

**4. Captain's logbook**
- An old book with a page for each animal: a turning 3D model, how many you've beaten, what it drops and its weakness.
- Pages you haven't discovered show a dark shape and "???".
- Finishing a page gives a small reward.
- It also holds the treasure map, which draws in each island when you unlock it.

**5. Islands worth remembering**
- One big landmark each: a giant glowing coral tree (1), a ship snapped in half that you can walk through (2), a sunken temple (3), and huge empty chains where the Kraken should be (4).
- One secret per island, such as a cave behind a waterfall or buried treasure.
- Bottles with short notes that tell the story and hint that the Kraken is alive.
- A better horizon, foam at the shores, fish shadows, seagulls, drifting fog.

**6. Fights**
- The Captain's new look, camera and phases from section 5 of my v3 feedback, if they aren't in v4.
- One mini-boss per island: Old Ironclaw the giant crab (1), a scarred great shark (2) and the ghost First Mate (3). One or two special attacks each, and a guaranteed egg the first time.

**Order:** 1, 2, 3, 4, 5, 6. If that's too much, 5 and 6 can become v5.5.

---

## v6: The Deep

**Goal:** a new world after the Captain, with a bigger final boss.

**1. Getting there**
- You need the torn sea chart and a repaired sail.
- You choose "The Deep" on the map. The ship sails into the fog, the lanterns go out one by one, and something huge moves under the water.
- One attack happens on the way: tentacles grab the deck and you cut them off. The ship still sails by itself.

**2. Frostgrave, the frozen island**
- Broken ice, frozen ships and green northern lights.
- Enemies: ice crabs with armour you must break, ghost seals that slide at you, and frozen sailors.
- Its own idea: slippery ice, and cold water that slowly drains health.

**3. Emberreef, the volcano island**
- Black rock, glowing cracks and steam. Keep the lava dark, with only its cracks bright, so attack warnings stay readable.
- Enemies: lava crabs that leave burning ground, eels that jump out of pools, and burned pirates.
- Its own idea: steam vents that throw you up to higher places.

**4. New things to earn**
- Two new swords, one per island, stronger than Kraken's Fang.
- Two new companions: a seal and an eel.
- New ship parts: ice-breaker hull and fireproof sails, which open each island.

**5. The Kraken**
- The fight takes place on a ring of wrecks around a whirlpool.
- **Phase 1:** only tentacles. They slam and sweep, and you hit them while they're stuck.
- **Phase 2:** the head rises. Ink darkens the edges of the screen, never the attack warnings.
- **Phase 3:** the whirlpool pulls everyone in, wrecks break apart, and its eye opens as the weak point.
- About 4 to 5 minutes long. If you die, you restart close to the fight.
- Victory: the sea becomes calm, and **the sun rises for the first time in the game**. Give a unique trophy for the ship and a small Kraken companion.

**Order:** 1, 2, 5, 3, 4. If it's too big, release Frostgrave and the Kraken first, and Emberreef after.

---

## v7: Captain of the Tide

**Goal:** you steer your own ship. This is the riskiest part technically, which is why it comes last.

**1. Test first**
- Before the full version, make a small test file: one ship, open water, a few rocks and nothing else.
- Test it with two players in Studio, one steering and one walking on deck.
- **If it shakes, flips or lags, tell me honestly and we'll keep the v5 travel.** The rest of the game must work without steering.

**2. Sailing**
- Simple controls: faster, slower, left, right. It should feel heavy but never annoying.
- The ship can't flip or get stuck. A "Return to dock" button always works.
- Works on phone and controller too.

**3. Sea fights**
- Cannons on both sides. You see where the shot will land before you fire.
- Enemies: ghost ships, sea serpents and floating mines.
- If your ship sinks, use the death screen: "The tide took your ship". You wake up at the dock and keep everything.

**4. Reasons to sail**
- Treasure maps that lead to small islands with buried chests.
- Fishing, with rare catches during the Ghost Tide.
- Storms and drifting wrecks as surprises.
- Ship upgrades and looks: sails, colours, lanterns, figureheads.
- Playing together: friends can come aboard and use the cannons.

**Order:** 1, 2, 3, 4.

---

## Rules for every version
- Same style everywhere: wood, brass, torn paper, moonlit night. No plain Roblox boxes.
- Attack warnings must be readable on every kind of ground.
- At most two normal enemies attack one player at a time.
- The server decides damage, coins, drops, repairs and rewards.
- It must run well on a phone. Tell me if something is too heavy.
- No made-up asset IDs. Give me a list of the models, sounds and pictures I should upload.
- Old saves must keep working after every update.
- With each version, tell me what changed, what you couldn't test, and exactly what I should try.

**For now:** finish v4. Then tell me what in this plan you'd change, what looks too hard, and what v4's code should prepare for.
