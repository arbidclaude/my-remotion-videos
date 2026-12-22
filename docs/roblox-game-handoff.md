# Handoff: my sea-themed Roblox fighting game

Hi Claude. I'm Saad. I'm building a **sea-themed fighting and simulation game in Roblox, with animals and a final boss**. This message collects what I learned about game feel, effects, lighting and sound in another project (motion graphics videos), translated to Roblox, so you can use it here.

**How you deliver: one `.rbxlx` file that I open in Roblox Studio and press Play.** You probably can't run Studio yourself, so section 2 matters most.

## 1. Before you build

- If a game file or code already exists in this chat, read it first and build on it. Don't restart it.
- Show me a short plan and wait for my "build it".
- Ask me only what you can't work out. These are still undecided or not written here:
  1. Do players **play as** the animals, fight **with** them as pets, or fight **against** them?
  2. What does "simulation" mean here: collect, upgrade and unlock areas, or living as a sea animal?
  3. Is combat underwater (free 3D swimming), on the surface, or on islands?
  4. Solo, co-op or player versus player? How many players per server?
  5. Which animals, and what is the final boss?
  6. Phone, PC or both?
- Build in this order, each step playable: **move and dash → one attack on one enemy → rewards and upgrades → more animals and areas → final boss → polish.**

## 2. Rules for the `.rbxlx` file

**Making it**
- Keep the source as separate `.luau` files and build with Rojo: `rojo build -o game.rbxlx`. If Rojo can't be installed, write a small generator script that outputs the XML. Don't hand-edit a giant XML file.
- Put scripts in the right place: server code in `ServerScriptService`, client code in `StarterPlayerScripts`, shared modules and remotes in `ReplicatedStorage`.
- Include a `SpawnLocation` on solid ground and some lighting, so I don't fall into nothing when I press Play.

**What a local file can't contain, and what to do instead**

| Not possible in the file | Do this |
|---|---|
| New meshes (`MeshId` needs an uploaded asset) | Build animals and scenery from Parts. For ovals, use a Part with a `SpecialMesh` of type `Sphere`; a Part with `Shape = Ball` can't be stretched |
| New sounds and images (they need asset IDs) | One `AssetIds` module with empty IDs. The game must run silently and without errors when an ID is empty |
| Custom animations (they need uploading) | Animate the joints in code (section 5) |
| Terrain and sea water (stored as binary data) | Create it at startup: `workspace.Terrain:FillBlock(cframe, size, Enum.Material.Water)` |
| Saved data (DataStores fail in an unpublished place) | Wrap every DataStore call in `pcall` and fall back to memory |

- **Never invent asset IDs.** A made-up ID gives a missing or wrong asset. Leave it empty and list it for me.

**Before sending it to me**
- Check that the XML parses, and that every script passes a Luau syntax check (`luau-compile`, `luau-analyze` or StyLua).
- Look for `WaitForChild` on things that never get created, client code in server folders, and remotes used before they exist.
- Give each version a number, and tell me exactly what to test (keys to press, what I should see).
- Say plainly what you could not test. I'll send back the red errors from Studio's **Output** window.
- Add a `DEBUG` setting that shows hitboxes and lets me skip straight to the boss.

**Optional:** if you're running on my own computer, Studio has a built-in MCP server that lets Claude Code edit and playtest directly: https://create.roblox.com/docs/studio/mcp. From a cloud session it can't reach my Studio.

## 3. The fast dash

A dash feels fast because of what surrounds it, not just its speed. The full recipe:

1. **Wind-up:** lean back briefly before going.
2. **Squash and stretch:** squash at the start, stretch along the direction of travel, settle at the end.
3. **Sound:** a whoosh going out, a skid or splash on the stop.
4. **Afterimages:** 3 to 5 ghost copies that fade quickly.
5. **Speed lines and a burst** at the start. In the sea: bubbles and foam instead of dust.
6. **Camera leads:** it shifts slightly in the dash direction and widens, then settles.

Adjustments for a game:
- **Players:** keep the wind-up at 0.05 s or less, or controls feel laggy. **Enemies and bosses:** make it long (0.5 to 1.2 s), because it's the warning the player reads.
- Don't stretch a jointed model by resizing parts, because the joints break. Pose the joints instead, or stretch the trail and ghosts.
- Buffer the dash button for about 0.1 s, so pressing slightly early still works.

### Starter code

It passed a syntax check but **has never been run in Studio**. Treat the numbers as starting points.

**`ReplicatedStorage/DashConfig` (ModuleScript)**
```luau
return {
	Key = Enum.KeyCode.Q,
	Speed = 110, -- studs per second
	ExitSpeed = 28, -- speed kept when the dash ends
	WindUp = 0.04,
	Duration = 0.18,
	Cooldown = 0.9,
	InvulnerableTime = 0.15,
	GhostCount = 4,
	GhostLife = 0.28,
	GhostColor = Color3.fromRGB(90, 220, 255),
	FovKick = 10,
	CameraLead = 2, -- studs
}
```

**`ReplicatedStorage/DashEffects` (ModuleScript)**
```luau
local TweenService = game:GetService("TweenService")
local Debris = game:GetService("Debris")
local Config = require(script.Parent:WaitForChild("DashConfig"))

local Effects = {}

local function ghost(character: Model)
	local folder = Instance.new("Folder")
	folder.Name = "DashGhost"
	for _, part in character:GetDescendants() do
		if part:IsA("BasePart") and part.Transparency < 1 and part.Archivable then
			local copy = part:Clone()
			-- keep only the shape: no joints, scripts, sounds or effects
			for _, child in copy:GetDescendants() do
				if not child:IsA("DataModelMesh") then
					child:Destroy()
				end
			end
			if copy:IsA("MeshPart") then
				copy.TextureID = ""
			end
			copy.Anchored = true
			copy.CanCollide = false
			copy.CanTouch = false
			copy.CanQuery = false
			copy.CastShadow = false
			copy.Material = Enum.Material.Neon
			copy.Color = Config.GhostColor
			copy.Transparency = 0.5
			copy.CFrame = part.CFrame
			copy.Parent = folder
			TweenService:Create(
				copy,
				TweenInfo.new(Config.GhostLife, Enum.EasingStyle.Quad, Enum.EasingDirection.Out),
				{ Transparency = 1 }
			):Play()
		end
	end
	folder.Parent = workspace
	Debris:AddItem(folder, Config.GhostLife + 0.1)
end

local function bubbles(root: BasePart, direction: Vector3)
	local attachment = Instance.new("Attachment")
	attachment.Parent = root
	attachment.WorldCFrame = CFrame.lookAlong(root.Position, -direction)
	local emitter = Instance.new("ParticleEmitter")
	emitter.EmissionDirection = Enum.NormalId.Front
	emitter.Enabled = false
	emitter.Lifetime = NumberRange.new(0.3, 0.6)
	emitter.Speed = NumberRange.new(8, 22)
	emitter.SpreadAngle = Vector2.new(35, 35)
	emitter.Drag = 4
	emitter.Size = NumberSequence.new({
		NumberSequenceKeypoint.new(0, 0.5),
		NumberSequenceKeypoint.new(1, 0),
	})
	emitter.Color = ColorSequence.new(Color3.fromRGB(210, 245, 255))
	emitter.Parent = attachment
	emitter:Emit(24)
	Debris:AddItem(attachment, 1)
end

local function trail(root: BasePart)
	local top, bottom = Instance.new("Attachment"), Instance.new("Attachment")
	top.Position, bottom.Position = Vector3.new(0, 0.9, 0), Vector3.new(0, -0.9, 0)
	top.Parent, bottom.Parent = root, root
	local line = Instance.new("Trail")
	line.Attachment0, line.Attachment1 = top, bottom
	line.Lifetime = 0.2
	line.LightEmission = 0.8
	line.Color = ColorSequence.new(Config.GhostColor)
	line.Transparency = NumberSequence.new(0.4, 1)
	line.WidthScale = NumberSequence.new(1, 0)
	line.Parent = root
	task.delay(Config.Duration, function()
		line.Enabled = false
	end)
	for _, item in { top, bottom, line } do
		Debris:AddItem(item, Config.Duration + 0.4)
	end
end

function Effects.play(character: Model, direction: Vector3)
	local root = character:FindFirstChild("HumanoidRootPart")
	if not root or not root:IsA("BasePart") then
		return
	end
	bubbles(root, direction)
	trail(root)
	for _ = 1, Config.GhostCount do
		if not character.Parent then
			return
		end
		ghost(character)
		task.wait(Config.Duration / Config.GhostCount)
	end
end

return Effects
```

**`StarterPlayer/StarterPlayerScripts/DashClient` (LocalScript)**
```luau
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local ContextActionService = game:GetService("ContextActionService")
local TweenService = game:GetService("TweenService")

local Config = require(ReplicatedStorage:WaitForChild("DashConfig"))
local Effects = require(ReplicatedStorage:WaitForChild("DashEffects"))
local remote = ReplicatedStorage:WaitForChild("DashRemote") :: RemoteEvent
local player = Players.LocalPlayer
local readyAt = 0

local function dashDirection(humanoid: Humanoid, root: BasePart): Vector3
	local move = humanoid.MoveDirection
	if move.Magnitude < 0.1 then
		return root.CFrame.LookVector
	end
	if humanoid:GetState() == Enum.HumanoidStateType.Swimming then
		-- underwater: dash where the camera looks, including up and down
		local cam = workspace.CurrentCamera.CFrame
		local flat = Vector3.new(cam.LookVector.X, 0, cam.LookVector.Z)
		if flat.Magnitude > 0.05 then
			local aimed = cam.LookVector * move:Dot(flat.Unit) + cam.RightVector * move:Dot(cam.RightVector)
			if aimed.Magnitude > 0.05 then
				return aimed.Unit
			end
		end
	end
	return move.Unit
end

local function cameraKick(humanoid: Humanoid, root: BasePart, direction: Vector3)
	local camera = workspace.CurrentCamera
	local out = TweenInfo.new(0.08, Enum.EasingStyle.Quad, Enum.EasingDirection.Out)
	local back = TweenInfo.new(0.35, Enum.EasingStyle.Quint, Enum.EasingDirection.Out)
	local lead = root.CFrame:VectorToObjectSpace(direction) * Config.CameraLead
	TweenService:Create(camera, out, { FieldOfView = 70 + Config.FovKick }):Play()
	TweenService:Create(humanoid, out, { CameraOffset = lead }):Play()
	task.delay(Config.Duration, function()
		TweenService:Create(camera, back, { FieldOfView = 70 }):Play()
		TweenService:Create(humanoid, back, { CameraOffset = Vector3.zero }):Play()
	end)
end

local function dash()
	local character = player.Character
	local humanoid = character and character:FindFirstChildOfClass("Humanoid")
	local root = character and character:FindFirstChild("HumanoidRootPart")
	if not character or not humanoid or not root or humanoid.Health <= 0 or os.clock() < readyAt then
		return
	end
	readyAt = os.clock() + Config.Cooldown
	local direction = dashDirection(humanoid, root)

	local attachment = Instance.new("Attachment")
	attachment.Parent = root
	local mover = Instance.new("LinearVelocity")
	mover.Attachment0 = attachment
	mover.RelativeTo = Enum.ActuatorRelativeTo.World
	mover.ForceLimitsEnabled = false
	mover.VectorVelocity = -direction * 10 -- tiny wind-up
	mover.Parent = root
	remote:FireServer(direction)
	task.wait(Config.WindUp)

	mover.VectorVelocity = direction * Config.Speed
	task.spawn(Effects.play, character, direction)
	cameraKick(humanoid, root, direction)
	task.wait(Config.Duration)

	mover:Destroy()
	attachment:Destroy()
	if root.Parent then
		root.AssemblyLinearVelocity = direction * Config.ExitSpeed
	end
end

-- the "true" also creates a touch button on phones
ContextActionService:BindAction("Dash", function(_, state)
	if state == Enum.UserInputState.Begin then
		task.spawn(dash)
	end
	return Enum.ContextActionResult.Pass
end, true, Config.Key, Enum.KeyCode.ButtonB)
ContextActionService:SetTitle("Dash", "Dash")

-- show other players' dashes
remote.OnClientEvent:Connect(function(character, direction)
	if character then
		Effects.play(character, direction)
	end
end)
```

**`ServerScriptService/DashServer` (Script)**
```luau
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage:WaitForChild("DashConfig"))

local remote = Instance.new("RemoteEvent")
remote.Name = "DashRemote"
remote.Parent = ReplicatedStorage

local lastDash: { [Player]: number } = {}

remote.OnServerEvent:Connect(function(player, direction)
	-- never trust what the client sends
	if typeof(direction) ~= "Vector3" or direction ~= direction then
		return
	end
	if direction.Magnitude < 0.5 or direction.Magnitude > 1.5 then
		return
	end
	local now = os.clock()
	if now - (lastDash[player] or 0) < Config.Cooldown * 0.9 then
		return
	end
	local character = player.Character
	local humanoid = character and character:FindFirstChildOfClass("Humanoid")
	if not character or not humanoid or humanoid.Health <= 0 then
		return
	end
	lastDash[player] = now
	-- damage code must check: workspace:GetServerTimeNow() < InvulnerableUntil
	character:SetAttribute("InvulnerableUntil", workspace:GetServerTimeNow() + Config.WindUp + Config.InvulnerableTime)
	for _, other in Players:GetPlayers() do
		if other ~= player then
			remote:FireClient(other, character, direction.Unit)
		end
	end
end)

Players.PlayerRemoving:Connect(function(player)
	lastDash[player] = nil
end)
```

Known limits to handle later:
- The player's own device moves the character, so the server still needs a check for impossible speed.
- If the animals become skinned meshes with bones, these ghosts will show the default pose. Use trails there, or copy each bone's `Transform`.
- On weak phones, lower `GhostCount` and skip ghosts for distant players.

## 4. Making hits feel strong

On every hit, in this order of importance:

| Effect | Starting value |
|---|---|
| Hit-stop: pause both fighters' animations | 0.05 s light, 0.10 s heavy, 0.15 s boss finisher |
| White flash on the target (`Highlight`, delete it afterwards) | 0.08 s |
| Knockback away from the attacker | fast start, quick slow-down |
| Camera shake | small for hits, big only for boss slams |
| Bubble or foam burst at the contact point | 10 to 25 particles |
| Damage number: pops up large, settles, fades | 0.6 s |
| Impact sound, pitch varied by ±8% | same frame as the hit |

- Do hit-stop by pausing animations and movement for those two fighters. Never freeze the whole server.
- The **server** decides damage, health, cooldowns and rewards. The client only shows effects and sends "I attacked".
- Use server hitboxes such as `workspace:GetPartBoundsInBox`, and hit each target once per swing. `Touched` is unreliable for fast attacks.
- Offer a setting to reduce camera shake and flashing.

**Camera shake (client ModuleScript)**
```luau
local RunService = game:GetService("RunService")
local Shake = { power = 0 }

function Shake.add(amount: number) -- 0.2 light hit, 0.4 heavy, 0.8 boss slam
	Shake.power = math.min(1, Shake.power + amount)
end

RunService:BindToRenderStep("Shake", Enum.RenderPriority.Camera.Value + 1, function(dt)
	if Shake.power <= 0 then
		return
	end
	local strength, t = Shake.power ^ 2, os.clock() * 18
	workspace.CurrentCamera.CFrame *= CFrame.new(math.noise(t, 0) * strength * 2, math.noise(0, t) * strength * 2, 0)
		* CFrame.Angles(0, 0, math.noise(t, t) * strength * 0.08)
	Shake.power = math.max(0, Shake.power - dt * 1.8)
end)

return Shake
```

## 5. Animals built from Parts

- **Clear shapes first.** Each animal should be recognisable as a dark silhouette: shark fin, turtle shell, crab claws, ray wings, octopus arms.
- Use a few large shapes with two or three colours each, plus big eyes. One bright accent colour marks the part that attacks.
- Weld everything to one root part. Join moving parts (tail, fins, jaw, claws) with `Motor6D`, and keep detail parts `Massless` with `CanCollide` off.
- Swim in code on the client: a sine wave down the body, each segment slightly behind the previous one. Faster swimming means a faster, wider wave.

```luau
-- joints: Motor6Ds from head to tail. rest: their starting C0 values, saved once.
local function swim(joints: { Motor6D }, rest: { CFrame }, speed: number)
	local t = os.clock()
	for i, joint in joints do
		local width = math.rad(4 + 5 * i) * math.clamp(speed / 16, 0.35, 1.4)
		joint.C0 = rest[i] * CFrame.Angles(0, math.sin(t * (3 + speed * 0.25) - i * 0.7) * width, 0)
	end
end
```

- Give each animal its own movement: sharks glide then burst, crabs go sideways and stop dead, turtles are slow and heavy, rays bank into turns, octopuses pulse.

If I want better models later, I can upload meshes in Studio (`.fbx`, `.gltf`/`.glb` or `.obj`, at most 20,000 triangles per mesh). Studio's own AI can also generate meshes.

## 6. The final boss

**Every attack has four parts:** warning → attack → recovery (the player's chance to hit back) → short pause. Each attack needs its own pose, colour or sound, so players learn it.

| Phase | Health | What changes |
|---|---|---|
| 1 | 100 to 66% | Two simple attacks, warnings about 1.0 s |
| 2 | 66 to 33% | Adds a new attack and changes the arena, warnings about 0.8 s |
| 3 | 33 to 0% | Combines attacks, warnings about 0.6 s, darker sea and a glowing weak point |

Attack ideas for the sea: charge, tail sweep, whirlpool that pulls players in, bubble rings to dash through, ink cloud, tidal wave with one safe gap, calling smaller creatures.

- The boss charge should use the same dash effects as the player, but bigger and with a long wind-up.
- Show danger areas on the floor or as a glowing volume that **fills up** until the attack lands.
- Entrance: dim the light, low rumble, silhouette first, then the name and health bar. Keep it under 5 s and let players skip it after the first time.
- Phase change: brief invulnerability, a roar with camera shake, and a visible change to the boss.
- Defeat: long hit-stop, slow collapse, burst of light, then rewards.
- Write attacks as data (name, warning, damage, range, recovery, phase), run by one state machine on the server. Never pick the same attack three times in a row.
- Scale health with the number of players, and reset the fight when everyone is defeated.

## 7. Look and lighting

- **One brightest spot at a time.** The eye goes to what is brightest and what moves. In a fight, that should be the attack or the boss's weak point, not the scenery.
- Keep the background darker and less colourful than the fighters. Don't light everything evenly.
- **Colour means something, always:** for example cyan for the player, orange-red for danger, gold for rewards. Also use shapes, so colour-blind players can tell them apart.
- **Deeper means darker:** bright turquoise shallows, blue reef, near-black boss trench lit by glowing creatures. This also shows progress without words.
- Roblox tools: `Atmosphere` for underwater haze, `ColorCorrectionEffect` for a blue tint, `SunRaysEffect` near the surface, subtle `BloomEffect`, and a few `PointLight`s. Change them smoothly between areas, on the client.
- `Neon` only on things that matter.

## 8. Menus and interface

- Things arrive quickly and settle gently (`Quint` or `Back`, `Out`, 0.25 to 0.4 s). They leave in about half that time.
- Lists appear one after another, 0.04 to 0.08 s apart.
- Buttons shrink to about 94% when pressed, then spring back, with a click sound.
- Health bars drop instantly, with a pale second bar that catches up after 0.3 s.
- Text people must read stays still. Use one accent colour per screen.
- Use `Scale` sizes, not only pixels. Keep phone buttons large and away from the jump button.
- Don't build the usual dot-grid background or generic "AI-looking" interface.

## 9. Sound

I have to upload sounds to Roblox myself and give you the IDs, so list what you need. (Uploads: `.mp3`, `.ogg`, `.wav` or `.flac`, under 20 MB and 7 minutes.)

**Free sounds from my other project**

| Use | Sound |
|---|---|
| Dash whoosh | https://assets.mixkit.co/active_storage/sfx/2605/2605-preview.mp3 |
| Heavy or boss dash | https://assets.mixkit.co/active_storage/sfx/2604/2604-preview.mp3 |
| Dash stop, entering water | https://assets.mixkit.co/active_storage/sfx/1311/1311-preview.mp3 |
| Bubbles, small creatures | https://assets.mixkit.co/active_storage/sfx/3000/3000-preview.mp3 |
| Whirlpool attack | https://assets.mixkit.co/active_storage/sfx/1493/1493-preview.mp3 |
| Heavy hit | https://assets.mixkit.co/active_storage/sfx/2299/2299-preview.mp3 |
| Boss slam | https://assets.mixkit.co/active_storage/sfx/1143/1143-preview.mp3 |
| Boss entrance | https://assets.mixkit.co/active_storage/sfx/2908/2908-preview.mp3 |
| Sea background | https://assets.mixkit.co/active_storage/sfx/1204/1204-preview.mp3 |
| Deep cave background | https://assets.mixkit.co/active_storage/sfx/3179/3179-preview.mp3 |
| Reward or level up | https://assets.mixkit.co/active_storage/sfx/3062/3062-preview.mp3 |
| Menu click | https://assets.mixkit.co/active_storage/sfx/1109/1109-preview.mp3 |
| Soft impact, riser, power-up, click (CC0) | https://github.com/arbidclaude/my-remotion-videos/tree/main/public/sfx/cc0 |

- **Mixkit sound effects are allowed in video games**, but not shared as separate files.
- **Mixkit music is NOT allowed in video games.** Don't reuse the music from my videos. Use music from Roblox's Creator Store instead.
- No commercial songs.
- Mix so attacks and boss warnings are always heard over the music. Lower the music a little during big boss moments.
- Give repeated sounds 2 or 3 versions, or vary the pitch.
- Underwater: use an `EqualizerSoundEffect` with less treble.

## 10. Quality and fairness

- **Original only.** Don't copy another game's characters, maps, names or music.
- Movement must not depend on frame rate: multiply by `dt`, and smooth with `1 - math.exp(-speed * dt)`.
- Clean up everything you create: effects, connections and per-player tables.
- Create effects on the client, not the server.
- Test on Studio's phone emulator and with two players (Test tab), since most multiplayer bugs only show there.
- If the game has paid random items, check Roblox's current rules first. Never let the client decide a purchase or reward.

## 11. What I expect in your reply

1. The questions from section 1 that you still need answered.
2. A one-page plan: the core loop, the animals, the boss and what version 1 includes.
3. After I say "build it": the `.rbxlx` file, a list of what to test, and a list of any asset IDs you need from me.

Keep explanations simple and skip the emojis.
