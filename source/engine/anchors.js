// Shared anchors + light rigs for the four Christmas worlds.
// Coordinates are world units, y up, camera usually at +Z looking toward -Z.

export const NEW_WORLDS = ['village', 'forest', 'clearing', 'finale'];

export const ANCHORS = {
  village: {
    stand: [0, 0, 0.6],
    walk: [[0, 0, 2.6], [0, 0, -2.6]],
    card: [0.95, 1.95, 1.25],
    focus: [0, 1.9, -5.5],
    yaw: 0.14,
    path: { halfW: 1.15, z0: 4, z1: -6 }
  },
  forest: {
    stand: [0.35, 0, 1.9],
    walk: [[0, 0, 2.6], [0, 0, 1.45]],
    card: [0.5, 1.95, 1.25],
    focus: [-0.4, 1.5, -5.5],
    yaw: 3.22
  },
  clearing: {
    stand: [-1.15, 0, 2.75],
    approach: [[0, 0, 2.9], [0, 0, 2.3]],
    walk: [[0, 0, 2.9], [0, 0, 2.3]],
    touch: [0.85, 0, 0.88],
    gift: [0, 1.2, 0],
    card: [0, 1.9, 1.0],
    pedestalTop: 0.55,
    focus: [0, 1.7, 0.55],
    yaw: 2.62
  },
  finale: {
    stand: [0, 0, 1.4],
    walk: [[0, 0, 3.4], [0, 0, 1.4]],
    card: [1.05, 1.95, 1.15],
    tree: [0, 0, -3.2],
    focus: [0.4, 2.6, -3.2],
    yaw: 0.3
  }
};

// Hemi(sky, ground, intensity), key(color, intensity, pos), rim(color, intensity, pos).
export const LIGHTS = {
  'village-cool': { hemi: ['#6a86c4', '#1b2548', 1.0], key: ['#a9c6ff', 1.5, -5, 9, 5], rim: ['#5e8fe0', 1.35, 5, 4, -8], fog: .021 },
  'village-warm': { hemi: ['#7b6a9a', '#2a2040', .92], key: ['#ffd9a6', 1.65, 3, 8, 6], rim: ['#ffb45e', 1.7, -5, 4, -7], fog: .021 },
  'forest-cool': { hemi: ['#5a76b8', '#111c38', .98], key: ['#93b6f4', 1.35, -6, 9, 4], rim: ['#ffb65c', 1.35, -1, 3, -7], fog: .026 },
  'forest-warm': { hemi: ['#6f5f90', '#1c1830', .85], key: ['#ffd49a', 1.5, 3, 8, 5], rim: ['#ffb050', 1.8, -2, 3, -7], fog: .03 },
  'clearing-cool': { hemi: ['#5f7ab8', '#141e42', .95], key: ['#a3c0ff', 1.45, -5, 9, 5], rim: ['#6d9cf0', 1.4, 4, 5, -7], fog: .024 },
  'clearing-warm': { hemi: ['#7a5f7e', '#2a1a26', .85], key: ['#ffdca6', 1.7, 2, 7, 6], rim: ['#ffb056', 1.7, 0, 4, -6], fog: .024 },
  'finale-warm': { hemi: ['#6a5a8e', '#241a2e', .9], key: ['#ffd9a0', 1.75, 3, 8, 6], rim: ['#ffb050', 1.9, -4, 4, -7], fog: .02 },
  'finale-cool': { hemi: ['#5f7ab8', '#141e42', .95], key: ['#a3c0ff', 1.45, -5, 9, 5], rim: ['#6d9cf0', 1.4, 4, 5, -7], fog: .02 }
};
