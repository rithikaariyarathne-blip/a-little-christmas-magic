import * as T from 'three';
import { Blocks, group, smooth, clamp, pi, tau } from './kit.js';
import { glowSprite } from './xmas.js';
import { ANCHORS } from './anchors.js';

// "A Little Christmas Magic" protagonist: young adult male voxel adventurer.
// Dark chestnut messy hair, expressive dark eyes, dark navy winter coat, cream
// knitted scarf, dark trousers, brown winter boots, winter gloves. ~1.85 tall.
export const PROTAGONIST_ACTIONS = new Set(['walk', 'walk-look', 'stand', 'look-up', 'notice', 'turn', 'approach', 'reach', 'touch', 'open-arms', 'amaze', 'smile', 'admire', 'joy', 'peaceful', 'none']);

const EXPR = {
  neutral: { eye: .95, browY: 0, browTilt: 0, browLift: 0, mouthW: .125, mouthH: .03, smile: .35, open: 0 },
  peaceful: { eye: .38, browY: 0, browTilt: -.05, browLift: 0, mouthW: .15, mouthH: .03, smile: .8, open: 0 },
  curious: { eye: 1.08, browY: .03, browTilt: .22, browLift: 1, mouthW: .075, mouthH: .04, smile: 0, open: 0 },
  notice: { eye: 1.18, browY: .05, browTilt: .08, browLift: 0, mouthW: .07, mouthH: .062, smile: 0, open: .7 },
  excited: { eye: 1.05, browY: .05, browTilt: .1, browLift: 0, mouthW: .2, mouthH: .082, smile: 1, open: 1 },
  amazed: { eye: 1.26, browY: .062, browTilt: .12, browLift: 0, mouthW: .105, mouthH: .105, smile: .1, open: 1 },
  smile: { eye: .92, browY: .015, browTilt: .05, browLift: 0, mouthW: .2, mouthH: .036, smile: 1, open: 0 },
  tender: { eye: .68, browY: .012, browTilt: -.04, browLift: 0, mouthW: .17, mouthH: .034, smile: .85, open: 0 },
  joyful: { eye: .5, browY: .05, browTilt: .18, browLift: 0, mouthW: .235, mouthH: .105, smile: 1.15, open: 1 }
};
const mix = (a, b, k) => { const o = {}; for (const key of Object.keys(a)) o[key] = a[key] + ((b[key] ?? 0) - a[key]) * k; return o; };

const UNIT = new T.BoxGeometry(1, 1, 1);
const mat = (color, lit = true) => lit ? new T.MeshLambertMaterial({ color }) : new T.MeshBasicMaterial({ color, fog: false });
function fbox(parent, color, w, h, d, x, y, z, rz = 0, ry = 0, lit = true) {
  const m = new T.Mesh(UNIT, mat(color, lit));
  m.scale.set(w, h, d); m.position.set(x, y, z); m.rotation.set(0, ry, rz); parent.add(m); return m;
}

export function protagonist(scene, action, ctx = {}) {
  if (!action || action === 'none') return () => { };
  const world = ctx.world || 'village', A = ANCHORS[world] || ANCHORS.village;
  const warm = ctx.grade === 'warm' || (world === 'finale' && ctx.grade !== 'cool');

  const root = group(scene), torso = group(root, 0, .76, 0), head = group(torso, 0, .65, 0);
  const NAVY = '#1d2c58', NAVY_L = '#2b3d74', NAVY_D = '#141f42', TROUSER = '#1b2240', BOOT = '#5d3822', SOLE = '#2a1810', GLOVE = '#4a2c1b';
  const CREAM = '#f0e2c2', CREAM_D = '#e0cfa8', SKIN = '#f0c097', SKIN_D = '#e2ac82', HAIR = '#4a2a18', HAIR_L = '#5f3a22', HAIR_D = '#33190e';

  // --- torso (coat, scarf) -------------------------------------------------
  const body = new Blocks(), knit = new Blocks();
  body.add(0, .29, 0, .62, .56, .40, NAVY);
  body.add(0, .04, 0, .68, .17, .44, NAVY);
  body.add(0, -.035, 0, .70, .05, .46, NAVY_D);
  body.add(0, .29, .205, .11, .52, .02, NAVY_L);
  for (const y of [.15, .29, .43]) body.add(0, y, .218, .05, .05, .02, '#d9a441');
  for (const s of [-1, 1]) { body.add(s * .2, .11, .208, .15, .11, .02, NAVY_D); body.add(s * .35, .56, 0, .16, .07, .34, NAVY_L); }
  body.add(0, .36, -.205, .42, .3, .02, NAVY_D);
  body.build(torso);
  // scarf: wrap + hanging tails
  knit.add(0, .575, 0, .58, .14, .46, CREAM);
  knit.add(0, .525, 0, .64, .09, .50, CREAM_D);
  knit.add(0, .56, .24, .3, .12, .06, CREAM);
  knit.build(torso);
  const tailF = group(torso, .21, .54, .25), tailB = group(torso, -.2, .55, -.24);
  const tf = new Blocks(), tb = new Blocks();
  for (let i = 0; i < 4; i++) tf.add(0, -.08 - i * .125, .012 * i, .165, .13, .07, i % 2 ? CREAM_D : CREAM);
  tf.add(.0, -.58, .055, .165, .06, .075, CREAM_D);
  for (let i = 0; i < 3; i++) tb.add(0, -.07 - i * .12, -.01 * i, .15, .125, .065, i % 2 ? CREAM : CREAM_D);
  tf.build(tailF); tb.build(tailB);

  // --- head ----------------------------------------------------------------
  const skull = new Blocks();
  skull.add(0, .24, 0, .46, .46, .46, SKIN);
  skull.add(0, .24, .235, .06, .075, .05, SKIN_D);            // nose
  for (const s of [-1, 1]) skull.add(s * .16, .185, .232, .08, .05, .02, '#eab092'); // cheeks
  for (const s of [-1, 1]) skull.add(s * .236, .13, .02, .05, .12, .13, HAIR);       // sideburns
  // hair: cap, back, sides, fringe, messy tufts
  skull.add(0, .505, -.01, .51, .12, .51, HAIR);
  skull.add(0, .26, -.235, .5, .44, .10, HAIR_D);
  for (const s of [-1, 1]) skull.add(s * .245, .335, -.03, .06, .34, .43, HAIR);
  const fringe = [[-.19, .40, .12, .12, .18], [-.08, .425, .13, .15, -.16], [.03, .41, .13, .12, .12], [.13, .425, .12, .14, -.2], [.2, .39, .1, .11, .34]];
  for (const [fx, fy, fw, fh, fr] of fringe) skull.add(fx, fy, .228, fw, fh, .075, HAIR_L, fr);
  skull.add(-.1, .45, .25, .16, .07, .06, HAIR, -.32); skull.add(.12, .46, .245, .13, .065, .06, HAIR_D, .28);
  const tufts = [[-.15, .57, .02, .16, .11, .18, .22], [.02, .6, -.05, .19, .12, .19, -.16], [.16, .575, .04, .16, .1, .17, -.3], [-.05, .56, .17, .15, .11, .12, .12], [.1, .555, .16, .13, .1, .11, -.24], [-.2, .53, .1, .12, .12, .14, .36], [.21, .5, -.12, .1, .16, .18, -.2]];
  for (const [tx, ty, tz, tw, th, td, tr] of tufts) skull.add(tx, ty, tz, tw, th, td, (tx < 0 ? HAIR_D : HAIR_L), tr);
  skull.build(head);

  // --- animated face -------------------------------------------------------
  const face = group(head, 0, .24, 0);
  const eyeL = fbox(face, '#24150e', .09, .12, .03, .105, .03, .232), eyeR = fbox(face, '#24150e', .09, .12, .03, -.105, .03, .232);
  const glintL = fbox(face, '#fff4e0', .03, .032, .03, .122, .06, .246, 0, 0, false), glintR = fbox(face, '#fff4e0', .03, .032, .03, -.088, .06, .246, 0, 0, false);
  const browL = fbox(face, '#3a2112', .135, .04, .035, .105, .12, .234), browR = fbox(face, '#3a2112', .135, .04, .035, -.105, .12, .234);
  const mouth = group(face, 0, -.105, .234);
  const lip = fbox(mouth, '#8a3a33', .13, .034, .03, 0, 0, 0);
  const cornerL = fbox(mouth, '#8a3a33', .078, .034, .03, 0, 0, 0), cornerR = fbox(mouth, '#8a3a33', .078, .034, .03, 0, 0, 0);
  const inner = fbox(mouth, '#3a1418', .1, .07, .03, 0, 0, 0);
  const tongue = fbox(mouth, '#c0584f', .06, .03, .032, 0, -.02, .004);

  // --- limbs ---------------------------------------------------------------
  const armL = group(torso, .39, .5, 0), armR = group(torso, -.39, .5, 0);
  for (const [arm, s] of [[armL, 1], [armR, -1]]) {
    const b = new Blocks();
    b.add(0, -.24, 0, .18, .46, .22, NAVY);
    b.add(0, -.47, 0, .19, .07, .235, NAVY_L);
    b.add(0, -.58, .01, .17, .16, .2, GLOVE);
    b.add(s * .0, -.585, .09, .14, .09, .07, '#5b3a26');
    b.add(-s * .09, -.57, .02, .05, .1, .09, GLOVE);
    b.build(arm);
  }
  const handL = group(armL, 0, -.58, .02);
  const handGlow = glowSprite(handL, 0, 0, .06, .9, '#ffe9a8', 0);
  const legL = group(root, .165, .76, 0), legR = group(root, -.165, .76, 0);
  for (const leg of [legL, legR]) {
    const b = new Blocks();
    b.add(0, -.28, 0, .225, .52, .25, TROUSER);
    b.add(0, -.5, 0, .245, .06, .27, '#28325a');
    b.add(0, -.635, .045, .255, .22, .36, BOOT);
    b.add(0, -.5, .03, .265, .07, .31, '#e6d8bb');
    b.add(0, -.748, .05, .265, .065, .39, SOLE);
    b.build(leg);
  }
  const shade = new T.Mesh(new T.CircleGeometry(1, 22), new T.MeshBasicMaterial({ color: '#070b1c', transparent: true, opacity: .4, depthWrite: false }));
  shade.rotation.x = -pi / 2; shade.scale.set(.46, .34, 1); scene.add(shade);

  // --- staging -------------------------------------------------------------
  // Optional per-shot blocking override: ctx.block = [x, z, yaw] lets a shot
  // restage where the actor stands and which way his body faces (e.g. the
  // clearing reveal two-shots, where he turns 3/4 to camera beside the slab).
  const station = ctx.block ? [ctx.block[0], ctx.block[1]] : [A.stand[0], A.stand[2]];
  const baseYaw = ctx.block ? ctx.block[2] : A.yaw;
  const touchAt = A.touch || [station[0], 0, station[1]];
  const giftAt = A.gift || A.focus;
  const touchYaw = Math.atan2(giftAt[0] - touchAt[0], giftAt[2] - touchAt[2]);
  // gaze target
  let target = A.focus;
  if (world === 'clearing') target = ctx.card && ctx.card !== 'none' ? A.card : A.gift;
  if (world === 'finale') target = ctx.card && ctx.card !== 'none' ? A.card : [A.tree[0], 6.6, A.tree[2]];
  if (world === 'village') target = null;

  const approachLane = A.approach || A.walk;
  const faceState = { ...EXPR.neutral };
  const st = { px: station[0], pz: station[1], py: 0, yaw: baseYaw, lean: 0, roll: 0, twist: 0, hx: 0, hy: 0, hz: 0, alx: 0, alz: .13, arx: 0, arz: -.13, ll: 0, lr: 0, breathe: 0, glow: 0 };

  return (t, p, beat) => {
    // reset pose
    let e = { ...EXPR.neutral };
    let px = st.px, pz = st.pz, py = 0, yaw = st.yaw, lean = 0, roll = 0, twist = 0, hx = 0, hy = 0, hz = 0;
    let alx = 0, alz = .13, arx = 0, arz = -.13, ll = 0, lr = 0, glowK = 0;
    const breath = Math.sin(t * 1.7);
    const walk = (phase, amt = 1, speed = 7.2) => {
      const step = Math.sin(phase);
      ll = step * .62 * amt; lr = -step * .62 * amt;
      alx = -step * .5 * amt; arx = step * .5 * amt;
      py = .032 * Math.abs(step) * amt;
      twist = .06 * step * amt;
      return step;
    };
    const lookAtTarget = (k = 1) => {
      if (!target) return;
      const dx = target[0] - px, dz = target[2] - pz, dy = target[1] - (1.6 + py);
      let rel = Math.atan2(dx, dz) - yaw;
      rel = Math.atan2(Math.sin(rel), Math.cos(rel));
      hy += clamp(rel, -.8, .8) * k;
      hx += -clamp(Math.atan2(dy, Math.hypot(dx, dz)), -.55, .55) * k;
    };

    switch (action) {
      case 'walk':
      case 'walk-look': {
        const a = A.walk || A.approach, z = a[0][2] + (a[1][2] - a[0][2]) * p, x = a[0][0] + (a[1][0] - a[0][0]) * p;
        px = x; pz = z; yaw = Math.atan2(a[1][0] - a[0][0], a[1][2] - a[0][2]);
        if (action === 'walk-look' && world !== 'village') { yaw = baseYaw; }
        walk(t * 7.4, 1);
        hx = -.03 + .02 * Math.sin(t * 3);
        if (action === 'walk-look') {
          const u = smooth(p / .35);
          hy = .42 * Math.sin(t * 1.15 + .4) * u; hx += (-.18 - .1 * Math.sin(t * .9)) * u; hz = .05 * Math.sin(t * .8) * u;
          e.mouthW = .2; e.smile = 1; e.open = 0; e.browY = .03;
        } else { e.smile = .45; }
        if (world === 'village' && action === 'walk') { hx += -.06; }
        break;
      }
      case 'approach': {
        const a = approachLane, trailing = 0;
        const k = smooth(p);
        px = a[0][0] + (a[1][0] - a[0][0]) * k; pz = a[0][2] + (a[1][2] - a[0][2]) * k;
        yaw = Math.atan2(a[1][0] - a[0][0], a[1][2] - a[0][2]);
        const amt = 1 - .85 * smooth((p - .82) / .18);
        walk(t * 6.4, amt);
        hx = -.02; e = { ...EXPR.curious };
        if (!trailing) lookAtTarget(.55 * smooth(p / .3));
        break;
      }
      case 'stand':
      case 'turn': {
        px = station[0]; pz = station[1];
        yaw = baseYaw;
        if (action === 'turn') {
          const u = smooth((p - .06) / .5), start = world === 'village' ? pi : pi;
          yaw = start + (baseYaw - start) * u;
          const step = walk(t * 6, Math.sin(pi * clamp((p - .05) / .6)) * .55);
          hy = .35 * (1 - u) * Math.sin(pi * clamp(p / .5)); e = { ...EXPR.curious };
          hz = .05 * Math.sin(pi * clamp(p / .5));
        }
        roll = .02 * Math.sin(t * .7);
        py = .012 * breath;
        alz = .14 + .02 * breath; arz = -.14 - .02 * breath;
        hy += .1 * Math.sin(t * .45) + .04 * Math.sin(t * .23);
        hx = -.03 + .02 * Math.sin(t * .8);
        e.smile = .55; e.mouthW = .155;
        break;
      }
      case 'look-up': {
        px = station[0]; pz = station[1]; yaw = baseYaw;
        const u = smooth(p / .38);
        hx = -.05 - .52 * u; hz = .04 * Math.sin(t * .7) * u;
        hy = .12 * Math.sin(t * .5) + (world === 'clearing' || world === 'finale' ? 0 : .05 * Math.sin(t * .4));
        lean = -.055 * u; alz = .13 + .1 * u; arz = -.13 - .1 * u; alx = .1 * u; arx = .1 * u;
        py = .012 * breath;
        e = mix(EXPR.amazed, EXPR.peaceful, smooth((p - .55) / .35));
        if (p < .55) e = mix(EXPR.neutral, EXPR.amazed, u);
        break;
      }
      case 'notice': {
        px = station[0]; pz = station[1]; yaw = baseYaw - (world === 'forest' ? .18 : .1);
        const u = smooth((p - .04) / .22), settle = smooth((p - .5) / .4);
        yaw = baseYaw - (world === 'forest' ? .18 : .1) * (1 - u * .55);
        roll = .02 * Math.sin(t * .7);
        lookAtTarget(1.05 * u);
        hz = .1 * Math.sin(pi * clamp(p / .6)) * (world === 'forest' ? 1 : .4);
        lean = .05 * u - .02 * settle;
        arx = -.32 * u + .1 * settle; arz = -.13 - .16 * u;
        alz = .13 + .06 * u;
        py = .012 * breath + .02 * Math.sin(pi * clamp((p - .05) / .25));
        e = mix(EXPR.neutral, EXPR.notice, u);
        e = mix(e, EXPR.curious, settle * .6);
        break;
      }
      case 'reach': {
        px = station[0]; pz = station[1]; yaw = baseYaw;
        const u = smooth((p - .12) / .34), rel = smooth((p - .86) / .14) * .4;
        alx = -1.28 * u * (1 - rel); alz = .1 + .06 * u;
        arx = -.32 * u; arz = -.13 - .14 * u;
        lean = .07 * u; lookAtTarget(u);
        hx += -.02; py = .012 * breath;
        e = mix(EXPR.neutral, EXPR.curious, u); e = mix(e, EXPR.excited, smooth((p - .55) / .3));
        glowK = u * .35 * (1 - rel);
        break;
      }
      case 'touch': {
        px = touchAt[0]; pz = touchAt[2]; yaw = touchYaw;
        const u = smooth((t - .95) / .385), rel = smooth((t - 1.95) / .34);
        const shudder = clamp((t - 1.335) / .56), opened = smooth((t - 1.895) / .22);
        alx = -1.3 * u * (1 - rel); alz = .08 + .05 * u + .9 * opened;
        arx = -.18 * u - .45 * opened; arz = -.13 - .06 * u - .8 * opened;
        lean = .06 * u - .1 * opened;
        py = .012 * breath + .012 * shudder * Math.sin(t * 60);
        hx = -.04 * u - .08 * opened; hy = .06 * opened * Math.sin(pi * clamp((t - 1.95) / 1.2));
        glowK = u * (1 - opened) * (.55 + .45 * shudder) + opened * .5;
        e = t < 1.3 ? mix(EXPR.neutral, EXPR.curious, u) : t < 1.895 ? mix(EXPR.curious, EXPR.excited, clamp((t - 1.335) / .4)) : mix(EXPR.excited, EXPR.amazed, opened);
        if (t > 2.6) e = mix(e, EXPR.amazed, .6);
        break;
      }
      case 'open-arms': {
        px = station[0]; pz = station[1]; yaw = baseYaw;
        const u = smooth(p / .24), hop = Math.sin(pi * clamp(p / .32)) ** 2;
        alz = .14 + 1.02 * u; arz = -(.14 + 1.02 * u);
        alx = -.3 * u; arx = -.3 * u;
        lean = -.075 * u; roll = .025 * u * Math.sin(t * 1.6);
        lookAtTarget(u * .9); hx += -.1 * u;
        py = .03 * hop + .012 * breath;
        e = mix(EXPR.neutral, EXPR.excited, u);
        e = mix(e, EXPR.joyful, smooth((p - .55) / .3) * .7);
        break;
      }
      case 'amaze': {
        px = station[0]; pz = station[1]; yaw = baseYaw;
        const recoil = Math.sin(pi * clamp(p / .16)), hold = smooth(p / .14);
        lean = -.075 * hold - .04 * recoil; px -= .06 * recoil * Math.sin(yaw); pz += .05 * recoil * Math.cos(yaw);
        alx = -.5 * hold; alz = .14 + .36 * hold; arx = -.5 * hold; arz = -.14 - .36 * hold;
        lookAtTarget(.95 * hold); hx += -.08 * hold;
        hz = .025 * hold * Math.sin(t * 5.2);
        py = -.015 * hold + .01 * breath;
        e = mix(EXPR.neutral, EXPR.amazed, hold);
        break;
      }
      case 'smile': {
        px = station[0]; pz = station[1]; yaw = baseYaw;
        const u = smooth(p / .3);
        lookAtTarget(.8 * u);
        roll = .03 * Math.sin(t * .9); hz = .07 * Math.sin(t * .6 + .5) * u;
        alz = .15 + .02 * breath; arz = -.15 - .02 * breath;
        py = .012 * breath;
        e = mix(EXPR.neutral, EXPR.smile, u);
        if (world === 'finale' || world === 'village') hy += .12 * Math.sin(t * .4);
        break;
      }
      case 'admire': {
        px = station[0]; pz = station[1]; yaw = baseYaw;
        const u = smooth(p / .35);
        alx = -1.02 * u; arx = -1.02 * u; alz = .14 - .56 * u; arz = -.14 + .56 * u;
        lean = -.03 * u; roll = .035 * Math.sin(t * .8) * u; hz = .11 * u + .03 * Math.sin(t * .7) * u;
        lookAtTarget(.85 * u); py = .012 * breath;
        e = mix(EXPR.neutral, EXPR.tender, u);
        break;
      }
      case 'joy': {
        px = station[0]; pz = station[1]; yaw = baseYaw;
        const bounce = Math.abs(Math.sin(t * 5.6)) ** 1.3;
        const w = .72 + .28 * Math.sin(t * 6.4);
        alz = .3 + 1.35 * w; arz = -(.3 + 1.35 * w); alx = -.32; arx = -.32;
        py = .075 * bounce; ll = -.12 * bounce; lr = -.12 * bounce;
        roll = .05 * Math.sin(t * 2.8); lean = -.03;
        lookAtTarget(.6); hx += -.12;
        e = { ...EXPR.joyful }; e.browY = .045 + .02 * Math.sin(t * 5.6);
        break;
      }
      case 'peaceful': {
        px = station[0]; pz = station[1]; yaw = baseYaw;
        roll = .03 * Math.sin(t * .6); py = .014 * breath;
        hx = -.09 + .02 * Math.sin(t * .5); hz = .06 + .02 * Math.sin(t * .5 + 1);
        alz = .12 + .02 * breath; arz = -.12 - .02 * breath;
        e = { ...EXPR.peaceful }; e.eye = .3 + .08 * Math.sin(t * .7);
        break;
      }
      default: {
        px = station[0]; pz = station[1]; yaw = baseYaw;
        roll = .02 * Math.sin(t * .7); py = .012 * breath;
      }
    }

    // --- apply pose -----------------------------------------------------------
    root.position.set(px, py, pz); root.rotation.y = yaw;
    torso.rotation.set(lean, twist, roll);
    torso.position.y = .76 + .012 * breath;
    // blinking
    const bp = t % 3.7; const blink = bp > 3.42 ? 1 - .9 * Math.sin(pi * clamp((bp - 3.42) / .22)) : 1;
    e.eye *= blink;
    // neutral gaze
    if (!target || world === 'village') { if (action !== 'look-up') hx += -.02; }
    head.rotation.set(hx, hy, hz, 'YXZ');
    legL.rotation.x = ll; legR.rotation.x = lr;
    armL.rotation.set(alx, 0, alz); armR.rotation.set(arx, 0, arz);
    // scarf sway
    const sw = action === 'walk' || action === 'walk-look' || action === 'approach' ? Math.sin(t * 7.2) : 0;
    tailF.rotation.set(.1 + .14 * Math.abs(sw) + .06 * Math.sin(t * 2.1), 0, .06 * Math.sin(t * 1.5) + .16 * sw);
    tailB.rotation.set(-.12 - .12 * Math.abs(sw) - .05 * Math.sin(t * 1.8), 0, -.08 * sw + .04 * Math.sin(t * 1.3));
    // face
    face.position.y = .24;
    eyeL.scale.y = .12 * Math.max(.06, e.eye); eyeR.scale.y = .12 * Math.max(.06, e.eye);
    eyeL.position.y = .03; eyeR.position.y = .03;
    const eyeTop = .03 + .06 * Math.max(.06, e.eye);
    glintL.position.y = eyeTop - .02; glintR.position.y = eyeTop - .02;
    glintL.visible = glintR.visible = e.eye > .45;
    glintL.position.x = .105 + .017; glintR.position.x = -.105 + .017;
    browL.position.y = eyeTop + .055 + e.browY + (e.browLift > .5 ? .02 : 0); browR.position.y = eyeTop + .055 + e.browY;
    browL.rotation.z = e.browTilt + (e.browLift > .5 ? .12 : 0); browR.rotation.z = -e.browTilt;
    const open = e.open;
    const showOpen = open >= .25;
    lip.visible = !showOpen; cornerL.visible = cornerR.visible = !showOpen;
    inner.visible = tongue.visible = showOpen;
    if (!showOpen) {
      lip.scale.x = e.mouthW; lip.scale.y = e.mouthH + .01;
      cornerL.position.set(-(e.mouthW / 2 - .012), e.smile * .012, 0); cornerL.rotation.z = -e.smile * .6;
      cornerR.position.set(e.mouthW / 2 - .012, e.smile * .012, 0); cornerR.rotation.z = e.smile * .6;
    } else {
      inner.scale.set(e.mouthW * .92, e.mouthH, .03); inner.position.set(0, -e.mouthH * .12, 0);
      tongue.scale.set(e.mouthW * .5, e.mouthH * .4, .03); tongue.position.set(0, -e.mouthH * .3, .01);
      tongue.visible = e.mouthH > .07;
    }
    // shadow + hand glow
    shade.position.set(px, .035, pz);
    handGlow.material.opacity = Math.min(1, glowK * (1 + .25 * beat));
    if (glowK > 0) handGlow.scale.setScalar(.7 + .5 * glowK + .2 * beat);
  };
}
