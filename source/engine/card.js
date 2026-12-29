import * as T from 'three';
import { Blocks, group, smooth, clamp, pi, tau } from './kit.js';
import { glowSprite } from './xmas.js';
import { ANCHORS } from './anchors.js';

// The real reward card (film-level `hero` texture = the graded BGS slab, label
// bar + cased card) rendered as a true 3D collectible slab: thick acrylic body
// with a bevelled front, glossy side edge that catches light, dark ornate back,
// the artwork plane filling the front face undistorted, plus halo and sparkles.
// Poses: none | emerge | float | close | orbit | beside.
export function stageCard(scene, texture, pose, ctx = {}, colors = []) {
  if (!pose || pose === 'none') return () => { };
  const world = ctx.world || 'clearing', A = ANCHORS[world] || ANCHORS.clearing;
  const anchor = A.card, gift = (ANCHORS.clearing.gift) || [0, 1.2, 0];
  const length = ctx.length || 3;
  const model = group(scene, anchor[0], anchor[1], anchor[2]);
  const aspect = texture && texture.image ? texture.image.width / texture.image.height : .595;
  const H = 1.74, W = H * aspect, TH = .2, R = TH / 2;

  // --- slab body (lit): acrylic thickness, side band + edge highlights -------
  const body = new Blocks(), edge = new Blocks(), back = new Blocks();
  body.add(0, 0, 0, W, H, TH, '#2b355c');                       // dark core slab
  body.add(0, 0, 0, W + .024, H + .024, TH * .4, '#8496c2');     // glossy side band (catches light)
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) body.add(sx * (W / 2 + .01), sy * (H / 2 + .01), 0, .055, .055, TH * .92, '#dfe9ff');
  for (const sx of [-1, 1]) edge.add(sx * (W / 2 + .014), 0, 0, .012, H, .03, '#ffd77a');  // thin gold inlay along the case edge
  // bevelled front rim (sits OUTSIDE the artwork rectangle)
  edge.add(0, H / 2 + .02, R - .034, W + .084, .036, TH * .86, '#cdd9ef');
  edge.add(0, -H / 2 - .02, R - .034, W + .084, .036, TH * .86, '#8d9dc2');
  edge.add(W / 2 + .02, 0, R - .034, .036, H + .084, TH * .86, '#b9c7e6');
  edge.add(-W / 2 - .02, 0, R - .034, .036, H + .084, TH * .86, '#dce7f8');
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) edge.add(sx * (W / 2 + .02), sy * (H / 2 + .02), R - .024, .062, .062, .04, '#f4f8ff', pi / 4);
  // dark ornate back
  back.add(0, 0, -R - .006, W * .985, H * .985, .012, '#171331');
  for (const s of [-1, 1]) {
    back.add(0, s * (H / 2 - .05), -R - .015, W - .1, .018, .012, '#d9a441');
    back.add(s * (W / 2 - .05), 0, -R - .015, .018, H - .1, .012, '#d9a441');
    back.add(0, s * (H * .22), -R - .015, W * .58, .018, .012, '#8a6a2e');
    back.add(s * (W * .22), 0, -R - .015, .018, H * .44, .012, '#8a6a2e');
  }
  back.add(0, 0, -R - .018, .46, .46, .014, '#d9a441', pi / 4);
  back.add(0, 0, -R - .022, .25, .25, .014, '#171331', pi / 4);
  back.add(0, 0, -R - .026, .1, .1, .014, '#f1c25a', pi / 4);
  body.build(model); edge.build(model, false); back.build(model, false);

  // --- artwork plane: fills the front face, nothing is drawn over it --------
  if (texture) {
    const map = texture.clone(); map.needsUpdate = true; map.colorSpace = T.SRGBColorSpace;
    const front = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map, fog: false, toneMapped: false }));
    front.position.z = R + .004; model.add(front);
  } else {
    edge.add(0, 0, R + .004, W * .97, H * .97, .01, '#fff0c0');
  }
  // soft gold rim light behind the slab (never over the artwork)
  const rim = new T.Mesh(new T.PlaneGeometry(W + .62, H + .62), new T.MeshBasicMaterial({ color: '#ffcf6e', transparent: true, opacity: .14, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
  rim.position.z = -R - .05; model.add(rim);
  const halo = glowSprite(model, 0, 0, -R - .2, 3.6, '#ffcf6e', .3);
  const halo2 = glowSprite(model, 0, 0, -R - .28, 6.6, '#ff9f3c', .12);
  const flash = glowSprite(model, 0, 0, R + .4, 2.6, '#fff3c8', 0);

  // --- sparkles around the slab -------------------------------------------------
  const sparkCount = 26;
  const sparkData = Array.from({ length: sparkCount }, (_, i) => [(i * 0.6180339) % 1, (i * 0.7548776) % 1, (i * 0.381966) % 1]);
  const spark = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial({ color: '#ffe9a8', transparent: true, opacity: .95, blending: T.AdditiveBlending, depthWrite: false, fog: false }), sparkCount);
  spark.frustumCulled = false; model.add(spark);
  const obj = new T.Object3D();

  const cfg = {
    float: { sc: 1.0, bob: .05, sy: .13, sz: .028, halo: .3, spark: 1.0, orb: 0 },
    close: { sc: 1.2, bob: .03, sy: .06, sz: .018, halo: .38, spark: 1.45, orb: 0 },
    orbit: { sc: 1.28, bob: .04, sy: .32, sz: .03, halo: .42, spark: 1.7, orb: 1 },
    beside: { sc: 1.32, bob: .04, sy: .16, sz: .025, halo: .42, spark: 1.65, orb: 0 }
  }[pose] || { sc: 1.0, bob: .05, sy: .13, sz: .028, halo: .3, spark: 1.0, orb: 0 };
  const emergeDur = Math.min(1.5, Math.max(.4, length * .82));

  return (t, p, beat) => {
    let x = anchor[0], y = anchor[1], z = anchor[2], sc = cfg.sc, ry, rx = 0, rz = 0, glow = cfg.halo, sparkK = cfg.spark, fl = 0;
    if (pose === 'emerge') {
      const u = smooth(t / emergeDur), k = t <= emergeDur ? u : 1;
      x = gift[0] + (anchor[0] - gift[0]) * k; z = gift[2] + (anchor[2] - gift[2]) * k;
      y = gift[1] + (anchor[1] - gift[1]) * k + .28 * Math.sin(pi * k);
      sc = .15 + .85 * u + .06 * Math.sin(pi * clamp((t - emergeDur) / .5)) * (t > emergeDur ? 1 : 0);
      ry = -.95 * (1 - u) + .1 * Math.sin(t * 1.05) * k;
      rz = .04 * Math.sin(t * 1.3) * k;
      rx = -.25 * (1 - u);
      y += cfg.bob * Math.sin(t * 1.9) * k;
      glow = (.14 + .2 * u) + .08 * beat; sparkK = (.4 + .9 * u);
      fl = Math.exp(-t * 2.6) * .9 + .45 * Math.sin(pi * clamp((t - emergeDur + .1) / .45)) ** 2 * (t > emergeDur - .1 ? 1 : 0);
    } else {
      y += cfg.bob * Math.sin(t * 1.9) + .012 * Math.sin(t * .8);
      x += .035 * Math.sin(t * .75 + 1);
      z += .025 * Math.sin(t * .6);
      ry = cfg.sy * Math.sin(t * (cfg.orb ? .85 : 1.1) + .4);
      rz = cfg.sz * Math.sin(t * 1.35);
      rx = .03 * Math.sin(t * .9);
      glow = cfg.halo + .1 * beat;
    }
    model.position.set(x, y, z);
    model.rotation.set(rx, ry, rz, 'YXZ');
    model.scale.setScalar(sc * (1 + .014 * beat));
    halo.material.opacity = Math.min(1, glow * (1 + .35 * beat)); halo2.material.opacity = .1 + .5 * Math.max(0, glow - .12);
    halo.scale.setScalar(3.5 + .5 * beat); halo2.scale.setScalar(6.4 + .9 * beat);
    flash.material.opacity = Math.min(1, fl); flash.scale.setScalar(2.2 + 3.4 * fl);

    // sparkles drift around the slab (model-local, travel with it)
    for (let i = 0; i < sparkCount; i++) {
      const [a, b, c] = sparkData[i];
      const ang = a * tau + t * (.22 + b * .3) * (i % 2 ? 1 : -1);
      const rad = 0.5 + .5 * b;
      const s = .045 * sparkK * Math.pow(.5 + .5 * Math.sin(t * (1.2 + c * 2.6) * 2.2 + i * 1.7), 3);
      obj.position.set(Math.cos(ang) * (W * .6 + .32) * rad, (c - .5) * 2 * (H * .55 + .16), .14 + .2 * Math.sin(ang * 1.3) + (i % 3) * .07);
      obj.scale.setScalar(Math.max(.0001, s)); obj.rotation.set(i, i * 1.3 + t * .8, pi / 4); obj.updateMatrix(); spark.setMatrixAt(i, obj.matrix);
    }
    spark.instanceMatrix.needsUpdate = true;
  };
}
