import * as T from 'three';
import { Blocks, group, smooth, shade, tau, pi, clamp } from './kit.js';
import { glowSprite, pool, addPine, snowMound } from './xmas.js';

// Open snowy rise with a magnificent decorated Christmas tree at (0, 0, -3.2),
// ~7 units tall, warm lights that pulse with the beat, a village silhouette far
// behind at z ~ -20 and a starry sky.
export function finale(scene, world, colors, rng, foreground, ctx = {}) {
  const [, , ink, cool, warm] = colors;
  const warmGrade = ctx.grade !== 'cool';
  const ground = new Blocks(), solid = new Blocks(), snow = new Blocks(), lights = new Blocks(), gold = new Blocks();
  const TX = 0, TZ = -3.2;

  function groundH(x, z) {
    const core = smooth((Math.hypot(x, z - .5) - 2.7) / 3.2);
    const back = smooth((-z - 7) / 7) * 1.9;
    const drift = core * (.13 + .1 * Math.sin(x * .6 + z * .45) + .07 * Math.sin(z * .95 - x * .35));
    return Math.max(0, drift) + back;
  }
  for (let i = -30; i <= 30; i++) for (let j = -34; j <= 10; j++) {
    const x = i * .7, z = j * .7, h = groundH(x, z);
    const c = h > 1.9 ? shade('#6a86c0', .9 + rng() * .2) : shade(rng() < .5 ? '#7d99d3' : '#89a5dd', .9 + rng() * .2);
    ground.add(x, h - .3, z, .705, .6, .705, c);
  }

  // --- the tree -----------------------------------------------------------
  const tree = group(scene, TX, 0, TZ);
  solid.add(TX, .55, TZ, .44, 1.1, .44, '#3b2620');
  const tiers = 11, topY = 6.45;
  for (let j = 0; j < tiers; j++) {
    const f = j / (tiers - 1);
    const y = .78 + f * (topY - .78);
    const r = 2.5 * (1 - f * .87) + .14;
    const th = .52 - f * .2;
    const c = shade(['#0d4a39', '#115a49', '#156650'][j % 3], .9 + rng() * .2);
    solid.add(TX, y, TZ, r * 1.62, th, r * 1.62, c);
    solid.add(TX, y, TZ, r * 2.02, th * .86, r * .82, c);
    solid.add(TX, y, TZ, r * .82, th * .86, r * 2.02, c);
    // snow resting on the outer branch tips
    if (j % 2 === 0 || j > 7) snow.add(TX, y + th * .42 + .03, TZ, r * 2.02, .055, r * .62, shade('#c6d7f4', .86 + rng() * .16));
    if (j % 2 === 1 || j > 7) snow.add(TX, y + th * .42 + .03, TZ, r * .62, .055, r * 2.02, shade('#c6d7f4', .86 + rng() * .16));
    // lights around the tier rim
    const n = j < 3 ? 10 : j < 7 ? 8 : 5;
    for (let k = 0; k < n; k++) {
      const a = k * tau / n + j * .37, rr = r * (.84 + rng() * .12);
      const lx = TX + Math.cos(a) * rr, lz = TZ + Math.sin(a) * rr, ly = y + (rng() - .5) * th * .5;
      const col = rng() < .58 ? ['#fff0c0', '#ffd257', '#ffcf6a'][k % 3] : (rng() < .6 ? '#ff5a48' : '#7fe4ff');
      lights.add(lx, ly + th * .2, lz, .15 + rng() * .06, .16, .15 + rng() * .06, col);
    }
    // gold baubles
    if (j < 8) for (let k = 0; k < 3; k++) {
      const a = k * tau / 3 + j * 1.13 + .5, rr = r * .9;
      lights.add(TX + Math.cos(a) * rr, y - th * .45, TZ + Math.sin(a) * rr, .24, .26, .24, ['#ffc94a', '#ffe07a', '#ffb733'][k % 3]);
    }
  }
  // spiral garland of tiny golden lights
  for (let k = 0; k < 120; k++) {
    const f = k / 120, a = k * .43, y = .95 + f * (topY - 1.15), r = 2.42 * (1 - f * .87) + .2;
    lights.add(TX + Math.cos(a) * r, y, TZ + Math.sin(a) * r, .075, .075, .075, k % 4 ? '#ffe29a' : '#fff6d2');
  }
  // star on top
  const sy = topY + .55;
  lights.add(TX, sy, TZ, .3, .3, .16, '#fff0a8', pi / 4);
  lights.add(TX, sy + .08, TZ, .15, .72, .13, '#fff3b4');
  lights.add(TX, sy + .08, TZ, .72, .15, .13, '#fff3b4');
  lights.add(TX, sy + .08, TZ, .13, .46, .11, '#ffe58a', .8);
  lights.add(TX, sy + .08, TZ, .13, .46, .11, '#ffe58a', -.8);
  const starGlow = glowSprite(scene, TX, sy + .05, TZ + .1, 2.4, '#ffe9a0', .9);
  const starGlow2 = glowSprite(scene, TX, sy + .05, TZ, 6.2, '#ffb64e', .36);
  const treeGlow = glowSprite(scene, TX, 2.6, TZ + 2.2, 7.5, '#ffb050', .22);
  const treeLight = new T.PointLight('#ffbe5c', warmGrade ? 5.2 : 2.4, 15, 1.3); treeLight.position.set(TX, 2.7, TZ + 2.2); scene.add(treeLight);
  // presents at the foot of the tree
  const giftCols = [['#c8393a', '#ffe9b0'], ['#2f6f8f', '#ffd570'], ['#e6a22c', '#fff2d2'], ['#7a3f8f', '#ffe08a'], ['#2f7a5c', '#ffd570']];
  for (let i = 0; i < 5; i++) {
    const a = 2.2 + i * .62 + (i === 0 ? -1.2 : 0), r = 1.75 + (i % 2) * .38, s = .38 + (i % 3) * .08;
    const gx = TX + Math.cos(a) * r, gz = TZ + Math.sin(a) * r + .5, gy = groundH(gx, gz);
    solid.add(gx, gy + s / 2, gz, s, s * .9, s, giftCols[i][0], 0, a * .6);
    gold.add(gx, gy + s / 2, gz, s * 1.03, s * .92, s * .16, giftCols[i][1], 0, a * .6);
    gold.add(gx, gy + s / 2, gz, s * .16, s * .92, s * 1.03, giftCols[i][1], 0, a * .6);
  }
  pool(scene, TX, .05, TZ + .3, 7.5, 6.5, '#ffb050', .24);

  // --- far village silhouette + hills -------------------------------------
  for (let i = 0; i < 22; i++) {
    const x = -21 + i * 2 + (rng() - .5) * .8, z = -19 - rng() * 3.5;
    const band = Math.abs(x) < 3.2 ? 15 + rng() * 2 : -20 - rng() * 1.5;
    const gy = groundH(x, Math.max(z, -23)) - .1;
    const w = 1.5 + rng() * 1.2, h = 1.1 + rng() * .9, d = 1.4 + rng() * .8;
    solid.add(x, gy + h / 2 + .2, z, w, h, d, shade(i % 2 ? '#1c2547' : '#222c52', .9 + rng() * .2));
    for (let k = 0; k < 3; k++) solid.add(x, gy + h + .2 + (k + .5) * h * .26, z, w * (1 - k * .3), h * .3, d * .9, shade(i % 2 ? '#1c2547' : '#222c52', 1 + k * .04));
    snow.add(x, gy + h * .2 + .25 + h * 1.02, z, w * 1.02, .1, d * .95, '#9db8e6');
    const wn = 2 + Math.floor(rng() * 3);
    for (let k = 0; k < wn; k++) lights.add(x + (rng() - .5) * w * .66, gy + .2 + h * (.42 + rng() * .3), z + d / 2 + .02, .16, .19, .07, rng() < .6 ? '#ffcf7a' : '#ffe1a2');
  }
  for (let i = 0; i < 9; i++) {
    const x = -16 + i * 4 + (rng() - .5) * 1.6, z = -16.5 - rng() * 2.5;
    addPine(solid, snow, x, z, 3.2 + rng() * 1.6, rng, { green: '#123f3b', green2: '#164b44' });
  }
  // framing pines at the sides of the rise
  for (let i = 0; i < 7; i++) {
    const side = i % 2 ? 1 : -1, x = side * (5.2 + rng() * 5.5), z = 3.5 - rng() * 11;
    addPine(solid, snow, x, z, 4.2 + rng() * 3, rng, { snowBase: true });
  }
  for (let i = 0; i < 12; i++) {
    const side = i % 2 ? 1 : -1;
    snowMound(snow, side * (2.6 + rng() * 3.2), 2.6 - rng() * 5, .8 + rng() * .6, .8 + rng() * .5, .16 + rng() * .16, '#b9d1f6', rng);
  }
  // snow glints
  for (let i = 0; i < 60; i++) { const x = (rng() - .5) * 12, z = 4 - rng() * 8; lights.add(x, groundH(x, z) + .04, z, .05, .02, .05, i % 3 ? '#e9f2ff' : '#fff0c0'); }

  ground.build(scene); solid.build(scene); snow.build(scene);
  const lightsMesh = lights.build(scene, false), goldMesh = gold.build(scene);
  goldMesh.material.emissive = new T.Color('#3a2606');

  return (t, p, beat) => {
    const pulse = .8 + .3 * beat + .05 * Math.sin(t * 2.6);
    lightsMesh.material.color.setScalar(clamp(.78 + .34 * beat + .05 * Math.sin(t * 2.4), .6, 1.25));
    starGlow.material.opacity = clamp(.62 + .38 * beat + .08 * Math.sin(t * 1.9), 0, 1); starGlow.scale.setScalar(2.3 + .5 * pulse);
    starGlow2.material.opacity = .28 + .16 * pulse; starGlow2.scale.setScalar(6 + 1.2 * pulse);
    treeGlow.material.opacity = .18 + .1 * pulse; treeLight.intensity = (warmGrade ? 4.4 : 2.0) + 1.6 * beat;
    starGlow.position.set(TX, sy + .05 + .03 * Math.sin(t * 1.7), TZ + .12);
    lightsMesh.rotation.y = 0;
  };
}
