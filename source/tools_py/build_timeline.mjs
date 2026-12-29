// Builds timeline.json for "A Little Christmas Magic" from the shot list in docs/SHOTS.md.
// Run from the project root:  node tools_py/build_timeline.mjs
import fs from 'node:fs';

const FPS = 24;
const scenes = [];
const add = (id, frames, o) => scenes.push({ id, length: frames / FPS, ...o });

// S01 — snow-night · 0–242 · "Snow is falling, bells are bright"
add('snow-night', 242, {
  world: 'village', camera: 'drift', actor: 'walk-look', weather: 'snow', grade: 'cool', exit: 'cut',
  path: [
    [0.00,  2.90, 6.60, 11.20, 0.00, 1.20, -1.60, 0, 44],
    [0.36,  1.90, 5.10,  9.20, 0.00, 4.60, -5.50, 0, 43],
    [0.55,  1.15, 2.55,  6.40, 0.00, 1.35,  0.20, 0, 40],
    [1.00,  0.75, 1.70,  3.20, 0.35, 1.00, -3.60, 0, 38],
  ],
});

// S02 — quiet-town · 242–381 · "Through the quiet winter town"
add('quiet-town', 139, {
  world: 'village', camera: 'drift', actor: 'walk', weather: 'snow', grade: 'cool',
  path: [
    [0.00, -3.60, 3.40, 6.80,  0.00, 1.30,  0.30, 0, 42],
    [0.50,  2.60, 2.60, 4.40,  0.00, 1.35,  0.00, 0, 40],
    [1.00,  1.30, 1.90, 1.60, -0.20, 1.35, -1.80, 0, 39],
  ],
});

// S03 — golden-shimmer · 381–506 · "A golden shimmer, soft and small"
add('golden-shimmer', 125, {
  world: 'forest', camera: 'drift', actor: 'walk', weather: 'snow', grade: 'cool',
  path: [
    [0.00,  1.20, 1.95,  4.80, -0.40, 1.45, -3.20, 0, 40],
    [0.55,  0.55, 1.55,  1.10, -0.40, 1.50, -5.40, 0, 36],
    [1.00, -0.20, 1.52, -2.00, -0.40, 1.50, -5.50, 0, 32],
  ],
});

// S04 — gacha-gift · 506–630 · "A Binance Gacha gift for me"
add('gacha-gift', 124, {
  world: 'clearing', camera: 'drift', actor: 'approach', weather: 'snow', grade: 'cool', gift: 'closed', card: 'none',
  path: [
    [0.00,  2.40, 2.70, 6.40, 0.00, 1.20, 0.00, 0, 42],
    [0.55, -2.30, 1.70, 3.50, 0.00, 1.25, 0.30, 0, 40],
    [1.00, -1.50, 1.45, 2.70, 0.15, 1.30, 0.50, 0, 38],
  ],
});

// S05 — hold-breath · 630–755 · "I hold my breath, the night feels new"
// 0.00–0.44: MCU on his face from the front side (wide eyes, parted lips);
// 0.44–1.00: slide around/behind his shoulder and hand the frame to the gift.
add('hold-breath', 125, {
  world: 'clearing', camera: 'drift', actor: 'stand', weather: 'snow', grade: 'cool', gift: 'closed', card: 'none',
  path: [
    [0.00,  0.55, 1.78, 1.35, -1.15, 1.74, 2.75, 0, 34],
    [0.42,  0.43, 1.78, 1.50, -1.15, 1.73, 2.75, 0, 33],
    [0.58,  0.30, 1.72, 1.95, -0.70, 1.62, 2.10, 0, 34],
    [0.78, -0.08, 1.58, 3.15,  0.00, 1.32, 0.40, 0, 36],
    [1.00, -0.22, 1.55, 3.55,  0.00, 1.28, 0.05, 0, 36],
  ],
});

// S06 — heartbeat · 755–880 · "My heart is beating with the chime"
add('heartbeat', 125, {
  world: 'clearing', camera: 'drift', actor: 'reach', weather: 'snow', grade: 'cool', gift: 'closed', card: 'none',
  path: [
    [0.00, 0.45, 1.38, 3.15, 0.00, 1.24, 0.02, 0, 38],
    [0.50, 0.20, 1.32, 2.45, 0.00, 1.24, 0.00, 0, 36],
    [1.00, 0.25, 1.42, 1.95, 0.03, 1.30, 0.00, 0, 35],
  ],
});

// S07 — whole-world · 880–1011 · "One little wish, one little chance"
// Wide clearing -> slow arc around the gift's right side -> tight two-shot of
// his glance back (on camera) with the gift beside him.
add('whole-world', 131, {
  world: 'clearing', camera: 'drift', actor: 'notice', weather: 'snow', grade: 'cool', gift: 'closed', card: 'none',
  path: [
    [0.000, 1.60, 2.80, 5.70,  0.00, 1.25, 0.20, 0, 42],
    [0.520, 3.00, 2.15, 3.90, -0.30, 1.40, 1.25, 0, 40],
    [0.660, 3.10, 2.00, 3.45, -0.38, 1.42, 1.35, 0, 40],
    [1.000, 3.20, 1.72, 2.80, -0.45, 1.42, 1.45, 0, 41],
  ],
});

// S08 — countdown · 1011–1104 · "Three, two, one… let the magic begin"
// In-scene beats: Three 0.000 · Two 0.635 · One 1.335 · Open/burst 1.895
add('countdown', 93, {
  world: 'clearing', camera: 'drift', actor: 'touch', weather: 'snow', grade: 'cool', gift: 'countdown', card: 'none',
  path: [
    [0.000,  0.15, 1.55, 4.60, 0.00, 1.25, 1.05, 0, 38],
    [0.164,  0.05, 1.50, 4.10, 0.00, 1.25, 0.85, 0, 36],
    [0.344, -0.05, 1.46, 3.65, 0.00, 1.24, 0.60, 0, 35],
    [0.489, -0.15, 1.46, 3.50, 0.00, 1.32, 0.55, 0, 35],
    [0.720,  0.10, 2.35, 4.90, 0.00, 1.80, 0.15, 0, 40],
    [1.000,  0.05, 2.55, 5.35, 0.00, 1.90, 0.10, 0, 40],
  ],
});

// S09 — there-she-is · 1104–1259 · "There she is!"
// On the reveal cut he is restaged beside the pedestal (block: x, z, yaw), body
// 3/4 to camera, head turned to the slab. Camera holds a centred two-shot:
// amazed face left, full slab rising right; eases in as the slab settles.
add('there-she-is', 155, {
  world: 'clearing', camera: 'drift', actor: 'amaze', weather: 'snow', grade: 'warm', gift: 'gone', card: 'emerge',
  block: [-1.9, 2.2, 0.36],
  path: [
    [0.000, 0.65, 2.04, 5.05, -0.80, 1.52, 1.05, 0, 43.0],
    [0.220, 0.72, 2.00, 4.80, -0.72, 1.74, 1.35, 0, 42.0],
    [0.480, 0.82, 1.97, 4.62, -0.66, 1.82, 1.62, 0, 42.0],
    [0.700, 0.80, 1.96, 4.55, -0.68, 1.84, 1.68, 0, 42.0],
    [1.000, 0.76, 1.95, 4.44, -0.69, 1.84, 1.71, 0, 42.0],
  ],
});

// S10 — lovely-portrait · 1259–1394 · "Her portrait shines so warm and bright"
// Macro push on the art, hold, then pull back to the two-shot: whole slab
// right + protagonist (hands clasped, tender) lower-left on "before my eyes".
add('lovely-portrait', 135, {
  world: 'clearing', camera: 'drift', actor: 'admire', weather: 'snow', grade: 'warm', gift: 'gone', card: 'close',
  block: [-1.9, 2.2, 0.36],
  path: [
    [0.00, 0.55, 1.96, 3.75,  0.00, 1.90, 1.00, 0, 35.0],
    [0.20, 0.40, 1.94, 2.95,  0.00, 1.91, 1.00, 0, 32.5],
    [0.42, 0.33, 1.93, 2.70,  0.00, 1.92, 1.00, 0, 31.8],
    [0.62, 0.28, 1.92, 2.55,  0.00, 1.92, 1.00, 0, 31.0],
    [0.78, 0.72, 1.94, 3.55, -0.30, 1.88, 1.42, 0, 39.0],
    [1.00, 0.90, 1.96, 4.80, -0.62, 1.84, 1.62, 0, 43.5],
  ],
});

// S11 — sweet-surprise · 1394–1517 · "I never knew a card could be / Such a sweet surprise for me"
// Reaction two-shot: joyful face left, slab right. The push pans/dollies in
// toward his bouncing joy (keeping the whole slab in frame), then eases back
// and lifts for the flare exit.
add('sweet-surprise', 123, {
  world: 'clearing', camera: 'drift', actor: 'joy', weather: 'snow', grade: 'warm', gift: 'gone', card: 'beside', exit: 'flare',
  block: [-1.9, 2.2, 0.36],
  path: [
    [0.00, 0.95, 1.97, 4.95, -0.60, 1.84, 1.60, 0, 44.0],
    [0.42, 0.60, 1.95, 4.82, -0.74, 1.84, 1.68, 0, 45.5],
    [0.70, 0.20, 1.95, 4.86, -0.85, 1.84, 1.73, 0, 47.0],
    [0.85, 0.55, 2.00, 4.90, -0.74, 1.84, 1.66, 0, 45.5],
    [1.00, 1.30, 2.16, 5.30, -0.50, 1.86, 1.48, 0, 45.0],
  ],
});

// S12 — wonder-behold · 1517–1623 · "A golden frame, a winter glow / A little wonder to behold"
add('wonder-behold', 106, {
  world: 'finale', camera: 'drift', actor: 'smile', weather: 'snow', grade: 'warm', card: 'float',
  path: [
    [0.000, 0.35, 2.05, 3.35, 1.05, 1.95, 1.15, 0, 34],
    [0.330, 0.05, 2.15, 3.90, 0.95, 1.98, 1.05, 0, 36],
    [0.640, 1.35, 2.60, 5.60, 0.45, 2.60, -1.20, 0, 42],
    [1.000, 1.75, 2.85, 6.10, 0.40, 2.70, -1.35, 0, 42],
  ],
});

// S13 — chorus-bells · 1623–1741 · "Oh-oh-oh, the bells all ring / Look at the wonder Christmas brings"
add('chorus-bells', 118, {
  world: 'finale', camera: 'drift', actor: 'open-arms', weather: 'sparks', grade: 'warm', card: 'orbit',
  path: [
    [0.000,  2.85, 1.70, 4.75, 0.25, 2.35, -0.40, 0, 42],
    [0.105,  2.30, 1.85, 5.05, 0.20, 2.45, -0.50, 0, 42],
    [0.162,  1.90, 2.00, 5.25, 0.15, 2.55, -0.60, 0, 42],
    [0.292,  1.10, 2.25, 5.45, 0.10, 2.75, -1.00, 0, 43],
    [0.527, -0.60, 2.30, 5.50, 0.05, 2.65, -1.20, 0, 43],
    [1.000, -2.45, 2.45, 4.65, 0.10, 2.40, -0.60, 0, 42],
  ],
});

// S14 — gacha-dream · 1741–1880 · "A beautiful card, a golden glow / A little Gacha dream come true"
// Pure slab glamour orbit (no actor in this shot): a slow intimate arc around
// the collectible while bokeh sparks drift past, before cutting back to him.
add('gacha-dream', 139, {
  world: 'finale', camera: 'drift', actor: 'none', weather: 'sparks', grade: 'warm', card: 'orbit',
  path: [
    [0.000, 0.20, 2.02, 3.55, 1.05, 1.95, 1.15, 0, 33],
    [0.350, 0.85, 2.05, 3.20, 1.05, 1.95, 1.15, 0, 32],
    [0.700, 1.55, 2.08, 3.25, 1.06, 1.95, 1.15, 0, 32],
    [1.000, 2.05, 2.10, 3.60, 1.08, 1.95, 1.15, 0, 33],
  ],
});

// S15 — shining-bright · 1880–2065 · "Oh-oh-oh, she's shining bright / Like a star on a winter night / …"
add('shining-bright', 185, {
  world: 'finale', camera: 'drift', actor: 'smile', weather: 'sparks', grade: 'warm', card: 'orbit',
  path: [
    [0.000, 0.65, 2.05, 3.45, 1.05, 1.95, 1.15, 0, 34],
    [0.260, 0.55, 2.05, 3.45, 1.05, 1.95, 1.15, 0, 34],
    [0.400, 0.45, 1.60, 4.60, 0.00, 6.70, -2.70, 0, 46],
    [0.550, 0.42, 1.60, 4.62, 0.00, 6.95, -2.80, 0, 46],
    [0.690, 0.65, 1.72, 4.15, 0.30, 1.60, 1.25, 0, 38],
    [0.940, 0.48, 1.60, 3.45, 0.00, 1.56, 1.42, 0, 34],
    [1.000, 0.44, 1.60, 3.38, 0.00, 1.56, 1.42, 0, 34],
  ],
});

// S16 — christmas-wish · 2065–2128 · "…before my eyes"
add('christmas-wish', 63, {
  world: 'finale', camera: 'drift', actor: 'peaceful', weather: 'snow', grade: 'warm', card: 'beside',
  path: [
    [0.000, 0.44, 1.60, 3.38, 0.00, 1.56, 1.42, 0, 34],
    [0.500, 0.62, 1.66, 3.85, 0.30, 1.62, 1.32, 0, 36],
    [1.000, 0.78, 1.72, 4.15, 0.42, 1.68, 1.25, 0, 37],
  ],
});

// S17 — magic-shine · 2128–2387 · "Oh-oh-oh, let the magic shine … she's the reason I smile tonight"
add('magic-shine', 259, {
  world: 'finale', camera: 'drift', actor: 'joy', weather: 'sparks', grade: 'warm', card: 'orbit',
  path: [
    [0.000, 0.78, 1.72, 4.15, 0.42, 1.68, 1.25, 0, 37],
    [0.209, 2.05, 2.35, 5.85, 0.35, 2.50, -0.90, 0, 42],
    [0.437, 1.25, 2.10, 4.90, 0.25, 2.40, -0.60, 0, 42],
    [0.600, 0.55, 1.70, 5.60, 0.00, 6.55, -2.60, 0, 47],
    [0.683, 0.50, 1.70, 5.55, 0.00, 6.40, -2.55, 0, 47],
    [0.835, 0.42, 1.64, 3.70, 0.05, 1.58, 1.40, 0, 35],
    [1.000, 0.48, 1.62, 3.55, 0.08, 1.58, 1.40, 0, 34],
  ],
});

// S18 — treasure-forever · 2387–2760 · "Snow falls softly … Merry Christmas" (end card overlay 111.0–115.0 s in post)
add('treasure-forever', 373, {
  world: 'finale', camera: 'drift', actor: 'peaceful', weather: 'snow', grade: 'warm', card: 'float',
  path: [
    [0.000, 0.48, 1.62, 3.55, 0.08, 1.58, 1.40, 0, 34],
    [0.200, 1.05, 2.00, 5.00, 0.25, 1.85, 0.70, 0, 38],
    [0.450, 1.95, 2.90, 7.30, 0.30, 2.45, -0.70, 0, 41],
    [0.660, 2.60, 3.80, 9.60, 0.20, 3.05, -1.58, 0, 42],
    [0.720, 2.65, 3.85, 10.00, 0.20, 3.15, -1.60, 0, 42],
    [1.000, 2.65, 3.85, 10.00, 0.20, 3.15, -1.60, 0, 42],
  ],
});

const timeline = {
  slug: 'christmas-magic',
  title: 'A Little Christmas Magic',
  size: [2560, 1440],
  fps: FPS,
  seed: 1225,
  bpm: 92.31,
  beatOffset: 0.07,
  score: 'off',
  music: 'media/track.mp3',
  hero: 'media/card.png',
  poster: 1146 / FPS,
  scenes,
};

const total = scenes.reduce((a, s) => a + Math.round(s.length * FPS), 0);
if (total !== 2760) throw Error(`Expected 2760 frames, got ${total}`);
fs.writeFileSync('timeline.json', JSON.stringify(timeline, null, 2) + '\n');
console.log(`timeline.json: ${scenes.length} scenes, ${total} frames, ${timeline.poster.toFixed(3)}s poster`);
