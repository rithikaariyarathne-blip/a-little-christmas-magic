import * as T from 'three';
import { Blocks, group, smooth, shade, tau, pi, clamp } from './kit.js';
import { glowSprite, pool, addPine, snowfall, moteField, sparkleField, shaft, snowMound } from './xmas.js';

// Round snowy clearing ringed by pines, stone/snow pedestal at the origin and
// the golden Gacha gift centred at (0, 1.2, 0). Gift states come from
// ctx.gift: closed | countdown | open | gone.
export function clearing(scene, world, colors, rng, foreground, ctx = {}) {
  const [, , ink, cool, warm] = colors;
  const warmGrade = !!ctx.warm, state = ctx.gift || 'closed';
  const ground = new Blocks(), solid = new Blocks(), snow = new Blocks(), lit = new Blocks(), runes = new Blocks();

  function groundH(x, z) {
    const r = Math.hypot(x, z);
    return .04 + smooth((r - 1.6) / 7) * (.2 + .1 * Math.sin(x * .6 + z * .45) + .07 * Math.sin(z * 1.1 - x * .35));
  }
  for (let i = -22; i <= 22; i++) for (let j = -22; j <= 22; j++) {
    const x = i * .55, z = j * .55, r = Math.hypot(x, z);
    if (r > 11.6) continue;
    const h = groundH(x, z), c = r < 2.3 ? (rng() < .5 ? '#a5c1ec' : '#98b5e6') : shade(rng() < .5 ? '#7d99d3' : '#88a4dc', .88 + rng() * .2);
    ground.add(x, h - .3, z, .555, .6, .555, c);
  }

  // --- pedestal -----------------------------------------------------------
  const stone = '#5f6c94', stone2 = '#7381ab', stone3 = '#8794be';
  solid.add(0, .11, 0, 1.9, .22, 1.9, stone);
  solid.add(0, .31, 0, 1.5, .2, 1.5, stone2);
  solid.add(0, .46, 0, 1.08, .18, 1.08, stone3);
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    solid.add(sx * .8, .2, sz * .8, .34, .09, .34, '#dbe9ff');
    solid.add(sx * .58, .37, sz * .58, .3, .08, .3, '#e4efff');
  }
  snow.add(0, .565, .36, .86, .04, .22, '#d5e5ff');
  // gold runes inlaid in the top slab + step rims (emissive, animated)
  runes.add(0, .552, .52, .56, .03, .035, '#ffd77a');
  runes.add(0, .552, -.52, .56, .03, .035, '#ffd77a');
  runes.add(.52, .552, 0, .035, .03, .56, '#ffd77a');
  runes.add(-.52, .552, 0, .035, .03, .56, '#ffd77a');
  runes.add(0, .414, .76, .5, .03, .03, '#ffcf70');
  runes.add(.76, .414, 0, .03, .03, .5, '#ffcf70');
  runes.add(-.76, .414, 0, .03, .03, .5, '#ffcf70');
  const runeMesh = runes.build(scene, false);
  const pedPool = pool(scene, 0, .575, 0, 2.6, 2.6, '#ffc86a', .22);

  // --- pines ringing the clearing (open towards +Z) ------------------------
  const count = 30;
  for (let i = 0; i < count; i++) {
    const a = i * tau / count + (rng() - .5) * .12;
    const front = Math.abs(Math.atan2(Math.sin(a - pi / 2), Math.cos(a - pi / 2)));
    const rad = (front < .62 ? 8.6 + rng() * 2.6 : 6.4 + rng() * 2.6);
    const x = Math.cos(a) * rad, z = Math.sin(a) * rad;
    addPine(solid, snow, x, z, 4.4 + rng() * 3.0, rng, { snowBase: true });
  }
  // framing pines near the lens, well outside the sight line
  addPine(solid, snow, -4.1, 4.6, 5.2, rng, { snowBase: true });
  addPine(solid, snow, 4.3, 4.2, 5.6, rng, { snowBase: true });
  for (let i = 0; i < 16; i++) {
    const a = i * tau / 16 + rng() * .3, r = 5.4 + rng() * 1.2;
    snowMound(snow, Math.cos(a) * r, Math.sin(a) * r, .9 + rng() * .6, .9 + rng() * .6, .2 + rng() * .18, '#b7cff5', rng);
  }
  for (let i = 0; i < 7; i++) {
    const a = i * tau / 7 + .4, r = 2.0 + (i % 3) * .3;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    solid.add(x, .1, z, .34, .2, .3, '#42506f'); snow.add(x, .24, z, .3, .09, .26, '#dbe9ff');
  }
  // snow glints
  for (let i = 0; i < 46; i++) { const a = rng() * tau, r = 1.6 + rng() * 6; lit.add(Math.cos(a) * r, groundH(Math.cos(a) * r, Math.sin(a) * r) + .035, Math.sin(a) * r, .05, .02, .05, '#e9f2ff'); }
  ground.build(scene); solid.build(scene); snow.build(scene); lit.build(scene, false);

  // --- the gift -----------------------------------------------------------
  const gift = group(scene, 0, 1.2, 0);
  const body = group(gift, 0, 0, 0), lid = group(gift, 0, .27, 0);
  const boxC = '#e8a72b', boxL = '#f6c24c', boxD = '#b87a1a', rib = '#fff2d2', rib2 = '#ffe2a0', bowC = '#ffe9b0';
  const panels = [];
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const pb = new Blocks(), c = group(body, dx * .4, -.17, dz * .4);
    const w = Math.abs(dz) ? .82 : .08, d = Math.abs(dx) ? .82 : .08;
    // wall
    pb.add(0, 0, 0, w, .72, d, boxC);
    // inset lit panel on outer face
    const ox = dx * .046, oz = dz * .046;
    pb.add(ox, 0, oz, Math.abs(dz) ? .64 : .03, .56, Math.abs(dx) ? .64 : .03, boxL);
    // ribbon band across this face
    pb.add(dx * .058, 0, dz * .058, Math.abs(dz) ? .15 : .025, .73, Math.abs(dx) ? .15 : .025, rib);
    // bottom/top trim
    pb.add(ox, -.3, oz, Math.abs(dz) ? .74 : .03, .07, Math.abs(dx) ? .74 : .03, boxD);
    pb.build(c); panels.push({ g: c, dir: [dx, 0, dz], pb });
  }
  const shellBase = new Blocks();
  shellBase.add(0, -.53, 0, .84, .07, .84, boxD);
  const baseMesh = shellBase.build(body);
  // lid
  const lidB = new Blocks();
  lidB.add(0, 0, 0, .95, .17, .95, '#f1b438');
  lidB.add(0, .085, 0, .97, .035, .97, boxL);
  lidB.add(0, .0, .48, .14, .18, .03, rib); lidB.add(0, .0, -.48, .14, .18, .03, rib);
  lidB.add(.48, .0, 0, .03, .18, .14, rib); lidB.add(-.48, .0, 0, .03, .18, .14, rib);
  lidB.add(0, .108, 0, .16, .03, .99, rib); lidB.add(0, .108, 0, .99, .03, .16, rib);
  // bow: two loops, two arcs, knot, tails
  for (const s of [-1, 1]) {
    lidB.add(s * .22, .25, 0, .3, .13, .16, bowC, s * .42);
    lidB.add(s * .13, .33, 0, .16, .2, .13, bowC, s * .85);
    lidB.add(s * .2, .13, .36, .1, .34, .06, rib2, s * .3);
    lidB.add(s * .11, .2, 0, .1, .16, .1, '#ffd27a', s * .3);
  }
  lidB.add(0, .22, 0, .17, .17, .17, '#ffe9a8');
  lidB.build(lid);
  const seam = new Blocks();
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) seam.add(dx * .46, .185, dz * .46, Math.abs(dz) ? .9 : .03, .035, Math.abs(dx) ? .9 : .03, '#fff3c0');
  seam.add(.465, 0, 0, .025, .74, .05, '#ffe9a0'); seam.add(-.465, 0, 0, .025, .74, .05, '#ffe9a0');
  seam.add(0, 0, .465, .05, .74, .025, '#ffe9a0'); seam.add(0, 0, -.465, .05, .74, .025, '#ffe9a0');
  const seamMesh = seam.build(gift, false); seamMesh.material.transparent = true; seamMesh.material.opacity = 0;

  const gGlow = glowSprite(gift, 0, 0, .05, 2.0, '#ffd98a', .34);
  const gGlow2 = glowSprite(gift, 0, 0, 0, 4.6, '#ffb04a', .18);
  const giftSpark = sparkleField(scene, rng, { count: 20, center: [0, 1.25, 0], radius: [.95, .85, .95], size: .06, speed: .5, color: '#ffe9a0' });
  const light = new T.PointLight('#ffc266', 1.3, 11, 1.5); light.position.set(0, 1.5, .5); scene.add(light);

  // orbiting particles for the countdown
  const rings = [];
  for (let r = 0; r < 3; r++) {
    const n = 20, data = Array.from({ length: n }, (_, i) => [i / n, .75 + .12 * Math.sin(i * 2.1) + r * .12, .3 + rng() * .25]);
    const mesh = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial({ color: r === 1 ? '#fff0bc' : '#ffd166', transparent: true, opacity: .95, blending: T.AdditiveBlending, depthWrite: false, fog: false }), n);
    mesh.frustumCulled = false; scene.add(mesh);
    rings.push({ mesh, data, tilt: [.32, -.5, 1.15][r], yaw: r * 1.1 });
  }
  // burst particles + flash for the open beat
  const burstData = Array.from({ length: 150 }, () => {
    const a = rng() * tau, e = rng() * 1.25 - .1, sp = 1.2 + rng() * 3.4;
    return [Math.cos(a) * Math.cos(e) * sp, Math.sin(e) * sp * 1.15 + .8, Math.sin(a) * Math.cos(e) * sp, .028 + rng() * .045, rng()];
  });
  const burst = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: 1, blending: T.AdditiveBlending, depthWrite: false, fog: false }), burstData.length);
  burst.frustumCulled = false; scene.add(burst);
  const flash = glowSprite(scene, 0, 1.35, .1, 5, '#fff2c0', 0);
  const flash2 = glowSprite(scene, 0, 1.2, .1, 9, '#ffb84a', 0);
  const ringFx = pool(scene, 0, .6, 0, 3, 3, '#ffd98a', 0);
  const colA = shaft(scene, 0, 3.0, 0, 1.0, 5.2, 0, '#ffe9a8', 0);
  const colB = shaft(scene, 0, 2.6, 0, 2.2, 4.6, 0, '#ffc46a', 0);
  const colC = shaft(scene, 0, 3.2, 0, .38, 6.0, 0, '#fff6d6', 0);
  const rays = group(scene, 0, 1.3, 0); const rayMeshes = [];
  for (let i = 0; i < 9; i++) {
    const r = shaft(rays, 0, 0, 0, .16, 3.4, 0, '#ffe6a6', 0);
    r.position.set(0, 1.3, 0); r.geometry.translate(0, 1.7, 0);
    const holder = new T.Group(); holder.rotation.z = i * tau / 9; holder.add(r); rays.add(holder); rayMeshes.push(r);
  }
  const openMotes = moteField(scene, rng, { center: [0, 1.7, 0], radius: [1.4, 1.5, 1.4], count: 46, size: .05, color: '#ffe08a', speed: .45 });

  const T_ORBIT = .635, T_SHUDDER = 1.335, T_OPEN = 1.895;
  const obj = new T.Object3D();
  const open = state === 'countdown' || state === 'open';

  return (t, p, beat) => {
    giftSpark(t); openMotes(t);
    let glow = .34 + .05 * beat, lgt = 1.2, runeK = .55, orbAmt = 0, shud = 0, burstAmt = 0;
    if (state === 'closed') {
      glow = .32 + .08 * beat + .03 * Math.sin(t * 1.7); lgt = 1.25 + .35 * beat;
      body.position.y = 0; lid.position.set(0, .27, 0); lid.rotation.set(0, 0, 0);
    } else if (state === 'countdown') {
      const charge = smooth(t / T_ORBIT), orbit = smooth((t - T_ORBIT) / .3), sh = smooth((t - T_SHUDDER) / .12), s = clamp((t - T_SHUDDER) / (T_OPEN - T_SHUDDER));
      if (t < T_OPEN) {
        glow = .4 + .22 * charge + .2 * orbit + .2 * sh + .06 * beat; lgt = 1.4 + 1.6 * charge + 1.4 * orbit + 2.2 * sh;
        runeK = .55 + .45 * sh;
        orbAmt = orbit; shud = sh * (1 - smooth((t - T_OPEN) / .05));
        const wob = .018 * sh * Math.sin(t * 52);
        body.position.set(wob, 0, .014 * sh * Math.sin(t * 47 + 1));
        body.rotation.set(.03 * sh * Math.sin(t * 41), 0, .05 * sh * Math.sin(t * 55));
        const swell = 1 + .025 * charge + .06 * s;
        body.scale.setScalar(swell);
        lid.position.set(wob * 1.3, .27 + .012 * sh * Math.sin(t * 33) + .03 * s, 0);
        lid.rotation.set(.035 * sh * Math.sin(t * 39), .05 * s * Math.sin(t * 21), .06 * sh * Math.sin(t * 61));
        seamMesh.material.opacity = s * .9;
      } else {
        burstAmt = 1; orbAmt = 0; shud = 0; runeK = 1;
      }
    } else if (state === 'open') {
      const f = 1 - smooth(p / .8); glow = .1 + .55 * f + .06 * beat; lgt = .5 + 4.2 * f; runeK = .7 + .3 * f; burstAmt = 0;
    } else {
      glow = .1 + .05 * beat; lgt = .45 + .15 * beat; runeK = .35;
    }

    // --- gift visibility per state -----------------------------------------
    const shellOn = state === 'closed' || state === 'countdown' || state === 'open' ? (state === 'countdown' ? t < T_OPEN : (state === 'closed' ? true : false)) : false;
    if (shellOn) {
      for (const pl of panels) { pl.g.position.set(pl.dir[0] * .4, -.17, pl.dir[2] * .4); pl.g.rotation.set(0, 0, 0); pl.g.scale.setScalar(1); pl.g.visible = true; }
      baseMesh.visible = true; lid.visible = true; seamMesh.visible = true;
      lid.scale.setScalar(1);
    } else if (state === 'countdown' && t >= T_OPEN) {
      // burst: panels fly apart, lid rockets up, everything shrinks away
      const e = t - T_OPEN, k = smooth(e / .42), fade = 1 - smooth(e / .46);
      for (const pl of panels) {
        pl.g.visible = fade > 0.01;
        pl.g.position.set(pl.dir[0] * (.4 + 1.7 * k), -.17 + .5 * k - .9 * k * k, pl.dir[2] * (.4 + 1.7 * k));
        pl.g.rotation.set(pl.dir[2] * k * 4.5, 0, -pl.dir[0] * k * 4.5);
        pl.g.scale.setScalar(Math.max(.001, fade));
      }
      baseMesh.visible = fade > .01; baseMesh.scale.setScalar(Math.max(.001, fade));
      lid.visible = e < .62;
      lid.position.set(.1 * k, .27 + 3.3 * smooth(e / .55), 0);
      lid.rotation.set(.4 * k, 1.4 * k, 2.8 * k);
      lid.scale.setScalar(Math.max(.001, 1 - smooth(e / .6)));
      seamMesh.visible = false;
    } else {
      for (const pl of panels) pl.g.visible = false;
      baseMesh.visible = false; lid.visible = false; seamMesh.visible = false;
    }

    // --- glow + light -------------------------------------------------------
    gGlow.material.opacity = Math.min(1, glow * 1.05); gGlow2.material.opacity = .15 + .5 * Math.max(0, glow - .3);
    gGlow.scale.setScalar(1.9 + 1.0 * glow); gGlow2.scale.setScalar(4.2 + 2.4 * glow);
    light.intensity = lgt;
    runeMesh.material.color.setRGB(.62 * runeK, .55 * runeK, .46 * runeK);
    pedPool.material.opacity = .1 + .3 * runeK + .04 * beat;

    // --- countdown orbit ring particles ----------------------------------------
    const spin = Math.max(0, t - T_ORBIT) * (3.2 + 4.5 * clamp((t - T_SHUDDER) / .56));
    for (let r = 0; r < rings.length; r++) {
      const { mesh, data, tilt, yaw } = rings[r];
      const show = state === 'countdown' && t < T_OPEN && orbAmt > 0;
      mesh.visible = show;
      if (!show) continue;
      const tighten = 1 - .22 * clamp((t - T_SHUDDER) / .56);
      for (let i = 0; i < data.length; i++) {
        const [u, rad, sp] = data[i], a = u * tau + spin * (1.2 + sp) * (r % 2 ? -1 : 1);
        const rr = rad * tighten, x = Math.cos(a) * rr, z = Math.sin(a) * rr;
        const y = z * Math.sin(tilt), zz = z * Math.cos(tilt);
        obj.position.set(x * Math.cos(yaw) + zz * Math.sin(yaw), .05 + y, -x * Math.sin(yaw) + zz * Math.cos(yaw));
        const s = (.06 + .035 * sp) * smooth(orbAmt * 1.2) * (.85 + .3 * Math.sin(t * 14 + u * 20));
        obj.scale.setScalar(Math.max(.0001, s)); obj.rotation.set(a * 2, a * 1.5, a); obj.updateMatrix(); mesh.setMatrixAt(i, obj.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }

    // --- open burst ---------------------------------------------------------
    const burstOn = state === 'countdown' && t >= T_OPEN;
    const e = burstOn ? t - T_OPEN : -1;
    burst.visible = burstOn && e < 1.35;
    if (burst.visible) {
      for (let i = 0; i < burstData.length; i++) {
        const [vx, vy, vz, s0, k] = burstData[i];
        const gg = 2.4, d = 1 - Math.exp(-e * (1.1 + k));
        const x = vx * d * .9, y = 1.2 + vy * d * .9 - gg * e * e * .22, z = vz * d * .9;
        const fade = 1 - smooth((e - .55 - k * .4) / .5);
        obj.position.set(x, y, z); obj.scale.setScalar(Math.max(.0001, s0 * 1.7 * fade * (1 + .4 * Math.sin(e * 22 + k * 9))));
        obj.rotation.set(e * 5 + k * 3, e * 4 + k, e * 6); obj.updateMatrix(); burst.setMatrixAt(i, obj.matrix);
      }
      burst.instanceMatrix.needsUpdate = true;
    }
    let flashK = 0, colK = 0, ringK = 0, rayK = 0;
    if (burstOn) {
      flashK = Math.exp(-e * 3.6); colK = Math.min(1, e / .05) * Math.exp(-Math.max(0, e - .18) * 2.2); ringK = Math.min(1, e / .07) * Math.exp(-Math.max(0, e - .1) * 1.7); rayK = Math.min(1, e / .06) * Math.exp(-Math.max(0, e - .25) * 1.9);
    } else if (state === 'open') { const f = 1 - smooth(p / .8); colK = .3 * f; ringK = .25 * f; flashK = 0; rayK = 0; }
    else if (warmGrade && runeK > .6) { colK = .08; }
    flash.material.opacity = .95 * flashK; flash.scale.setScalar(5 + 7 * (1 - flashK));
    flash2.material.opacity = .55 * flashK; flash2.scale.setScalar(9 + 8 * (1 - flashK));
    // make sure the flash sits in front of the column, in world space at the gift
    flash.position.set(0, 1.35, .15); flash2.position.set(0, 1.25, .1);
    ringFx.material.opacity = .75 * ringK; ringFx.scale.setScalar(2.4 + 11 * (burstOn ? (1 - Math.exp(-e * 1.6)) : 1));
    ringFx.position.set(0, .6 + .02, 0);
    colA.material.opacity = .55 * colK; colB.material.opacity = .22 * colK; colC.material.opacity = .85 * colK;
    colA.scale.y = .75 + .45 * Math.min(1, colK * 1.4); colC.scale.y = .7 + .6 * Math.min(1, colK * 1.3);
    rays.visible = rayK > .01; rays.rotation.y = t * .7;
    for (const r of rayMeshes) r.material.opacity = .3 * rayK;
    return;
  };
}
