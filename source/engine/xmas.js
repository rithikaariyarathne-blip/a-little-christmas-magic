import * as T from 'three';
import { Blocks, group, smooth, clamp, shade, tau, pi } from './kit.js';

// ---------- shared glow texture ----------
let glowTex = null;
export function glowTexture() {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [p, a] of [[0, 1], [.12, .8], [.3, .4], [.58, .1], [1, 0]]) grad.addColorStop(p, `rgba(255,255,255,${a})`);
  g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
  glowTex = new T.CanvasTexture(c); return glowTex;
}
export function glowSprite(parent, x, y, z, size, color, opacity = .6, sy = 1) {
  const s = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color, transparent: true, blending: T.AdditiveBlending, opacity, depthWrite: false, fog: false }));
  s.scale.set(size, size * sy, 1); s.position.set(x, y, z); parent.add(s); return s;
}
// Flat additive light pool on the ground (rotated plane, shares the glow texture).
export function pool(parent, x, y, z, w, d, color, opacity = .35) {
  const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: glowTexture(), color, transparent: true, blending: T.AdditiveBlending, opacity, depthWrite: false, fog: false }));
  m.rotation.x = -pi / 2; m.position.set(x, y, z); m.renderOrder = 1; parent.add(m); return m;
}

// ---------- sky ----------
export function xmasSky(scene, world, colors, rng, ctx = {}) {
  const [top, haze, , cool, warm] = colors;
  const warmGrade = ctx.warm;
  const mat = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false,
    uniforms: { topC: { value: new T.Color(top) }, mist: { value: new T.Color(haze) }, glowC: { value: new T.Color(warmGrade ? '#ffb45e' : cool) }, glowAmt: { value: warmGrade ? .22 : .12 } },
    vertexShader: `varying vec3 ray; void main(){ray=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 ray; uniform vec3 topC,mist,glowC; uniform float glowAmt;
      void main(){vec3 d=normalize(ray);float h=1.-smoothstep(-.1,.34,d.y);
        vec3 c=mix(topC,mist,h*h*.9);
        float band=exp(-pow((d.y-.05)/.16,2.))*glowAmt;
        c+=glowC*band;
        gl_FragColor=vec4(c,1.);}`
  });
  const sphere = new T.Mesh(new T.SphereGeometry(95, 32, 16), mat); sphere.renderOrder = -10; scene.add(sphere);

  const stars = new Blocks();
  const fin = world === 'finale';
  const n = fin ? 1500 : world === 'forest' ? 520 : 760;
  for (let i = 0; i < n; i++) {
    const a = rng() * 2.4 - 1.2, x = Math.sin(a) * 48, y = rng() * 30 - 1.5, z = -Math.cos(a) * 48;
    const w = fin ? .055 + .11 * rng() : .05 + .09 * rng(), c = rng() < .18 ? warm : (rng() < .3 ? '#ffffff' : cool);
    stars.add(x, y, z, w, w, .04, c);
    if (i % 37 === 3) { stars.add(x, y, z, .035, .55, .03, '#fff6cf'); stars.add(x, y, z, .42, .035, .03, '#ffe9c2'); }
  }
  const starMesh = stars.build(scene, false); starMesh.material.fog = false;

  // Moon: a voxel disc with a soft halo.
  {
    const moon = new Blocks(), mx = world === 'village' ? -7 : world === 'forest' ? -8.5 : world === 'finale' ? 9 : 7.5, my = world === 'village' ? 11.5 : world === 'forest' ? 13 : 12.5;
    const r = 1.9, steps = 22;
    for (let i = 0; i < steps; i++) {
      const h = (2 * i + 1) / steps - 1, w = 2 * r * Math.sqrt(1 - h * h);
      moon.add(mx, my + h * r, -34, w, 2.01 * r / steps, .4, new T.Color('#eef4ff').lerp(new T.Color('#c6d8ff'), (h + 1) * .4));
    }
    moon.add(mx - .5, my + .35, -33.6, .55, .4, .05, '#c9d8f5'); moon.add(mx + .45, my - .35, -33.6, .7, .5, .05, '#c9d8f5');
    const m = moon.build(scene, false); m.material.fog = false;
    glowSprite(scene, mx, my, -33.2, 13, '#b9d3ff', .5);
  }
  return camera => sphere.position.copy(camera.position);
}

// ---------- vegetation ----------
export function addPine(solid, snow, x, z, h, rng, opts = {}) {
  const green = opts.green ?? '#12463f', green2 = opts.green2 ?? '#1a5a4e', trunk = opts.trunk ?? '#3b2a2b', snowC = opts.snowC ?? '#d9e7ff';
  const tiers = opts.tiers ?? Math.max(5, Math.round(h * 1.5));
  solid.add(x, h * .07, z, h * .062, h * .16, h * .062, shade(trunk, .9 + rng() * .2));
  for (let j = 0; j < tiers; j++) {
    const f = j / (tiers - 1);
    const y = h * (.15 + .78 * f);
    const w = Math.max(h * .06, h * .37 * (1 - f * .84) * (.92 + .16 * rng()));
    const th = h * (.1 + .03 * rng());
    solid.add(x + (rng() - .5) * .05, y, z + (rng() - .5) * .05, w, th, w, shade(rng() < .5 ? green : green2, .78 + rng() * .5));
    snow.add(x, y + th * .52, z, w * 1.05, th * .42, w * 1.05, shade(snowC, .78 + rng() * .24));
  }
  if (opts.snowBase) snow.add(x, h * .045, z, h * .42, h * .09, h * .42, snowC);
}

export function addDecorTree(solid, lights, x, z, h, rng, opts = {}) {
  const green = opts.green ?? '#11443c', green2 = opts.green2 ?? '#186053', trunk = '#3d2a24';
  const snowC = opts.snowC ?? '#dbe8ff';
  const cols = opts.lights ?? ['#ffd257', '#ff6a5a', '#8fe8ff', '#fff0c0', '#ffb347'];
  solid.add(x, h * .1, z, h * .085, h * .22, h * .085, trunk);
  const tiers = opts.tiers ?? Math.max(6, Math.round(h * 1.6));
  for (let j = 0; j < tiers; j++) {
    const f = j / (tiers - 1), y = h * (.15 + .76 * f), w = h * .45 * (1 - f * .82) * (.94 + .1 * rng());
    solid.add(x, y, z, w, h * .088, w, shade(rng() < .5 ? green : green2, .82 + rng() * .44));
    if (opts.snow !== false && j < tiers - 1) solid.add(x, y + h * .047, z, w * 1.03, h * .034, w * 1.03, shade(snowC, .8 + rng() * .18));
    const per = j === tiers - 1 ? 0 : (j < 2 ? 4 : 3);
    for (let k = 0; k < per; k++) {
      const a = (k + j * .37) * tau / per + rng() * .5, r = w * .5 * .94;
      lights.add(x + Math.cos(a) * r, y + (rng() - .5) * .06, z + Math.sin(a) * r, .095 + rng() * .04, .095 + rng() * .04, .095 + rng() * .04, cols[Math.floor(rng() * cols.length)]);
    }
  }
  // star on top
  const ty = h * .95;
  lights.add(x, ty, z, .17, .17, .17, '#ffe98a', pi / 4, pi / 4);
  lights.add(x, ty, z, .13, .36, .13, '#fff3b0');
  lights.add(x, ty, z, .36, .13, .13, '#fff3b0');
}

// ---------- snowfall ----------
export function snowfall(scene, rng, opts = {}) {
  const count = opts.count ?? 480, box = opts.box ?? [12, 9.5, 19], cx = opts.cx ?? 0, cz = opts.cz ?? -4;
  const color = opts.color ?? '#dcebff', alpha = opts.opacity ?? .84, speed = opts.speed ?? .72, base = opts.size ?? .028;
  const data = Array.from({ length: count }, () => [cx + rng() * box[0] - box[0] / 2, rng() * box[1], cz + rng() * box[2] - box[2] / 2, rng() * tau, rng()]);
  const mesh = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial({ color, transparent: true, opacity: alpha, depthWrite: false, fog: true }), count);
  mesh.frustumCulled = false; scene.add(mesh);
  const obj = new T.Object3D(); const H = box[1];
  const freeze = opts.freeze;
  return (t) => {
    const te = freeze ? freeze(t) : t;
    for (let i = 0; i < data.length; i++) {
      const [x0, y0, z0, ph, k] = data[i];
      const s = base * (.55 + k * .8) * (1 + .3 * Math.sin(te * 2.3 + ph));
      const yy = ((y0 - te * speed * (.55 + k * .6)) % H + H) % H;
      obj.position.set(x0 + Math.sin(te * .7 + ph) * .45 + te * .12 * (k - .5), yy - .2, z0 + Math.cos(te * .5 + ph * 1.3) * .25);
      obj.rotation.set(ph + te * .6, ph * 1.7 + te * .8, ph + te * .4);
      obj.scale.set(s, s, s); obj.updateMatrix(); mesh.setMatrixAt(i, obj.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
}

// ---------- star-field for hero moments ----------
export function sparkleField(scene, rng, opts = {}) {
  const count = opts.count ?? 40, color = opts.color ?? '#ffe08a';
  const data = Array.from({ length: count }, (_, i) => [rng(), rng(), rng(), rng() * tau, .5 + rng()]);
  const mesh = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial({ color, transparent: true, opacity: opts.opacity ?? .95, depthWrite: false, blending: T.AdditiveBlending, fog: false }), count);
  mesh.frustumCulled = false; scene.add(mesh);
  const obj = new T.Object3D();
  return (t) => {
    const { center = [0, 1.6, 0], radius = [1.6, 1.3, 1.6], size = .07, speed = .5 } = opts;
    for (let i = 0; i < data.length; i++) {
      const [u, v, w, ph, k] = data[i];
      const a = u * tau + t * speed * (k - .5) * 1.6, r = radius[0] * (.55 + .45 * v);
      const s = size * Math.pow(.5 + .5 * Math.sin(t * (1.6 + k * 2.2) * 2.1 + ph), 3);
      obj.position.set(center[0] + Math.cos(a) * r * Math.sin(v * pi), center[1] + (w - .5) * 2 * radius[1] + Math.sin(t * .9 + ph) * .12, center[2] + Math.sin(a) * r * Math.cos(v * pi) * .8);
      obj.scale.setScalar(Math.max(.0001, s)); obj.rotation.set(ph, ph + t * .7, pi / 4); obj.updateMatrix(); mesh.setMatrixAt(i, obj.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
}

// ---------- ground mounds ----------
export function snowMound(solid, x, z, w, d, h, color, rng) {
  const layers = 3;
  for (let i = 0; i < layers; i++) {
    const f = 1 - i / layers;
    solid.add(x + (rng() - .5) * .1, h * (i + .5) / layers * .5, z + (rng() - .5) * .1, w * f, h / layers + .04, d * f, shade(color, .92 + rng() * .16));
  }
}

// ---------- drifting motes / shimmer helpers ----------
export function moteField(scene, rng, o = {}) {
  const { center = [0, 2, 0], radius = [3, 1.8, 3], count = 60, size = .055, color = '#ffd27a', speed = .35, opacity = .9 } = o;
  const data = Array.from({ length: count }, () => [rng(), rng(), rng(), rng() * tau, .4 + rng()]);
  const mesh = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial({ color, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false, fog: false }), count);
  mesh.frustumCulled = false; scene.add(mesh);
  const obj = new T.Object3D();
  return (t) => {
    for (let i = 0; i < count; i++) {
      const [u, v, w, ph, k] = data[i];
      const x = center[0] + (u - .5) * 2 * radius[0] + Math.sin(t * (.4 + k * .5) + ph) * .35;
      const y = center[1] + (v - .5) * 2 * radius[1] + Math.sin(t * (.6 + k * .7) + ph * 1.7) * .28;
      const z = center[2] + (w - .5) * 2 * radius[2] + Math.cos(t * (.35 + k * .4) + ph) * .3;
      const s = size * (.5 + k * .8) * (.65 + .35 * Math.sin(t * (1.5 + k * 2) + ph));
      obj.position.set(x, y, z); obj.scale.setScalar(Math.max(.0001, s)); obj.rotation.set(ph + t * .5, ph * 2, ph); obj.updateMatrix(); mesh.setMatrixAt(i, obj.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
}
export function shaft(scene, x, y, z, w, h, rz, color, opacity) {
  const m = new T.Mesh(new T.BoxGeometry(w, h, .05), new T.MeshBasicMaterial({ color, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
  m.position.set(x, y, z); m.rotation.z = rz; scene.add(m); return m;
}
export function xmasWeather(scene, kind, rng, ctx = {}) {
  if (!kind || kind === 'none') return () => { };
  const freeze = ctx.world === 'clearing' && ctx.gift === 'countdown' ? t => t < 1.895 ? t : t < 2.4 ? 1.895 : t - .505 : null;
  if (kind === 'snow') return snowfall(scene, rng, { count: ctx.world === 'village' ? 560 : 480, box: ctx.world === 'finale' ? [15, 10, 19] : [12, 9.5, 18], cz: ctx.world === 'clearing' ? -3 : -4, speed: .7, size: ctx.world === 'finale' ? .032 : .03, color: '#e2eeff', freeze });
  if (kind === 'stars' || kind === 'sparks') return sparkleField(scene, rng, { count: 64, center: [0, 2.2, .4], radius: [2.6, 1.7, 2.0], size: .085, speed: .45, color: '#ffd980' });
  if (kind === 'embers') return moteField(scene, rng, { center: [0, 1.7, .8], radius: [2.4, 1.5, 1.8], count: 46, size: .05, color: '#ffcf6a', speed: .5 });
  return snowfall(scene, rng, { count: 300, box: [12, 9.5, 18], cz: -4, speed: .65, size: .028, color: '#e2eeff', freeze });
}
