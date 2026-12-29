# A Little Christmas Magic — Binance Wallet Gacha Christmas voxel short film

A 16:9 voxel animated Christmas music video built around the supplied song *A Little Christmas Magic*,
telling the story of a young voxel adventurer who discovers a glowing Binance Wallet Gacha gift in a
snowy forest clearing and opens it to reveal the real graded reward card.

## Deliverables

| file | what |
| --- | --- |
| `video/christmas-magic-2k.mp4` | **Final film** — 2560×1440 (2K), 24 fps, 115.0 s, H.264 + AAC stereo |
| `video/christmas-magic-preview-640.mp4` | Lightweight 640 px preview |
| `video/poster.jpg` | Poster frame from the final export |
| `video/qa-report.json` | Export QA report (encoding, loudness, frame checks) |
| `source/` | Full voxel-cinema project: engine, tools, timeline, assets, docs |

The final MP4 is attached to the GitHub Release (it is larger than GitHub's 100 MB in-repo limit).

## The film

18 shots, 2760 frames, cut to the song's lyric onsets (word-level timestamps extracted with Whisper):

1. **Snowy village** — aerial glide down to the protagonist walking the lamp-lit lane.
2. **The golden shimmer** — a warm light between snow-laden pines.
3. **The clearing** — the golden Gacha gift on a rune-lit pedestal.
4. **Countdown** — "Three, two, one, let the magic begin": gift brightens, particles orbit, hand touches,
   gold burst, snow frozen in air.
5. **There she is!** — the real reward (a BGS 10 Pristine graded One Piece card, Beckett label included)
   rises from the gift as a 3D collectible slab; the palette turns from cool navy to warm gold.
6. **Chorus / finale** — protagonist, floating slab and the great Christmas tree; crane pull-back to the
   whole village under the stars, then the title end card.

**Captions:** 43 in-world 3D voxel lyric captions, animated word-by-word on the sung onsets, placed so
they never cover the reward card or the protagonist's face.

## Source layout (`source/`)

- `timeline.json` — the whole film as data: 18 scenes, camera paths, actor actions, card/gift states,
  caption cues with per-word times.
- `engine/` — Three.js voxel engine: `village.js`, `forest.js`, `clearing.js`, `finale.js` worlds;
  `protagonist.js` voxel hero with 16 actions and expressions; `card.js` 3D collectible slab;
  `main.js` routing, `post.js` post-processing, `kit.js` block/glow/weather helpers.
- `tools/` — voxel-cinema capture/render/QA tools (`shot.mjs`, `capture.js`, `finish.js`, `audio.js`, …).
- `media/` — supplied song (`track.mp3`), reward slab art (`card.png`), inner-card crop, Binance logo.
- `docs/` — `ENGINE_API.md` (engine vocabulary + anchors) and `SHOTS.md` (as-built frame map).
- `TREATMENT.md`, `CREDITS.md`, `CONTRACT.md` — creative direction, credits/licences, production contract.
- `analysis/` — Whisper word timings (`words.json`) and audio analysis scripts.
- `tools_py/` — asset builders (card crop, end card, poster) and timeline generator.

## Rebuild

```sh
cd source
npm ci --ignore-scripts
npm run setup         # Playwright Chromium headless shell
npm run doctor
npm run render -- --workers 4   # -> out/standard/christmas-magic.mp4 (2560x1440)
```

Requires Node 22.20+ and FFmpeg with libx264.
