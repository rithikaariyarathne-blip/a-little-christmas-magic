import * as T from 'three';
import { Blocks, group, smooth, shade, tau, pi } from './kit.js';
import { glowSprite, pool, addDecorTree, addPine, snowfall, snowMound } from './xmas.js';

// Snowy Christmas village at night: wooden houses with snow roofs and glowing
// windows either side of a snow path that runs along Z at x = 0.
export function village(scene, world, colors, rng, foreground, ctx = {}) {
  const [, , ink, cool, warm] = colors;
  const warmGrade = !!ctx.warm;
  const ground = new Blocks(), solid = new Blocks(), snow = new Blocks(), lit = new Blocks(), smokeList = [];

  const pathHalf = 1.15;
  function groundH(x, z) {
    const ax = Math.abs(x);
    if (ax < pathHalf) return 0;
    const bank = .17 * smooth((ax - pathHalf) / .45) * (1 - smooth((ax - pathHalf - .55) / .6));
    const drift = .12 + .12 * Math.sin(x * .55 + z * .4) + .09 * Math.sin(z * .85 - x * .3) + .06 * Math.sin(x * 1.3 + z * 1.1);
    return .04 + bank + smooth((ax - 1.7) / 1.3) * Math.max(0, drift);
  }
  for (let i = -25; i <= 25; i++) for (let j = -31; j <= 10; j++) {
    const x = i * .58, z = j * .58, ax = Math.abs(x);
    const h = groundH(x, z);
    const onPath = ax < pathHalf;
    const c = onPath
      ? ((i + j) % 2 ? '#a9c2ec' : '#98b4e4')
      : shade(rng() < .5 ? '#7f9bd4' : '#88a4dc', .88 + rng() * .2);
    ground.add(x, h - .3, z, .585, .6, .585, c);
  }
  // soft wheel rut lines down the lane
  for (let j = -10; j <= 6; j++) for (const sx of [-.52, .52]) ground.add(sx, .012, j * .58, .06, .02, .5, '#bcd2f2');

  // --- houses -------------------------------------------------------------
  function windowFront(x, y, z, o = {}) {
    const ww = o.w ?? .46, wh = o.h ?? .52;
    lit.add(x, y, z + .02, ww, wh, .07, o.c ?? '#ffd489');
    lit.add(x, y, z + .035, ww * .9, wh * .9, .04, o.c2 ?? '#ffe6ad');
    solid.add(x, y, z + .065, ww + .06, .05, .05, o.trim ?? '#2b1b17');
    solid.add(x, y, z + .065, .05, wh + .04, .05, o.trim ?? '#2b1b17');
    solid.add(x - ww * .72, y, z + .04, .1, wh + .08, .07, o.shutter ?? '#3a2a2a');
    solid.add(x + ww * .72, y, z + .04, .1, wh + .08, .07, o.shutter ?? '#3a2a2a');
    snow.add(x, y - wh * .5 - .05, z + .09, ww + .2, .06, .13, '#dcebff');
    glowSprite(scene, x, y, z + .16, 1.3, '#ffb85a', .4);
  }
  function windowSide(x, y, z, side, o = {}) {
    const ww = o.h ?? .5, wh = o.h ?? .52;
    lit.add(x + side * .02, y, z, .07, wh, ww, o.c ?? '#ffd489');
    lit.add(x + side * .035, y, z, .04, wh * .9, ww * .9, o.c2 ?? '#ffe6ad');
    solid.add(x + side * .065, y, z, .05, wh + .04, .05, o.trim ?? '#2b1b17');
    solid.add(x + side * .065, y, z, .05, .05, ww + .04, o.trim ?? '#2b1b17');
    snow.add(x + side * .09, y - wh * .5 - .05, z, .13, .06, ww + .2, '#dcebff');
    glowSprite(scene, x + side * .18, y, z, 1.25, '#ffb85a', .38);
  }

  const houses = [
    { x: -4.9, z: .9, w: 2.7, d: 2.5, h: 1.9, side: 1, body: '#6a4433', roof: '#3d2731', roofH: 1.35 },
    { x: 5.1, z: .2, w: 2.5, d: 2.3, h: 2.1, side: -1, body: '#7a3a33', roof: '#38222b', roofH: 1.3 },
    { x: -6.3, z: -3.6, w: 2.9, d: 2.6, h: 2.2, side: 1, body: '#5d4a3a', roof: '#33222c', roofH: 1.4 },
    { x: 6.1, z: -3.9, w: 2.6, d: 2.5, h: 1.95, side: -1, body: '#6e4c38', roof: '#3a2732', roofH: 1.3 },
    { x: -4.7, z: -7.6, w: 2.4, d: 2.4, h: 1.85, side: 1, body: '#764234', roof: '#33222c', roofH: 1.25 },
    { x: 4.9, z: -7.9, w: 2.8, d: 2.4, h: 2.1, side: -1, body: '#5e4132', roof: '#3a2530', roofH: 1.35 },
    { x: -7.6, z: -11.0, w: 2.7, d: 2.5, h: 2.0, side: 1, body: '#66402f', roof: '#33222c', roofH: 1.3 },
    { x: 7.4, z: -11.6, w: 2.6, d: 2.4, h: 2.0, side: -1, body: '#73412f', roof: '#3a2530', roofH: 1.3 }
  ];
  for (const [hi, ho] of houses.entries()) {
    const { x, z, w, d, h, side, body, roof, roofH } = ho, trim = '#2b1b17';
    const gy = .1;
    // foundation + walls
    solid.add(x, gy + .1, z, w + .16, .24, d + .16, '#4b4d66');
    solid.add(x, gy + h / 2, z, w, h, d, body);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) solid.add(x + sx * (w / 2 - .05), gy + h / 2, z + sz * (d / 2 - .05), .13, h, .13, trim);
    for (const sy of [.16, .52]) solid.add(x, gy + h * sy, z, w + .03, .1, d + .03, trim);
    // gable roof, ridge along Z, shrinking in X
    const steps = 5, over = .46;
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1);
      const rw = (w + over * 2) * (1 - f * .92), ry = gy + h + (i + .5) * roofH / steps;
      solid.add(x, ry, z, rw, roofH / steps + .08, d + over * 2, roof);
      snow.add(x, ry + roofH / steps / 2 + .05, z, rw * 1.05, .14, d + over * 2 + .06, shade('#d9e8ff', .8 + rng() * .22));
    }
    snow.add(x, gy + h + roofH + .1, z, .2, .16, d + over * 2 + .1, '#e6f0ff');
    // icicles under the front eave
    for (let i = 0; i < 7; i++) snow.add(x + (rng() - .5) * (w + .5), gy + h - .1, z + d / 2 + over - .04, .05, .14 + rng() * .17, .05, '#cfe4ff');
    // chimney
    const cx = x + (rng() < .5 ? -1 : 1) * w * .27, cz = z - d * .18;
    solid.add(cx, gy + h + roofH * .72, cz, .3, roofH * .8 + .3, .3, '#5a3a3c');
    snow.add(cx, gy + h + roofH * .72 + roofH * .4 + .17, cz, .36, .1, .36, '#e2eeff');
    // windows on the camera-facing (+Z) wall
    const wy = gy + h * .58;
    if (w > 2.55) { windowFront(x - w * .27, wy, z + d / 2, { trim }); windowFront(x + w * .27, wy, z + d / 2, { trim }); }
    else windowFront(x + (rng() - .5) * .5 + side * .15, wy, z + d / 2, { trim });
    // small attic light in the gable
    if (hi % 2 === 0) { lit.add(x, gy + h + roofH * .3, z + d / 2 + over - .02, .18, .2, .07, '#ffc96a'); glowSprite(scene, x, gy + h + roofH * .3, z + d / 2 + .2, .8, '#ffb85a', .32); }
    // windows + door on the path-facing side
    const sx = x + side * (w / 2);
    windowSide(sx, wy, z - d * .26, side, { trim });
    windowSide(sx, wy, z + d * .26, side, { trim });
    const dz = z + (hi % 2 ? .02 : -.02);
    solid.add(sx + side * .02, gy + .58, dz, .08, 1.0, .5, '#2a1712');
    solid.add(sx + side * .06, gy + .66, dz, .05, .34, .34, '#ffc873');
    lit.add(sx + side * .045, gy + .66, dz, .05, .3, .3, '#ffd489');
    glowSprite(scene, sx + side * .16, gy + .66, dz, .9, '#ffb85a', .32);
    // door lantern
    lit.add(sx + side * .14, gy + 1.08, dz + .42, .1, .14, .1, '#ffe6a0');
    glowSprite(scene, sx + side * .2, gy + 1.08, dz + .44, .7, '#ffc266', .55);
    // snow skirt around the base
    snow.add(x, gy - .02, z + d / 2 + .12, w + .5, .16, .34, '#c7dbfa');
    snow.add(x + side * (w / 2 + .12), gy - .02, z, .34, .16, d + .4, '#c7dbfa');
    // drifting chimney smoke
    if (hi < 3) {
      const smoke = group(scene, cx, gy + h + roofH * .95 + .25, cz);
      const puffs = [];
      for (let i = 0; i < 4; i++) puffs.push(glowSprite(smoke, 0, 0, 0, 1, '#b9c9e6', 0));
      smoke.userData.puffs = puffs; smokeList.push(smoke);
    }
  }

  // --- street lamps + string lights ---------------------------------------
  const lampsAt = [[-1.62, 2.4], [1.62, 2.4], [-1.62, -1.3], [1.62, -1.3], [-1.62, -4.9], [1.62, -4.9], [-1.62, -8.2], [1.62, -8.2]];
  for (const [lx, lz] of lampsAt) {
    solid.add(lx, .95, lz, .1, 1.9, .1, '#1d243c');
    solid.add(lx, .12, lz, .26, .22, .26, '#1d243c');
    solid.add(lx - Math.sign(lx) * .14, 1.86, lz, .36, .08, .08, '#1d243c');
    lit.add(lx - Math.sign(lx) * .28, 1.76, lz, .2, .24, .2, '#ffe3a0');
    solid.add(lx - Math.sign(lx) * .28, 1.9, lz, .28, .06, .28, '#1d243c');
    glowSprite(scene, lx - Math.sign(lx) * .28, 1.76, lz, 2.0, '#ffbe5e', .52);
    pool(scene, lx - Math.sign(lx) * .35, .03, lz, 2.9, 2.9, '#ffb054', .3);
  }
  const bulbCols = ['#e8b84a', '#d9564a', '#6fc4e8', '#fff0c0', '#e08a3e'];
  for (const sz of [2.4, -1.3, -4.9]) {
    const n = 17;
    for (let i = 0; i <= n; i++) {
      const f = i / n, x = -1.62 + 3.24 * f;
      lit.add(x, 3.18 - .32 * Math.sin(pi * f), sz, .062, .075, .062, bulbCols[i % bulbCols.length]);
    }
  }

  // --- decorated trees, drifts, pines -------------------------------------
  addDecorTree(solid, lit, -2.65, -1.9, 2.7, rng, { snowC: '#e2eeff' });
  glowSprite(scene, -2.65, 2.72, -1.9, 1.3, '#ffe08a', .5);
  addDecorTree(solid, lit, 2.85, -4.9, 2.45, rng, { snowC: '#e2eeff' });
  glowSprite(scene, 2.85, 2.45, -4.9, 1.2, '#ffe08a', .45);
  addDecorTree(solid, lit, -3.2, 2.4, 1.75, rng, { snowC: '#e2eeff' });
  for (let i = 0; i < 14; i++) { const z = 4 - i * 1.05; snowMound(snow, (i % 2 ? -1 : 1) * (1.95 + rng() * .35), z + rng() * .4, .5 + rng() * .4, .5 + rng() * .4, .16 + rng() * .14, '#c3d8fa', rng); }
  for (let i = 0; i < 10; i++) {
    const x = (i % 2 ? -1 : 1) * (3.3 + rng() * 1.1), z = 3.2 - rng() * 3.4;
    addPine(solid, snow, x, z, 1.7 + rng() * 1.1, rng, { snowBase: true });
  }
  for (let i = 0; i < 12; i++) {
    const x = (rng() < .5 ? -1 : 1) * (2.7 + rng() * 4.5), z = -13.5 - rng() * 4;
    addPine(solid, snow, x, z, 2.4 + rng() * 2.2, rng, {});
  }
  // a few tiny far windows to extend the village
  for (let i = 0; i < 26; i++) {
    const x = (rng() - .5) * 22, z = -15.5 - rng() * 6, y = .5 + rng() * 1.5;
    if (Math.abs(x) < 2 && y < 1.2) continue;
    lit.add(x, y, z, .16, .2, .08, rng() < .7 ? '#ffcf7a' : '#ffe0a0');
  }

  // --- distant mountains ---------------------------------------------------
  for (let layer = 0; layer < 3; layer++) for (let i = -30; i <= 30; i++) {
    const x = i * 1.25 + layer * .4, dist = 27 + layer * 5.5;
    const h = 2.2 + Math.abs(x) * .13 + Math.sin(i * .33 + layer * 2.1) * 1.6 + rng() * 1.1 + layer * 1.4;
    solid.add(x, h / 2 - .6, -dist, 1.28, h, 2.2, shade(['#22335f', '#2a3e6f', '#33497f'][layer], .95 + rng() * .12));
    if (i % 2 === 0) snow.add(x, h - .62, -dist + .9, 1.22, .22 + rng() * .3, .42, ['#9fbbea', '#b6cbf2', '#c8d9f6'][layer]);
  }

  const fall = snowfall(scene, rng, { count: 560, box: [12, 9.5, 18], cz: -4, speed: .78, size: .03, color: '#e2eeff' });
  ground.build(scene); solid.build(scene); snow.build(scene); lit.build(scene, false);

  return (t, p, beat) => {
    fall(t);
    for (const g of smokeList) {
      const puffs = g.userData.puffs;
      for (let i = 0; i < puffs.length; i++) {
        const ph = ((t * .22 + i / puffs.length) % 1);
        puffs[i].position.set(ph * .7 + .06 * Math.sin(t * 1.3 + i), ph * 1.6, .1 * Math.cos(t + i));
        puffs[i].scale.setScalar(.35 + ph * .95);
        puffs[i].material.opacity = .26 * (1 - ph) * Math.min(1, ph * 6);
      }
    }
  };
}
