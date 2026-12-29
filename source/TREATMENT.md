# A LITTLE CHRISTMAS MAGIC — Director's treatment

16:9 · **2560×1440 (2K)** · 24 fps · 2760 frames (115.000 s) · voxel-cinema, software WebGL
Music: supplied song `media/track.mp3`, 115.008 s, `score: "off"` · tempo grid 92.31 bpm, offset 0.07 s (beat k = 0.07 + k × 0.64998 s)
Hero: `media/card.png` — the real Binance Wallet Gacha reward (BGS 10 Black Label One Piece O-Nami card), shown as a 2D collectible floating in the 3D voxel world, never redrawn, distorted or replaced.
Shot-by-shot detail with frame numbers and draft camera keys: `docs/SHOTS.md`.

## Premise

Christmas Eve in a snowbound voxel village. A young man in a navy coat and cream scarf walks out under the falling snow, follows a trail of warm lights out of town and through a hushed pine forest, until he finds a golden shimmer waiting in a clearing: a single glowing Gacha gift on a snow-dusted pedestal. He holds his breath, he counts with the song — *Three… two… one… let the magic begin!* — touches the box, and the night turns gold. Out of the light the reward card rises and floats before him, a BGS-graded collectible shining like a small star while the clearing blooms into a Christmas festival rise with the whole lit tree, the village silhouette and a starry sky behind him. He smiles. Snow falls. *Merry Christmas.*

In one sentence: **a cool blue Christmas night is waiting for one warm wish to turn it gold, and the wish is a card.**

## Opening image / turn / final image

- **Opening image (f0–f242):** high aerial over a postcard village at night — navy roofs under snow, amber windows, moon and stars, snow drifting — then dropping in behind the walker's shoulder as a tiny golden glimmer waits on the path ahead.
- **The turn (f1011–f1104):** the countdown. The gift's glow swells on *Three*, particles orbit on *Two*, his hand touches on *One*, and on *let the magic begin* (44.02 s) the lid bursts, a gold column lifts, snowflakes freeze — and the grade flips from cool navy/silver to warm gold/champagne. The warm palette never leaves again.
- **The reveal (f1104–f1259):** *There she is!* — cut to gold as the card emerges from the opened gift, rises, turns front, settles. It is given 6+ unobstructed seconds and stays the brightest, sharpest object on screen for the next half of the film.
- **Final image (f2387–f2760):** the crane pull-back completes into a wide Christmas postcard — tree with its star, the young man and the floating card, village silhouette, starry sky, gentle snowfall — held still beneath the end-card overlay (111.0–115.0 s).

## Recurring detail — the golden shimmer

The motif that carries the story is **a small warm gold light in a cool blue world**. It appears four times, each time larger and closer, and each time with a different owner:

| Appearance | Where | What it proves |
| --- | --- | --- |
| 1. Glimmer on the snow (S01, 7.94 s; S03, 15.88–21.08 s) | village path edge → deep between the pines | something is calling him |
| 2. The gift's glow on the pedestal (S04–S07, 21.08–42.12 s) | clearing | the call has a source, and it is for him |
| 3. The card's halo and gold frame (S09–S14, 46.0–78.3 s) | clearing → finale | the shimmer is the reward; it is *her*, the card |
| 4. The tree lights, the star, the snow itself turning gold (S13–S18, 67.6–115.0 s) | finale | the wish spills out into the whole world |

A second, smaller motif: **the held breath**. He holds it before the gift (S05 – the camera nearly stops), the whole world holds it with him (S07 – snow hangs and the camera decelerates on *pauses*), and then the burst (S08) releases it into the choruses. The film breathes out from 44.02 s onward.

## Palette arc

| Act | Scenes | Palette | Meaning |
| --- | --- | --- | --- |
| **Cool — "the quiet wait"** (0.0–42.1 s) | S01–S07 | Deep navy zenith, silver-blue snow and fog, cold blue foreground; the only warm notes are window embers, lanterns, and the gift's small gold core. `grade: cool` | A peaceful, lonely, storybook Christmas Eve |
| **The turn** (42.125–46.0 s) | S08 | Cool blue until 44.02 s; the gold light column floods frame at the burst; by the cut the grade reads gold. `grade: cool→gold` (engine) | The wish is granted |
| **Gold — "the gift"** (46.0–115.0 s) | S09–S18 | Amber, champagne, warm white and honey gold on the card, the protagonist, the tree and the snow; the night sky stays a soft violet-navy overhead so the gold reads warm, never yellow. `grade: gold` | Wonder, warmth, celebration, blessing |

Practical notes: implement the change through the engine's `grade` field (cool before / gold after `countdown`), with the scene-level override only if a shot needs it (S08 is the only manual blend). Keep the card's own artwork colours untouched — the halo and sparkle sit *around* the card, not on its face.

## Camera language

- **Steady, motivated, never shaky.** Roll is 0 on every key. Each move is caused by a lyric word or a story beat, and each cut lands on a sung word onset (see `SHOTS.md` §0–1 for the frame table).
- **One axis, one side.** The camera lives at +Z looking toward −Z (and arcs around to the front-left for the reveal); the clearing and the finale keep the same left/right geography so the audience always knows where the gift, the card and the hero are.
- **Three aerial glides sandwich the film.** S01 (descending aerial into OTS), S13 (rising orbit round the finale) and S18 (crane pull-back to postcard) give the film its "film" scale; between them the camera gets close and personal.
- **The vocabulary, in order:** aerial glide → lateral elevated track → push through pines → arc establishing the clearing → MCU hold-breath → gift hero push → wide deceleration (the pause) → countdown push → pull-back with the light → revolve/drift around the emerging card → macro push on the card artwork → reaction two-shot → flare into finale → orbit around the trio → card orbit close-up → tilt-up to the stars and back down to his face → tender close-up → rising wide → sky tilt → smile descent → crane pull-back to postcard.
- **Height tells the story:** camera drops to eye level for every emotional line (S05, S15, S16, S17 close, S18 start) and rises only for wonder (stars at 80.36, 93.4–95.7; the chorus; the outro). The tilt up on *"Like a star on a winter night"* (80.36 s) and the tilt up on *"Under the stars, beneath the sky"* (93.38 s) are the film's two "look up" moments; the crane pull-back is its single "goodnight".
- **Cuts hold on the face.** The two-shot at 85.54 s (close-up smile, *"A Christmas wish before my eyes"*) is held through the cut at 86.04 s; the close-up at 97.56 s (*"smile"*) is held to the cut at 99.458 s. Nothing interrupts a smile.
- **No lyric text on screen.** The only typography is the end-card overlay (post-production PNG, 111.0–115.0 s). No cues in `timeline.json`.

## Character consistency

The protagonist is one model, unchanged for all 2760 frames (per CONTRACT.md):

- Young adult male, ≈1.85 units tall, head ≈0.5 cube; dark chestnut-brown slightly messy voxel hair; expressive dark eyes; friendly youthful face.
- Dark navy winter coat, cream knitted scarf, dark trousers, brown winter boots, simple winter gloves.
- Readable expressions, in this order through the film: **peaceful/wonder** (S01–S03, seen from behind) → **curious** (S04–S05) → **held breath / anticipation** (S05–S07) → **amazed** (S09, the reveal) → **admiring** (S10, S14) → **joyful grin** (S11) → **open-armed delight** (S13) → **tender smile** (S15–S16 close-ups) → **radiant joy** (S17) → **peaceful** (S18).
- The scarf and coat must read as the same navy/cream in cool and gold grades; the gold grade warms the key light and rim, not his costume colours.
- Close-ups (S05, S11, S15 end, S16, S17 end) hold ≥0.8 s so the expression reads; the MCU framing must show eyes, brows and mouth.

## Exact sync cues

All times are film seconds; frame = the first frame at or after the time (24 fps). The full table with every word is in `docs/SHOTS.md` §1.

| Cue | Time (s) | Frame | What locks to it |
| --- | --- | --- | --- |
| "Three," | 42.12 | 1011 | Cut into `countdown` two-shot; gift glows brighter (in-scene 0.000) |
| "two," | 42.76 | 1027 | Golden particles start orbiting the box (in-scene 0.635) |
| "one," | 43.46 | 1044 | Protagonist's hand touches; box shudders, light leaks (in-scene 1.335) |
| "let the magic begin" | 44.02 | 1057 | **Burst**: lid/bow open, gold light column, snowflakes freeze; grade flips cool→gold (in-scene 1.895) |
| "There she is!" | 45.98 | 1104 | Cut to gold; card `emerge` from the opened gift; camera follows it up |
| Chorus "Oh-oh-oh, the bells all ring" | 67.60 | 1623 | Cut into `chorus-bells`; orbit steps on each "Oh" (67.60 / 68.14 / 68.42); tree lights pulse on the beat grid |
| "A beautiful card, a golden glow" | 72.52 | 1741 | Cut into card orbit close-up (largest card) |
| "Like a star on a winter night" | 80.36 | 1929 | **Tilt up** from the card to the tree-top star and the starry sky |
| "One little gift, one sweet surprise" | 82.88 | 1990 | Camera descends to protagonist + card two-shot |
| "A Christmas wish before my eyes" | 85.54 | 2053 | **Close-up smile** on the protagonist, held through the cut at 86.04; pulls back to include the card on "before my eyes" |
| Chorus "Oh-oh-oh, let the magic shine" | 88.68 | 2128 | Cut into `magic-shine`; camera rises into a glowing wide |
| "Under the stars, beneath the sky" | 93.38 | 2242 | Tilt/crane up to the tree star and starry sky |
| "She's the reason I smile tonight" | 96.04 | 2305 | Camera comes down to the smiling close-up |
| "Snow falls softly…" | 99.00 | 2387 | Cut (99.458) into the holding two-shot; snow begins; long crane pull-back starts |
| "Merry Christmas" | 109.92 | 2639 | Postcard wide complete and locked |
| End card overlay | 111.00 | 2664 | Post-production PNG overlay over the locked postcard, to 115.00 (f2760) |

(Word times from Whisper `analysis/words.json`. The scene boundaries were snapped to these onsets — see `docs/SHOTS.md` §0 for the exact deltas from the CONTRACT proposal, including the correction that `treasure-forever` is 373 frames so the total is 2760.)

## Beats and pacing

| Section | Frames | Approx. s | Energy | Camera/actor mode |
| --- | --- | --- | --- | --- |
| Verse 1 — the wish (S01–S02) | 0–381 | 0–15.9 | gentle, storybook | aerial glide → lateral track; protagonist walking |
| Verse 1 — the shimmer (S03) | 381–506 | 15.9–21.1 | hushed, curious | push through pines onto a small gold glow |
| Pre-chorus — the gift (S04–S07) | 506–1011 | 21.1–42.1 | rising anticipation | arc, MCU, hero push, decelerating wide |
| Countdown & reveal (S08–S09) | 1011–1259 | 42.1–52.5 | peak surprise | countdown push, burst, emerge, drift-left reveal |
| Chorus 1 (S10–S12) | 1259–1623 | 52.5–67.6 | radiant | macro card, reaction, flare into finale, pull-back wide |
| Chorus 2 (S13–S15) | 1623–2065 | 67.6–86.0 | full joy | beat orbit, card orbit close, tilt-up, close-up smile |
| Bridge (S16) | 2065–2128 | 86.0–88.7 | tender | close-up two-shot with the card beside him |
| Chorus 3 (S17) | 2128–2387 | 88.7–99.5 | celebration | rising wide, sky tilt, smile descent |
| Outro (S18) | 2387–2760 | 99.5–115.0 | blessing | long crane pull-back to postcard, end card |

## Sound

No added score (`score: "off"`); the supplied song carries the film. Sparse, optional synthesised SFX in `timeline.json` should only mark diegetic action: `bell` on the chorus downbeats (67.625) and the "bells" word (69.06), `spark` on the burst (44.02) and on the card's emergence (46.0), `chime` on "chime" (33.68) and on "A Christmas wish" (85.54), `whoosh` leading into the tilt-up (80.4) and the crane-out (99.46), and a soft `wind` bed at the forest cut (15.875). Keep gains low (≤0.5) so they sit under the vocal.

## Hardest shot and the fallback

**Hardest:** S15 `shining-bright` — three camera intentions (card close → tilt to the sky → descend to two-shot → face close-up) inside 7.7 s with keys on exact word times, while the hero card, the 7-unit tree, the protagonist and the weather all animate. In the voxel engine, the key risk is the path easing to a stop at each key (card, sky, two-shot, face) so the move reads as four holds rather than one fluid sweep.

**Fallback that keeps the point:** collapse the descent and the face push into one move (sky at 0.400–0.550 → face close-up by 0.940), letting the two-shot pass through on the way down; or move the close-up smile cleanly to the cut at 86.04 s (S16), where it already continues for a full 2.6 s. The lyric-to-image promise — "Like a star on a winter night" → the tilt up — is preserved first; everything else gives way.

Secondary risk: S10's macro push on the card must not crop the artwork's own frame or clip the card's turning corner; the card's full bounding box is checked in the stills at the start, middle and end of the shot.

## Verification plan (Phase 2)

1. Author `timeline.json` exactly to `docs/SHOTS.md`; `npm run validate` clean.
2. For every shot, render stills at its start, middle and end with `npm run still -- --at`, view each PNG, and confirm: protagonist readable and unobstructed, card centred/legible where the card is on screen (S09–S17), nothing clips or intersects geometry, horizon level, motivated framing.
3. Spot-check the countdown beats (42.2 / 42.8 / 43.5 / 44.05 / 44.5) and the emerge (46.0 / 46.3 / 46.7 / 47.4).
4. Tune keys until every still composes; re-validate after every edit. Report every shot's frames, what the stills actually showed, and any weakness left unfixed to `~/.capy/artifacts/captain-captain/reports/timeline.md`.


## As built (Phase 2)

- **Deliverable size:** `"size": [2560, 1440]` — every still in the Phase-2 verification was rendered at 2K with
  `node tools/shot.mjs timeline.json --at <seconds>` (the timeline's own size).
- **In-world lyric captions:** 43 word-synced voxel-letter cues added in `timeline.json` (see `docs/SHOTS.md`
  §1b for the full list, timings and styles). They sit in the top band of frame; a vertical-balance pass keeps
  each block clear of the card, the gift and faces as the camera moves, and the engine's own "settled text
  leaves frame" check passes on a 215-point sweep across every cue window. The end-card window is uncovered
  (the last in-scene cue, "Merry Christmas", runs to 111.78 s and is replaced by the post overlay at 111.0 s).
  One validator warning is kept deliberately: "The whole world pauses / as I glance" ends on the countdown cut
  at 42.125 s so the countdown starts exactly on "Three".
- **Camera changes from the Phase-1 draft:** the clearing MCU/two-shot cameras were rebuilt around the real
  clearing station anchor (`(-1.15, 0, 2.75)`), the hold-breath close-up uses the engine's reverse path and its
  captions are yawed 180° to face that camera; the card close-ups (there-she-is, lovely-portrait, gacha-dream,
  the shining-bright card opener) were pulled back to 3.4–4.7 units and aimed slightly above the slab so the
  whole 3D slab (label included) sits in frame with a caption band above it. The surprise take now uses
  `card: float`. In `shining-bright` and `magic-shine` the sky captions complete before the camera tilts down
  onto the smiling face; the `christmas-wish` scene pulls back from the close-up to the two-shot by 86.7 s; the
  `treasure-forever` crane-out holds the close-up for 1.4 s and then pulls back to the locked postcard.
- **Still verification:** start / middle / end of all 18 shots plus the countdown beats (42.3 / 43.5 / 44.1 /
  44.6 / 45.9), the emerge (46.1 / 46.6 / 47.3 / 49.2), and the caption settle time of all 43 cues were rendered
  at 2K and inspected; see `reports/timeline.md` for what each showed.
