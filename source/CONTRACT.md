# A LITTLE CHRISTMAS MAGIC — production contract

Shared source of truth for every thread working on this film.
Project root: `E:\Binance vids\vids\christmas-magic` (voxel-cinema project, created from the installed skill `C:\Users\user\.agents\skills\voxel-cinema`).

## Film

- Slug `christmas-magic`, title `A Little Christmas Magic`, size `[1920, 1080]`, fps `24`.
- 2760 frames = 115.0 s exactly. Music: `media/track.mp3` (supplied song, 115.008 s), `score: "off"`.
- Tempo grid: `bpm: 92.31`, `beatOffset: 0.07` (beats at 0.07 + k*0.6485 s).
- Film-level `hero`: `media/card.png` — the real Binance Wallet Gacha reward card (crop of
  `E:\Binance vids\WhatsApp Image 2026-12-23 at 10.14.31 AM.jpeg`). It is shown as a 2D collectible
  card floating in the 3D voxel world. Artwork must never be redrawn, distorted or replaced.
- Renderer is software WebGL (SwiftShader). Keep draw calls, lights and particle counts modest:
  emissive surfaces = `MeshBasicMaterial` colours, not many `PointLight`s.

## Word-level lyric times (from Whisper word_timestamps, `analysis/words.json`)

```
0.00 Snow is falling, bells are bright | 3.00 Little stars light up the night
5.40 I made a wish, the world aglow | 7.94 There's a gift beneath the snow
10.10 Through the quiet winter town | 13.40 I follow lights that lead me 'round
15.86 A golden shimmer, soft and small | 18.50 A secret waiting through it all
21.08 A Binance Gacha gift for me | 23.56 A little mystery beneath the tree
26.22 I hold my breath, the night feels new | 28.96 What kind of magic waits inside?
31.42 My heart is beating with the chime | 34.18 The snowflakes dance in perfect time
36.66 One little wish, one little chance | 39.30 The whole world pauses as I glance
42.12 Three, 42.76 two, 43.46 one, 44.02 let the magic begin   (begin 45.40)
45.98 There she is  (is 46.96)
47.44 A lovely face in golden light | 49.94 A little star on Christmas night
52.32 Her portrait shines so warm and bright | 54.94 A work of art before my eyes
57.96 I never knew a card could be | 60.40 Such a sweet surprise for me
62.76 A golden frame, a winter glow | 65.22 A little wonder to behold
67.60 Oh-oh-oh, the bells all ring | 70.22 Look at the wonder Christmas brings
72.52 A beautiful card, a golden glow | 75.20 A little Gacha dream come true
77.86 Oh-oh-oh, she's shining bright | 80.36 Like a star on a winter night
82.88 One little gift, one sweet surprise | 85.54 A Christmas wish before my eyes
88.68 Oh-oh-oh, let the magic shine | 90.92 A little wonder, soft and bright
93.38 Under the stars, beneath the sky | 96.04 She's the reason I smile tonight
99.00 Snow falls softly, the world aglow | 101.36 I'll keep this memory as it glows
103.92 A little gift, a night to remember | 106.60 A Christmas magic to treasure forever
109.92 Merry Christmas
```

## Scene map (frame-accurate, 24 fps; sum = 2760 frames)

| id | frames | start s | length s | lyric beat | world | grade |
| --- | --- | --- | --- | --- | --- | --- |
| snow-night | 242 | 0.000 | 10.083 | Snow is falling … beneath the snow | village | cool |
| quiet-town | 139 | 10.083 | 5.792 | Through the quiet winter town / I follow lights that lead me 'round | village | cool |
| golden-shimmer | 125 | 15.875 | 5.208 | A golden shimmer, soft and small / A secret waiting through it all | forest | cool |
| gacha-gift | 130 | 21.083 | 5.417 | A Binance Gacha gift for me / A little mystery beneath the tree | clearing | cool |
| hold-breath | 124 | 26.500 | 5.167 | I hold my breath … what kind of magic waits inside? | clearing | cool |
| heartbeat | 126 | 31.667 | 5.250 | My heart is beating with the chime / The snowflakes dance in perfect time | clearing | cool |
| whole-world | 128 | 36.917 | 5.333 | One little wish … the whole world pauses as I glance | clearing | cool |
| countdown | 93 | 42.250 | 3.875 | Three, two, one… let the magic begin! (Three 0.0, Two 0.635, One 1.335, Open 1.895 in-scene) | clearing | cool→gold |
| there-she-is | 152 | 46.125 | 6.333 | There she is! / A lovely face in golden light / A little star on Christmas night | clearing | gold |
| lovely-portrait | 135 | 52.458 | 5.625 | Her portrait shines … a work of art before my eyes | clearing | gold |
| sweet-surprise | 123 | 58.083 | 5.125 | I never knew a card could be / Such a sweet surprise for me | clearing | gold |
| wonder-behold | 116 | 63.208 | 4.833 | A golden frame, a winter glow / A little wonder to behold | clearing/finale | gold |
| chorus-bells | 122 | 68.042 | 5.083 | Oh-oh-oh, the bells all ring / Look at the wonder Christmas brings | finale | gold |
| gacha-dream | 125 | 73.125 | 5.208 | A beautiful card, a golden glow / A little Gacha dream come true | finale | gold |
| shining-bright | 185 | 78.333 | 7.708 | Oh-oh-oh, she's shining bright / Like a star on a winter night | finale | gold |
| christmas-wish | 74 | 86.042 | 3.083 | One little gift, one sweet surprise / A Christmas wish before my eyes | finale | gold |
| magic-shine | 248 | 89.125 | 10.333 | Oh-oh-oh, let the magic shine … she's the reason I smile tonight | finale | gold |
| treasure-forever | 384 | 99.458 | 16.000 | Snow falls softly … Merry Christmas (end card overlay from 111.0 s) | finale | gold |

(The table is a proposal; the timeline owner may shift a boundary by a frame or two and may
split/merge shots, but the total must stay 2760 frames and boundaries should sit on lyric word
onsets from the list above. `end card` is a post-production PNG overlay for 111.0–115.0 s.)

## Engine vocabulary (new names to register)

### Worlds (register in `tools/timeline.js` `lists.world`, route in `engine/main.js`)

| name | content | key anchors (world units, y up, camera usually at +Z looking toward −Z) |
| --- | --- | --- |
| `village` | snowy Christmas village at night: wooden voxel houses with snow roofs and warm glowing windows, decorated trees, lanterns, street lamps, snowy path | path runs along z from z=+4 to z=−6 at x=0; houses left/right at \|x\| 4–9; mountains at z≈−30; moon + stars; protagonist walk line: root moves (0,·,2.6)→(0,·,−2.6) during `walk`/`walk-look` across p 0→1, facing −Z |
| `forest` | tall snow-laden pines either side of a snow path, moonlight, low fog, drifting golden motes, a warm golden shimmer/glow deep between the trees | shimmer light near (−0.4, 1.5, −5.5); protagonist stands/walks near z=+1.6..+2.2 facing −Z |
| `clearing` | round snowy clearing ringed by pines; stone/snow pedestal at origin (top y≈0.55); golden gacha gift (gold box, ribbons, bow, glow) centred at (0, 1.2, 0); after opening, the gift is gone and the reward card floats at anchor (0, 1.9, 1.0) | protagonist at z≈+2.7 (stand), approach moves z 2.9→2.3; gift at (0,1.2,0); card anchor (0,1.9,1.0) |
| `finale` | open snowy rise with a magnificent decorated Christmas tree centred at (0,0,−3.2) (~7 units tall, warm lights, gold baubles, star), village silhouette far behind (z≈−20), starry sky, gentle snowfall | protagonist anchor (0, 0, 1.4) facing +Z/3-quarter; card anchor (1.05, 1.95, 1.15); tree lights pulse with `beat` |

### Scene fields added to timeline validation (`tools/timeline.js` `keys(s, ...)`)

- `card`: `none | emerge | float | close | orbit | beside`
  — `emerge`: card rises out of the opened gift from (0,1.2,0) to the card anchor while scaling 0.15→1 and settling from 3/4 turn to front.
  — `float`: card hovers at the world's card anchor with bob/sway, golden halo, sparkles.
  — `close` / `orbit` / `beside`: same anchor with slightly larger scale (1.2–1.35) and richer sparkle, for close-ups / orbiting shots.
- `gift`: `closed | countdown | open | gone`
  — `closed`: gift sits on the pedestal with a soft glow.
  — `countdown`: in-scene beats at t = 0.0 (Three: gift glows brighter), 0.635 (Two: golden particles start orbiting the box), 1.335 (One: protagonist hand touches, box shudders, light leaks), 1.895 (Open: lid/bow bursts open, gold light column + burst, frozen snowflakes).
  — `open`: post-burst state, gift shell gone, light fading.
  — `gone`: nothing but a soft residue glow on the pedestal (used once the card has emerged).
- `grade` (optional): `cool | warm` — if a shot needs a manual grade override. Default cool before `countdown`, warm after.

### Protagonist actions (`engine/protagonist.js`, register in `lists.actor`)

`walk`, `walk-look`, `stand`, `look-up`, `notice`, `turn`, `approach`, `reach`, `touch`, `open-arms`, `amaze`, `smile`, `admire`, `joy`, `peaceful`, `none`.

Character (never changes): young adult male, dark chestnut-brown slightly messy voxel hair, expressive dark eyes, friendly youthful face, dark navy winter coat, cream knitted scarf, dark trousers, brown winter boots, simple winter gloves. Blocky proportion ≈ 1.85 units tall, head ~0.5 cube. Must show readable facial expressions (eyes, brows, mouth): peaceful, curious, amazed, excited, joyful, tender.

## File ownership (one owner per file; never edit another owner's file)

- Engine thread: `engine/**`, `tools/timeline.js`, `tools/media.js`, `tools/capture.js`, `tools/finish.js` (only if required), `docs/ENGINE_API.md`.
- Timeline thread: `timeline.json`, `TREATMENT.md`, `docs/SHOTS.md`.
- Assets thread: `media/card.png`, `media/logo_binance.png`, `endcard.png`, `tools_py/**` (python helpers), `CREDITS.md`.
- Captain: runs previews/render, post overlay, final QA and delivery.

## Commands (run from the project root)

- `npm run validate`
- `npm run still -- --at 12.5` → `out/still-<frame>.png` (1080p, ~4 s each)
- `npm run preview` → 640 px low-res preview with sound (`out/preview/christmas-magic.mp4`)
- `npm run board -- --check` → 1 still per scene cue (we have no lyric cues, so only use for text scenes)
- `npm run render -- --workers 4` → full 1080p export (slow: ~1.4 s/frame; only the Captain runs the final render)

Only one process may write `out/cache/**` or `out/preview/**` at a time. While iterating, use
`npm run still` (cheap) and view the PNG with the `read` tool.

## Quality bar (from the person's brief)

- Postcard-beautiful voxel Christmas world; cinematic lighting, depth, snowfall, stars, warm
  windows, golden magic. It must feel like a short animated Christmas film, not a game capture.
- Cool blue/silver palette before the Gacha opens; warm gold/amber afterwards. The colour
  turn is a story beat.
- Camera: smooth, motivated (aerial glide, tracking, OTS, close-up, dolly-in, orbit, macro,
  dolly-out/crane); no shake, no abrupt cuts across emotional moments.
- The real reward card (`media/card.png`) must remain recognizable and unchanged: fan the camera
  close on the "There she is!" reveal and give it room to breathe (6+ s of clear card).
- Sync: gift opens on "Let the magic begin" (44.02 s); card emerges on "There she is!" (45.98 s);
  colour flips to warm gold at that reveal; chorus energy from 67.6 s; crane pull-back and end
  card in the outro.
