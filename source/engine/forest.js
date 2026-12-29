import * as T from 'three';
import { Blocks, group, smooth, shade, tau, pi } from './kit.js';
import { glowSprite, pool, addPine, snowfall, moteField, sparkleField, shaft, snowMound } from './xmas.js';

// Snow-laden pine forest either side of a snow path, blue moonlight shafts,
// low ground fog, drifting golden motes and a warm golden shimmer deep between
// the trees at (-0.4, 1.5, -5.5).
export function forest(scene, world, colors, rng, foreground, ctx = {}) {
  const [, , ink, cool, warm] = colors;
  const ground = new Blocks(), solid = new Blocks(), snow = new Blocks(), lit = new Blocks();
  const SHIMMER = [-0.4, 1.5, -5.5];

  const half = 1.35;
  function groundH(x, z) {
    const ax = Math.abs(x);
    if (ax < half) return .0;
    return .05 + .3 * smooth((ax - half) / 2.6) * (.5 + .3 * Math.sin(x * .7 + z * .5) + .2 * Math.sin(z * 1.1 - x * .4));
  }
  for (let i = -22; i <= 22; i++) for (let j = -27; j <= 11; j++) {
    const x = i * .55, z = j * .55, ax = Math.abs(x), h = groundH(x, z);
    const c = ax < half ? ((i + j) % 2 ? '#9fbbe8' : '#8eabe0') : shade(rng() < .5 ? '#5c76b2' : '#6680bd', .86 + rng() * .24);
    ground.add(x, h - .3, z, .555, .6, .555, c);
  }

  // pines either side of the path
  for (const side of [-1, 1]) {
    for (let i = 0; i < 30; i++) {
      const z = 5.2 - i * .64 - rng() * .3, x = side * (2.35 + Math.pow(rng(), 1.25) * 7.4);
      addPine(solid, snow, x, z, 3.3 + rng() * 3.3, rng, { snowBase: rng() < .4 });
    }
    for (let i = 0; i < 9; i++) {
      const z = 4.4 - i * 1.9 - rng() * .8;
      addPine(solid, snow, side * (2.05 + rng() * .55), z, 1.0 + rng() * .9, rng, { snowBase: true });
    }
  }
  for (let i = 0; i < 12; i++) addPine(solid, snow, (rng() - .5) * 16, -15 - rng() * 4, 4 + rng() * 3, rng, {});

  // snow drifts along the path edge + snowy rocks
  for (let i = 0; i < 18; i++) {
    const z = 4.6 - i * .62;
    snowMound(snow, (i % 2 ? -1 : 1) * (1.74 + rng() * .3), z, .5 + rng() * .35, .5 + rng() * .35, .14 + rng() * .12, '#b4cdf4', rng);
  }
  for (let i = 0; i < 5; i++) {
    const side = i % 2 ? -1 : 1, x = side * (1.9 + rng() * .7), z = 2.6 - i * 1.7 - rng() * .6;
    solid.add(x, .14, z, .42, .26, .34, '#3e4a6c'); solid.add(x, .3, z, .36, .1, .3, '#d7e7ff');
  }

  // moon shafts, slanted from upper-left
  const shafts = [];
  for (const [sx, sz, w, h, o] of [[-2.2, 1.0, 1.3, 9.5, .065], [-1.6, -2.4, 1.6, 10.5, .075], [-2.4, -5.4, 1.2, 9.2, .05], [0.6, -1.0, .9, 8.0, .05], [-3.1, -7.6, 1.5, 9.8, .055]]) {
    shafts.push(shaft(scene, sx + 1.6, 3.4, sz, w, h, .52, '#8db8ff', o));
  }

  // low fog sheets
  const fogs = [];
  for (let i = 0; i < 6; i++) {
    const f = pool(scene, (rng() - .5) * 3, .34 + rng() * .35, 2.5 - i * 2.2, 8 + rng() * 3, 4.2 + rng() * 1.6, i < 2 ? '#6f93d8' : '#4f6fb8', .16 + rng() * .07);
    f.userData.base = f.position.x; fogs.push(f);
  }

  // --- the golden shimmer deep between the trees -------------------------
  const sh = group(scene, SHIMMER[0], SHIMMER[1], SHIMMER[2]);
  const core = new Blocks();
  core.add(0, 0, 0, .22, .22, .22, '#fff3c4', pi / 4, pi / 4);
  core.add(0, 0, 0, .15, .62, .15, '#ffe39a'); core.add(0, 0, 0, .62, .15, .15, '#ffe39a');
  const coreMesh = core.build(sh, false);
  const halo = glowSprite(sh, 0, 0, .1, 2.1, '#fff0c0', .95);
  const halo2 = glowSprite(sh, 0, 0, .05, 5.4, '#ffb84a', .48);
  const halo3 = glowSprite(sh, 0, -.1, 0, 10.5, '#ff9a36', .2);
  const column = shaft(sh, 0, .6, 0, .8, 3.4, 0, '#ffc86a', .12);
  const column2 = shaft(sh, 0, .3, 0, 1.9, 3.0, 0, '#ffb04a', .06);
  const light = new T.PointLight('#ffb24a', 4.5, 9, 1.6); light.position.set(0, .2, .6); sh.add(light);
  const orbit = sparkleField(scene, rng, { count: 26, center: [SHIMMER[0], SHIMMER[1], SHIMMER[2] + .2], radius: [1.0, .9, .8], size: .085, speed: .7, color: '#ffe08a' });
  const motes = moteField(scene, rng, { center: [-.2, 1.5, -2.6], radius: [2.2, 1.3, 3.2], count: 72, size: .048, color: '#ffd27a', speed: .32 });

  const fall = snowfall(scene, rng, { count: 440, box: [12, 9.5, 18], cz: -4, speed: .66, size: .028, color: '#dbe8ff' });
  ground.build(scene); solid.build(scene); snow.build(scene); lit.build(scene, false);
  glowSprite(scene, SHIMMER[0], SHIMMER[1] + .05, SHIMMER[2], 1.4, '#ffcf70', .5);

  return (t, p, beat) => {
    fall(t); motes(t); orbit(t);
    const pulse = .82 + .28 * beat + .06 * Math.sin(t * 2.3);
    halo.material.opacity = Math.min(1, .72 * pulse); halo2.material.opacity = .4 * pulse + .08; halo3.material.opacity = .16 * pulse + .05;
    halo.scale.setScalar(2.0 + .24 * pulse); halo2.scale.setScalar(5.2 + .8 * pulse);
    coreMesh.rotation.y = t * .6; coreMesh.rotation.z = t * .35; coreMesh.scale.setScalar(.92 + .1 * pulse);
    column.material.opacity = .09 + .05 * pulse; column2.material.opacity = .04 + .025 * pulse;
    light.intensity = 3.6 + 2.0 * beat;
    for (let i = 0; i < fogs.length; i++) { const f = fogs[i]; f.position.x = f.userData.base + .9 * Math.sin(t * .22 + i * 1.7); f.material.opacity = (.14 + i * .005) + .04 * Math.sin(t * .5 + i); }
    for (const s of shafts) s.material.opacity = (.038 + .02 * Math.sin(t * .6 + s.position.z)) * (1 + .3 * beat);
  };
}
