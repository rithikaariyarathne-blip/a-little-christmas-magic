# ENGINE API — A Little Christmas Magic

Everything the timeline author needs to drive the film engine. Coordinates are world units,
**Y up**, the default camera sits at **+Z** looking toward **−Z**. All motion is a deterministic
function of scene time `t`, progress `p = t / length` and the beat pulse, so any frame renders
identically in any order.

Files: `engine/anchors.js` (anchor table + light rigs), `engine/xmas.js` (shared snow, glow, sky,
pines, weather), `engine/village.js`, `engine/forest.js`, `engine/clearing.js`, `engine/finale.js`,
`engine/protagonist.js`, `engine/card.js`, `engine/main.js`, `tools/shot.mjs`.

---

## 1. Scene vocabulary (all validated in `tools/timeline.js`)

| field | values |
| --- | --- |
| `world` | `village` `forest` `clearing` `finale` (plus the original starter worlds) |
| `actor` | `walk` `walk-look` `stand` `look-up` `notice` `turn` `approach` `reach` `touch` `open-arms` `amaze` `smile` `admire` `joy` `peaceful` `none` |
| `card` | `none` `emerge` `float` `close` `orbit` `beside` |
| `gift` | `closed` `countdown` `open` `gone` (clearing only, default `closed`) |
| `grade` | `cool` `warm` (optional; default `cool`, `finale` defaults to `warm`) |
| `palette` | optional override: five `#rrggbb` colours `[zenith, horizon/fog, ink, rim light, accent]` |
| `weather` | `snow` (recommended) · `sparks`/`stars` (gold sparkle field) · `embers` (warm drifting motes) · `none` |
| `camera` | still needs a preset name even when `path` is given — use `drift` for path shots |
| `path` | `[progress, x, y, z, aimX, aimY, aimZ, rollDeg, fovDeg]` keys, as in the starter |
| `block` | optional `[x, z, yaw]` restaging override for the actor's station and base yaw in this scene (`\|x\|, \|z\| ≤ 8`; yaw in radians). Omit to use the world anchor. The S09–S11 clearing reveal uses `[-1.9, 2.2, 0.36]` so the hero stands beside the pedestal, body 3/4 to camera, head turned to the slab |
| `hero` | film-level `media/card.png` (the graded BGS slab, aspect ≈ 0.595); do **not** set the per-scene `hero` pose (`spin/land/float`) — the slab prop replaces it |

---

## 2. Worlds

### 2.1 `village` — snowy Christmas village at night (grade `cool`, optional `warm`)

* Snow path along Z at `x ∈ [-1.15, 1.15]`, z from +4 to −6; snow banks and drifts either side.
* 8 wooden houses with stepped snow-laden roofs, glowing mullioned windows, doors, chimneys and
  drifting smoke at `x ∈ [-7.6, -4.7]` (left) and `x ∈ [4.9, 7.4]` (right), `z` 0.9 → −11.6.
* 8 street lamps at `(±1.62, z)` for z = 2.4, −1.3, −4.9, −8.2 with warm glow + ground light pools;
  coloured string lights across the lane at z = 2.4, −1.3, −4.9 (y ≈ 3.18 sagging to 2.86).
* Decorated Christmas trees with coloured lights + stars at `(-2.65, -1.9)`, `(2.85, -4.9)`,
  `(-3.2, 2.4)`; pines and snow mounds along the lane; far village window dots.
* Layered snowy mountains at z = −27 … −38; voxel moon at `(-7, 11.5, -34)`; star field.

| anchor | value |
| --- | --- |
| actor `walk` / `walk-look` / `approach` | root moves `(0, 2.6)` → `(0, -2.6)`, facing −Z (p 0→1) |
| actor `stand` and all other actions | `(0, 0.6)`, facing +Z 3/4 (yaw 0.14) |
| actor `turn` | pivots at `(0, 0.6)` from −Z to +Z |
| card anchor | `(0.95, 1.95, 1.25)` |
| world focus | `(0, 1.9, -5.5)` |

Camera starting points (tested): glide `[[0, 1.6, 2.6, 9.8, 0, 2.0, -1.5, 0, 42], [1, 0.5, 2.0, 7.4, 0, 1.9, -2.6, 0, 42]]`;
actor close-up `[[0, 0.9, 1.75, 4.0, 0, 1.5, 0.6, 0, 40], [1, 0.6, 1.75, 3.5, 0, 1.5, 0.6, 0, 40]]`;
high warm vista `[[0, -2.6, 3.3, 8.6, 0, 2.1, -1.2, 0, 46], [1, -2.0, 3.5, 8.0, 0, 2.1, -1.2, 0, 46]]`.

### 2.2 `forest` — pine forest with a golden shimmer (grade `cool`)

* Snow path `x ∈ [-1.35, 1.35]`, tall snow-laden pines either side (|x| 2.35 → 9.7, heights 3.3–6.6)
  and small pines at the path edge. Snow drifts and iced rocks along the path.
* 5 slanted blue moon shafts across the path, 6 low fog sheets drifting slowly, heavy snowfall.
* **Golden shimmer at `(-0.4, 1.5, -5.5)`**: pulsing warm core (sprite halo + light column + orbiting
  golden sparkles + 72 drifting motes), its own warm PointLight, pulses with the beat.

| anchor | value |
| --- | --- |
| actor `stand` / `notice` / `look-up` / `reach` / `amaze` / `smile` / `admire` / `joy` / `peaceful` | `(0.35, 0, 1.9)`, facing the shimmer (yaw 3.22 ≈ −Z) |
| actor `walk` / `walk-look` / `approach` | `(0, 2.6)` → `(0, 1.45)`, facing −Z |
| card anchor | `(0.5, 1.95, 1.25)` |
| world focus (gaze target) | `(-0.4, 1.5, -5.5)` |

Camera starting points: over-the-shoulder toward the shimmer `[[0, 0.9, 1.9, 5.4, 0, 1.7, -2.6, 0, 42], [1, 0.5, 1.85, 4.2, -0.2, 1.6, -3.6, 0, 42]]`;
**reverse face close-up** (camera between the actor and the shimmer, looking back at him)
`[[0, 0.05, 1.68, -0.9, 0.32, 1.56, 1.9, 0, 40], [1, 0.05, 1.66, -0.6, 0.32, 1.56, 1.9, 0, 40]]`;
tracking from the side `[[0, -0.9, 1.85, 5.6, 0, 1.7, 0.4, 0, 42], [1, -0.6, 1.75, 4.2, 0, 1.6, 0.0, 0, 42]]`.

### 2.3 `clearing` — round snowy clearing, pedestal, Gacha gift (grade `cool` → `warm`)

* Circular snow clearing (r ≈ 11.6) ringed by 30 pines with an open sightline toward +Z, two
  foreground framing pines at `(-4.1, 4.6)` and `(4.3, 4.2)`, snow mounds and little snow rocks.
* Stepped stone **pedestal at the origin**, top at y ≈ 0.55, with gold rune lines that brighten with
  the gift state.
* **Golden Gacha gift centred at `(0, 1.2, 0)`** (box 0.86 wide, y 0.67→1.39, lid + bow on top),
  warm glow, sparkles, its own PointLight and rising gold motes.
* **Card anchor `(0, 1.9, 1.0)`** (between the pedestal and the actor).

| anchor | value |
| --- | --- |
| actor `stand` `look-up` `notice` `turn` `reach` `open-arms` `amaze` `smile` `admire` `joy` `peaceful` | root `(-1.15, 0, 2.75)`, facing the gift/card (yaw 2.62) |
| actor `approach` / `walk` | `x = 0`, z `2.9` → `2.3`, facing −Z |
| actor `touch` | root `(0.85, 0, 0.88)`, facing the gift; **timed in scene seconds**: arm reaches out 0.95 → 1.335, hand on the box seam during the shudder (1.335 → 1.895), arms fly open after 1.895 |
| gift centre | `(0, 1.2, 0)` |
| card anchor | `(0, 1.9, 1.0)` |
| pedestal top | y = 0.55 |

Camera starting points: gift two-shot with the actor `[[0, 2.0, 1.55, 4.4, -0.45, 1.3, 1.1, 0, 40], [1, 1.6, 1.5, 4.0, -0.45, 1.3, 1.1, 0, 40]]`;
countdown / touch from **his left side** (shows the reaching arm) `[[0, -0.95, 1.42, 2.35, 0.45, 1.22, 0.45, 0, 42], [1, -0.8, 1.4, 2.2, 0.45, 1.24, 0.45, 0, 42]]`;
emerge two-shot `[[0, 0.6, 1.9, 5.8, 0, 1.75, 0.9, 0, 42], [1, 0.55, 1.88, 5.3, 0, 1.76, 0.9, 0, 42]]`;
card close-up (full slab, label legible) `[[0, 0.3, 1.95, 4.3, 0.0, 1.92, 1.0, 0, 40], [1, 0.25, 1.95, 4.15, 0.0, 1.92, 1.0, 0, 40]]`;
**reverse face close-up** (works with the card up because it sits between actor and card)
`[[0, -0.3, 1.62, 1.4, -1.15, 1.6, 2.75, 0, 40], [1, -0.28, 1.62, 1.45, -1.15, 1.6, 2.75, 0, 40]]`.

#### Gift states (`gift`)

| value | behaviour |
| --- | --- |
| `closed` (default) | gift sits on the pedestal, soft pulsing glow, orbiting sparkles |
| `countdown` | in-scene beats: **t = 0.000** box brightens/charges → **0.635** golden particles orbit the box in 3 tilted rings → **1.335** box shudders, seams leak light, runes brighten → **1.895** lid + bow burst upward, the four shell panels fly apart and vanish (≈0.45 s), gold light column + 9 rotating volumetric rays + expanding ground ring + flash + 150 heavy gold particles; snowfall **freezes in air from 1.895 to 2.4 s** then resumes. After the burst the gift shell is gone for the rest of the scene. |
| `open` | post-burst: no shell, fading light column / ground ring, rising gold motes |
| `gone` | pedestal only + soft gold residue glow and motes (use once the card has emerged) |

Use `countdown` for the 3.875 s "Three, two, one…" shot with `actor: "touch"` (the hand lands at
t = 1.335). Use `gone` + `card: "emerge"` for the "There she is!" shot.

**Restaging for the reveal (S09–S11):** the default clearing station `(-1.15, 0, 2.75)` with yaw `2.62`
faces the gift/card from behind, so a camera in front of the card sees the actor's back. Set
`block: [-1.9, 2.2, 0.36]` on the post-open clearing scenes: he now stands left of the pedestal, body
3/4 to the camera, and `lookAtTarget` turns his head toward the slab (`card` anchor unchanged at
`(0, 1.9, 1.0)`). Camera two-shots then hold amazed face left + full slab right with no overlap
(`S09` ends at `(0.76, 1.95, 4.44 aim -0.69, 1.84, 1.71, fov 42)`, `S10` pulls back to
`(0.90, 1.96, 4.80 aim -0.62, 1.84, 1.62, fov 43.5)`, `S11` opens at
`(0.95, 1.97, 4.95 aim -0.60, 1.84, 1.60, fov 44)` so the three cuts match).

### 2.4 `finale` — open snowy rise, the great tree (grade `warm`, optional `cool`)

* Open snowy rise with snow glints; **tree centred at `(0, 0, -3.2)`**, ~7 units tall: 11 sculpted
  green tiers, ~80 warm/red/teal lights + 24 gold baubles + a 120-bead golden spiral garland, snow on
  the branch tips, a glowing star at y ≈ 7.0. Lights + star glow **pulse with the beat**.
* 5 wrapped presents around the foot of the tree, warm ground light pool, PointLight at the tree.
* Far **village silhouette at z ≈ −19 … −22** (gabled houses with warm window dots on a snow hill),
  9 distant pines, framing pines at |x| 5.2–10.7, moon at `(9, 12.5, -34)`, starry sky, snowfall.
  The finale sky is denser than the other worlds (`n = 1500` stars with small warm/white cross
  glints) so the S15/S17 tilt-ups into the night stay rich.

| anchor | value |
| --- | --- |
| actor `stand` `look-up` `notice` `reach` `open-arms` `amaze` `smile` `admire` `joy` `peaceful` | root `(0, 0, 1.4)`, facing +Z 3/4 toward the card (yaw 0.30) |
| actor `walk` / `approach` | `(0, 3.4)` → `(0, 1.4)`, facing −Z (toward the tree); `turn` rotates −Z → +Z 3/4 |
| card anchor | `(1.05, 1.95, 1.15)` |
| tree centre / star | `(0, 0, -3.2)` / `(0, 7.0, -3.2)` |

Camera starting points: wide `[[0, 0.5, 2.7, 8.8, 0, 2.9, -1.0, 0, 46], [1, 0.35, 2.5, 7.4, 0, 2.8, -1.2, 0, 46]]`;
actor + card two-shot `[[0, 0.8, 2.05, 6.2, 0.35, 2.15, 0.8, 0, 42], [1, 0.65, 2.0, 5.6, 0.38, 2.12, 0.8, 0, 42]]`;
slab `beside` close-up `[[0, 1.05, 2.0, 5.1, 1.0, 1.95, 1.1, 0, 40], [1, 0.95, 2.0, 4.9, 1.02, 1.95, 1.1, 0, 40]]`;
actor close-up `[[0, 0.5, 1.7, 4.4, 0.05, 1.55, 1.4, 0, 40], [1, 0.45, 1.7, 4.2, 0.05, 1.55, 1.4, 0, 40]]`.

---

## 3. Protagonist actions (`engine/protagonist.js`)

Character: young adult male, dark chestnut messy hair, dark expressive eyes with glints, brows,
mouth, dark navy winter coat (brass buttons, pockets, epaulettes), cream knitted scarf with two
swaying tails, dark trousers, brown fur-cuffed winter boots, winter gloves. ≈1.9 units tall.
All actions include breathing, a deterministic blink every 3.7 s and scarf sway.

| action | root / facing | performance |
| --- | --- | --- |
| `walk` | world walk lane (village `(0, 2.6)→(0, -2.6)`), facing travel direction (−Z) | 7.4 rad/s stride, arm swing, torso twist, bob |
| `walk-look` | same lane | walk + head turns left/right and tilts up, curious-smile face |
| `stand` | station, base yaw | idle breathing, slight weight shift, soft smile |
| `look-up` | station | head and torso tilt back, face goes amazed → peaceful |
| `notice` | station (slightly turned) | head snaps to the world focus, brows up, "o" mouth, one hand lifts |
| `turn` | station | pivots from facing −Z to the station yaw with a small step, curious face |
| `approach` | world lane (`clearing`: `x=0`, z 2.9→2.3) | slower stride that eases to a stop at p ≈ 0.82, gaze lifts to target |
| `reach` | station | one arm reaches toward the focus (p 0.12→0.46), hand glow, excited face |
| `touch` | `clearing` `(0.85, 0, 0.88)` facing gift | time-locked to the countdown: reach 0.95→1.335 s, hand glow on the box during the shudder, arms fly open after the burst |
| `open-arms` | station | both arms sweep wide (0.24 p), small hop, joyful/excited face |
| `amaze` | station | quick recoil, hands raised out, wide eyes, high brows, open mouth |
| `smile` | station | warm open smile, gentle sway, head tilt |
| `admire` | station | hands clasped at the chest, head tilt, tender face |
| `joy` | station | repeated bounce with both arms up, huge open smile, happy eyes |
| `peaceful` | station | slow sway, head tilted up, eyes gently closed, soft smile |
| `none` | — | no actor |

Facial expressions: `neutral`, `peaceful`, `curious`, `notice`, `excited`, `amazed`, `smile`,
`tender`, `joyful` (eye openness, brow height/tilt, mouth width/height/smile curve/open + tongue).

**Staging tip:** the station is face-on to the default +Z camera for `village` and `finale`, and
faces the gift/card in `clearing` and the shimmer in `forest`. For `clearing`/`forest` face close-ups
put the camera on the far side of the actor (see the reverse paths above), or use the optional scene
`block: [x, z, yaw]` key to restage the actor beside the prop (see §2.3 and §3 `block` in the table
above; S09–S11 use `[-1.9, 2.2, 0.36]`).

---

## 4. Reward slab (`engine/card.js`)

The film-level `hero` (`media/card.png`, the full Beckett-graded slab: label bar + cased card,
aspect ≈ 0.595) is rendered as a **true 3D collectible slab**, not a flat card:

* slab body `W = 1.74 × aspect` by `H = 1.74` by `0.20` thick in dark acrylic, with a glossy lighter
  side band that catches the scene light, bright corner edge highlights and a thin gold inlay line
  along the case edge;
* a bevelled front rim (cool white top/left, shaded bottom/right, 4 corner glints) that sits
  *outside* the artwork rectangle — the artwork plane fills the front face exactly, undistorted and
  uncovered, with `toneMapped:false` so the label stays crisp and legible at 2K;
* a dark ornate back (gold border, double frame lines, gold diamond emblem);
* a soft gold rim-light plane behind the slab, two halo glows, a 26-sparkle orbit, gentle bob/sway.

Scene `hero` must stay unset; set `card` instead. The prop reads the texture aspect at runtime, so
it adapts automatically if `card.png` changes.

| `card` | behaviour | scale |
| --- | --- | --- |
| `none` | no slab | — |
| `emerge` | rises from the opened gift `(0, 1.2, 0)` to the world card anchor over `min(1.5 s, 0.82 × length)`, turning from 3/4 (−0.95 rad) to front, arc + flash, then floats | 0.15 → 1 |
| `float` | hovers at the anchor: bob ±0.05, sway ±0.13 rad, halo | 1.0 |
| `close` | same anchor, smaller sway, brighter halo, 1.45× sparkles (hero close-up) | 1.20 |
| `orbit` | same anchor, ±0.32 rad slow rotation (always readable), 1.7× sparkles | 1.28 |
| `beside` | same anchor, ±0.16 rad sway, 1.65× sparkles | 1.32 |

**Framing the whole slab (incl. label):** keep the camera ≥ 3.4 units from the anchor for `close`
and ≥ 3.9 units for `orbit`/`beside` (FOV 40–42°). Tested full-slab close-ups:
clearing `close` `[[0, 0.3, 1.95, 4.3, 0.0, 1.92, 1.0, 0, 40], [1, 0.25, 1.95, 4.15, 0.0, 1.92, 1.0, 0, 40]]`;
clearing `orbit` `[[0, 1.7, 1.95, 4.6, 0.0, 1.9, 1.0, 0, 40], [1, 1.2, 1.95, 4.5, 0.0, 1.9, 1.0, 0, 40]]`;
finale `beside` `[[0, 1.05, 2.0, 5.1, 1.0, 1.95, 1.1, 0, 40], [1, 0.95, 2.0, 4.9, 1.02, 1.95, 1.1, 0, 40]]`.
For `float` in a two-shot, 5.4–5.8 units away is comfortable (slab ≈ 40 % of frame height).

---

## 5. Colour: palettes, grade and light rigs

`grade` selects the palette and the light rig: `cool` = navy/icy-blue/silver with warm practical
lights; `warm` = gold/amber/champagne. Default: `cool` for `village`/`forest`/`clearing`, `warm` for
`finale`. Set `grade: "warm"` on the post-open `clearing` scenes (and `cool` → `warm` across the
countdown). A scene `palette` override replaces the 5 colours only (rig still comes from the grade).

| world-grade | zenith | horizon/fog | ink | rim | accent | fog |
| --- | --- | --- | --- | --- | --- | --- |
| `village-cool` | `#050c22` | `#22386a` | `#0b1430` | `#8fc3ff` | `#ffb347` | .021 |
| `village-warm` | `#0a1030` | `#3a3868` | `#141235` | `#a3b9e8` | `#ffc766` | .021 |
| `forest-cool` | `#030a1c` | `#142c55` | `#07111f` | `#7fb8ff` | `#ffc25a` | .026 |
| `forest-warm` | `#0a0f2a` | `#3b2f52` | `#10102a` | `#a2b6e6` | `#ffcf70` | .03 |
| `clearing-cool` | `#040a1f` | `#1a305e` | `#0a1226` | `#86b8ff` | `#ffc15e` | .024 |
| `clearing-warm` | `#0c0a28` | `#5a3552` | `#170f2c` | `#ffbe7c` | `#ffd97a` | .024 |
| `finale-cool` | `#050b22` | `#1c3462` | `#0a1226` | `#8fc0ff` | `#ffc76a` | .02 |
| `finale-warm` | `#070a26` | `#3a2c58` | `#0e0c24` | `#ffc078` | `#ffcc66` | .02 |

Rig per world-grade (HemisphereLight sky/ground/intensity, key DirectionalLight colour/intensity/pos,
rim DirectionalLight colour/intensity/pos): see `LIGHTS` in `engine/anchors.js`. Point lights:
forest 1 (shimmer), clearing 1 (gift/card), finale 1 (tree), village 0. Swapping the `clearing`
grade from cool to warm is the film's colour turn (entry effects use the incoming accent colour).

---

## 6. Commands

```sh
# validate + render stills from any timeline file (default 1920x1080; writes out/shots/<slug>-<frame>.png)
node tools/shot.mjs test-timelines/village.json --at 2,6 --out out/shots/village
node tools/shot.mjs test-timelines/clearing.json --at 7.4,8.1,9.0,11.2 --out out/shots/clearing
node tools/shot.mjs timeline.json --at 44.5 --2k                   # 2560x1440 still (final delivery size)
node tools/shot.mjs timeline.json --at 44.5 --size 1920x1080       # force 1080p
node tools/shot.mjs timeline.json --at 44.5 --profile preview      # 640 px
node tools/shot.mjs timeline.json --at 44.5 --scale 0.5            # half of the timeline size
node tools/shot.mjs timeline.json --at 46.6                        # still at the timeline's own size

# unchanged project commands
npm run validate
npm run still -- --at 12.5
npm run preview
npm run render -- --workers 4
```

`tools/shot.mjs` validates the JSON with the same rules as `npm run validate` and reuses one browser
for all `--at` times. Renders go to `out/`.

Test timelines kept in `test-timelines/`: `village.json`, `forest.json`, `clearing.json`,
`finale.json`, `actions.json` (every actor action), `states.json` (gift `open`, warm village,
two-shots), `slab.json` (2560×1440: `emerge`, `close`, `orbit`, `beside` with the slab hero
`media/card_slab.png`). Copy their camera paths as starting points.

Sizing: nothing in the engine hardcodes a resolution. The film timeline is authored at
`"size": [2560, 1440]` (final delivery is 2K, 24 fps); the same timeline can render 1080p stills via
`--size 1920x1080`. Measured on this device when idle: **≈1.3–1.8 s per 1080p still and ≈2.6–2.9 s per
2560×1440 still** (SwiftShader, includes a background scene build on the first frame; `npm run render`
keeps the browser alive between frames, so the steady-state per-frame cost is at the lower end).

---

## 7. Minimal scene examples

```json
{"id": "there-she-is", "length": 6.333, "world": "clearing", "grade": "warm", "gift": "gone", "card": "emerge",
 "actor": "amaze", "weather": "snow", "camera": "drift",
 "path": [[0, 0.6, 1.9, 5.8, 0, 1.75, 0.9, 0, 42], [1, 0.55, 1.88, 5.3, 0, 1.76, 0.9, 0, 42]]}

{"id": "countdown", "length": 3.875, "world": "clearing", "grade": "cool", "gift": "countdown", "card": "none",
 "actor": "touch", "weather": "snow", "camera": "drift", "exit": "flare",
 "path": [[0, -0.95, 1.42, 2.35, 0.45, 1.22, 0.45, 0, 42], [1, -0.8, 1.4, 2.2, 0.45, 1.24, 0.45, 0, 42]]}

{"id": "chorus-bells", "length": 5.083, "world": "finale", "grade": "warm", "card": "beside",
 "actor": "joy", "weather": "snow", "camera": "drift",
 "path": [[0, 0.8, 2.05, 6.2, 0.35, 2.15, 0.8, 0, 42], [1, 0.65, 2.0, 5.6, 0.38, 2.12, 0.8, 0, 42]]}
```

The film-level `hero` must be `"media/card.png"` for any scene using `card` (warned if missing;
`tools/media.js` `pictureKey` includes the hero bytes for those scenes).
