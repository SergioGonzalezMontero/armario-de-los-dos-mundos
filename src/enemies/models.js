/**
 * Modelos de las criaturas, cada una con su cuerpo.
 */
import * as THREE from 'three';
import { random } from '../core/random.js';
import { ENEMY_TYPES } from '../data/enemies.js';
import { MATERIALS, paintMaterial, smoothMaterial } from '../render/materials.js';
import { addMesh, addRod, mergeStaticMeshes } from '../render/primitives.js';
import { groupFor } from '../render/scene.js';

export const enemies = [];

const enemyMaterial = (color, grain = 0.7, kind = 3, options = {}) =>
  paintMaterial(
    new THREE.MeshStandardMaterial({
      color: color,
      roughness: 0.8,
      ...options,
    }),
    grain,
    kind,
  );

const emberMaterial = smoothMaterial('#ff6a2c', '#ff6a2c', '#ff4310');
const coldMaterial = smoothMaterial('#a8fff0', '#a8fff0', '#4fd8c4');

function addRobe(parent, material, topRadius, bottomRadius, height, y, folds = 7) {
  const geometry = new THREE.CylinderGeometry(topRadius, bottomRadius, height, 28, 8, true);
  const positions = geometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const X = positions.getX(i);
    const Y = positions.getY(i);
    const Z = positions.getZ(i);
    const t = 0.5 - Y / height;
    const w = Math.atan2(Z, X);
    const k = 1 + Math.sin(w * folds) * 0.13 * t + Math.sin(w * 3 + 1) * 0.07 * t;
    positions.setXYZ(
      i,
      X * k,
      Y -
        (t > 0.95
          ? Math.abs(Math.sin(w * 5.5)) * 0.2 + Math.abs(Math.sin(w * 11)) * 0.07 - 0.13
          : 0),
      Z * k,
    );
  }

  geometry.computeVertexNormals();
  material.side = THREE.DoubleSide;
  const mesh = addMesh(parent, geometry, material, 0, y, 0);
  return mesh;
}

const addClaw = (group, material, x, y, z, scale, fingers = 4, length = 0.24) => {
  for (let i = 0; i < fingers; i++) {
    const a = (i - (fingers - 1) / 2) * 0.3;
    const b = [
      x + Math.sin(a) * length * 0.55 * scale,
      y - length * 0.35 * scale,
      z + Math.cos(a) * length * 0.6 * scale,
    ];
    addRod(group, material, [x, y, z], b, 0.016 * scale, 0.012 * scale, 5);
    addRod(
      group,
      material,
      b,
      [
        b[0] + Math.sin(a) * 0.05 * scale,
        b[1] - length * 0.6 * scale,
        b[2] + length * 0.25 * scale,
      ],
      0.012 * scale,
      0.002 * scale,
      5,
    );
  }
};

function addSkull(group, material, y, z, scale, eyeMaterial = emberMaterial) {
  addMesh(
    group,
    'ball',
    material,
    0,
    y + 0.04 * scale,
    z - 0.02 * scale,
    0.115 * scale,
    0.13 * scale,
    0.125 * scale,
  );
  addMesh(
    group,
    'ball',
    material,
    0,
    y - 0.08 * scale,
    z + 0.04 * scale,
    0.075 * scale,
    0.075 * scale,
    0.075 * scale,
  );
  for (const q of [-1, 1]) {
    addMesh(
      group,
      'ball',
      MATERIALS.ghost,
      q * 0.046 * scale,
      y + 0.015 * scale,
      z + 0.088 * scale,
      0.033 * scale,
      0.036 * scale,
      0.025 * scale,
    );
    addMesh(
      group,
      'ball',
      eyeMaterial,
      q * 0.046 * scale,
      y + 0.013 * scale,
      z + 0.107 * scale,
      0.011 * scale,
      0.011 * scale,
      0.008 * scale,
    );
  }

  addMesh(
    group,
    'ball',
    MATERIALS.ghost,
    0,
    y - 0.04 * scale,
    z + 0.107 * scale,
    0.012 * scale,
    0.02 * scale,
    0.012 * scale,
  );
  for (let i = -2; i < 3; i++) {
    addMesh(
      group,
      'box',
      material,
      i * 0.019 * scale,
      y - 0.095 * scale,
      z + 0.108 * scale,
      0.014 * scale,
      0.034 * scale,
      0.012 * scale,
    );
  }

  addMesh(
    group,
    'box',
    MATERIALS.ghost,
    0,
    y - 0.118 * scale,
    z + 0.1 * scale,
    0.09 * scale,
    0.014 * scale,
    0.02 * scale,
  );
}

const addPart = (parent, x, y, z, build) => {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  parent.add(group);
  build(group);
  mergeStaticMeshes(group);
  return group;
};

/**
 * Construye el modelo de un enemigo y lo añade al mundo con su estado inicial.
 */
export function spawnEnemy(kind, x, y, distance, rangeX, rangeZ, summoned) {
  const spec = ENEMY_TYPES[kind];
  const worldId = kind === 'zarza' ? 'a' : 'b';
  const isBoss = kind === 'jefe';
  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);
  groupFor(worldId).add(group);
  const parts = {};
  const skins = [];
  const skin = (...a) => {
    const m = enemyMaterial(...a);
    skins.push(m);
    return m;
  };

  let size = 1;
  if (kind === 'zarza') {
    const m = skin('#2c241d', 1, 1);
    const t = skin('#4a3b2b', 0.8, 1);
    addMesh(bodyGroup, 'ball', m, 0, 0.5, -0.08, 0.4, 0.34, 0.6);
    addMesh(bodyGroup, 'ball', m, 0, 0.46, 0.5, 0.2, 0.19, 0.3);
    addRod(bodyGroup, m, [0, 0.4, 0.6], [0, 0.36, 0.86], 0.12, 0.06);
    for (const q of [-1, 1]) {
      addMesh(bodyGroup, 'ball', emberMaterial, q * 0.1, 0.54, 0.72, 0.022, 0.014, 0.014);
      addRod(
        bodyGroup,
        MATERIALS.bone,
        [q * 0.08, 0.34, 0.8],
        [q * 0.13, 0.5, 0.98],
        0.022,
        0.002,
        5,
      );
      addRod(
        bodyGroup,
        MATERIALS.bone,
        [q * 0.05, 0.33, 0.84],
        [q * 0.05, 0.2, 0.9],
        0.014,
        0.002,
        5,
      );
    }

    parts.legs = [
      [-1, 0.35],
      [1, 0.35],
      [-1, -0.1],
      [1, -0.1],
      [-1, -0.5],
      [1, -0.5],
    ].map(([q, z]) =>
      addPart(bodyGroup, q * 0.28, 0.45, z, (l) => {
        addRod(l, m, [0, 0, 0], [q * 0.3, 0.2, 0], 0.06, 0.045, 6);
        addRod(l, m, [q * 0.3, 0.2, 0], [q * 0.45, -0.45, 0.05], 0.04, 0.01, 6);
      }),
    );
    for (let i = 0; i < 46; i++) {
      const u = random(0.1, 1);
      const a = random(0, 6.283);
      const s = Math.sqrt(1 - u * u);
      const n = [Math.cos(a) * s * 0.38, 0.5 + u * 0.32, -0.08 + Math.sin(a) * s * 0.56];
      const l = random(0.16, 0.42);
      addRod(
        bodyGroup,
        t,
        n,
        [n[0] * (1 + l * 1.4), n[1] + u * l, n[2] - 0.28 * l + Math.sin(a) * s * l * 0.4],
        0.022,
        0.003,
        4,
      );
    }
  } else if (kind === 'sombra') {
    const c = skin('#17191b');
    const c2 = skin('#22211f');
    addRobe(bodyGroup, c, 0.15, 0.46, 1.5, 0.82);
    addRobe(bodyGroup, c2, 0.2, 0.36, 0.55, 1.35, 5);
    addMesh(bodyGroup, 'ball', c, 0, 1.5, -0.02, 0.25, 0.16, 0.17);
    parts.head = addPart(bodyGroup, 0, 1.62, 0.03, (e) => {
      const u = new THREE.SphereGeometry(1, 20, 14, 0, 6.283, 0, 2.1);
      addMesh(e, u, c, 0, 0.06, -0.03, 0.185, 0.235, 0.2, [0.42, 0, 0]);
      addMesh(e, 'ball', MATERIALS.ghost, 0, 0.03, 0.0, 0.14, 0.17, 0.13);
      addSkull(e, MATERIALS.bone, 0.02, 0.06, 0.92);
    });
    parts.arms = [-1, 1].map((q) =>
      addPart(bodyGroup, q * 0.22, 1.48, 0, (e) => {
        addRod(e, c2, [0, 0, 0], [q * 0.12, -0.4, 0.08], 0.07, 0.075);
        addRod(e, c2, [q * 0.12, -0.38, 0.08], [q * 0.08, -0.66, 0.34], 0.07, 0.1);
        addRod(e, MATERIALS.bone, [q * 0.08, -0.6, 0.3], [q * 0.07, -0.78, 0.46], 0.022, 0.018, 5);
        addClaw(e, MATERIALS.bone, q * 0.07, -0.78, 0.46, 1.15, 4, 0.3);
      }),
    );
  } else if (kind === 'acecha') {
    const m = skin('#5d534b', 1);
    const t = skin('#4c3832', 1);
    addRod(bodyGroup, m, [0, 0.66, -0.5], [0, 0.86, -0.1], 0.12, 0.15);
    addRod(bodyGroup, m, [0, 0.86, -0.1], [0, 0.8, 0.34], 0.17, 0.14);
    for (let i = 0; i < 9; i++) {
      addMesh(
        bodyGroup,
        'cone',
        MATERIALS.bone,
        0,
        0.82 + Math.sin((i / 8) * 3.1) * 0.17,
        -0.5 + i * 0.1,
        0.025,
        0.13,
        0.03,
        [-0.35, 0, 0],
      );
    }

    for (let i = 0; i < 5; i++) {
      for (const q of [-1, 1]) {
        addRod(
          bodyGroup,
          t,
          [q * 0.04, 0.95 - i * 0.015, 0.2 - i * 0.09],
          [q * 0.17, 0.74, 0.22 - i * 0.1],
          0.016,
          0.012,
          4,
        );
      }
    }

    parts.head = addPart(bodyGroup, 0, 0.84, 0.42, (e) => {
      addRod(e, m, [0, 0, -0.1], [0, 0.03, 0.08], 0.07, 0.075);
      addMesh(e, 'ball', m, 0, 0.06, 0.16, 0.115, 0.125, 0.16);
      addMesh(e, 'ball', MATERIALS.ghost, 0, -0.015, 0.265, 0.075, 0.085, 0.06);
      for (let i = 0; i < 11; i++) {
        const a = i * 0.571;
        addMesh(
          e,
          'cone',
          MATERIALS.bone,
          Math.cos(a) * 0.06,
          -0.015 + Math.sin(a) * 0.07,
          0.305,
          0.009,
          0.055,
          0.009,
          [1.4 + Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.4],
        );
      }

      for (const q of [-1, 1]) {
        addMesh(e, 'ball', t, q * 0.05, 0.1, 0.28, 0.022, 0.012, 0.012);
        addMesh(e, 'ball', coldMaterial, q * 0.052, 0.1, 0.29, 0.008, 0.007, 0.006);
      }
    });
    parts.legs = [
      [-1, 0.28, 1],
      [1, 0.28, 1],
      [-1, -0.46, 0],
      [1, -0.46, 0],
    ].map(([q, z, f]) =>
      addPart(bodyGroup, q * 0.14, f ? 0.8 : 0.64, z, (l) => {
        addRod(l, m, [0, 0, 0], [q * 0.34, f ? 0.28 : 0.32, f ? -0.1 : 0.16], 0.065, 0.042);
        addRod(
          l,
          m,
          [q * 0.34, f ? 0.28 : 0.32, f ? -0.1 : 0.16],
          [q * 0.27, f ? -0.74 : -0.6, f ? 0.2 : -0.12],
          0.042,
          0.024,
        );
        addClaw(l, MATERIALS.bone, q * 0.27, f ? -0.74 : -0.6, f ? 0.2 : -0.12, 0.62, 4, 0.16);
      }),
    );
  } else if (kind === 'llorona') {
    const c = skin('#62625c', 0.9);
    const m = skin('#7d766b');
    const n = skin('#0d0c0c', 0.5, 1);
    addRobe(bodyGroup, c, 0.11, 0.4, 1.35, 1.15, 9);
    addRobe(bodyGroup, c, 0.16, 0.24, 0.4, 1.62, 5);
    addRod(bodyGroup, m, [0, 1.75, 0], [0, 1.9, 0.02], 0.04, 0.045);
    parts.head = addPart(bodyGroup, 0, 1.98, 0.03, (e) => {
      addMesh(e, 'ball', m, 0, 0, 0, 0.1, 0.135, 0.11);
      for (const q of [-1, 1]) {
        addMesh(e, 'ball', MATERIALS.ghost, q * 0.037, 0.02, 0.09, 0.026, 0.032, 0.02);
        addRod(
          e,
          MATERIALS.ghost,
          [q * 0.037, 0.0, 0.104],
          [q * 0.042, -0.1, 0.094],
          0.007,
          0.004,
          4,
        );
        addMesh(e, 'ball', coldMaterial, q * 0.037, 0.022, 0.108, 0.007, 0.007, 0.005);
      }

      addMesh(e, 'ball', MATERIALS.ghost, 0, -0.07, 0.09, 0.028, 0.05, 0.02);
      for (let i = 0; i < 34; i++) {
        const a = random(1.9, 7.5);
        const y = random(0.06, 0.13);
        addRod(
          e,
          n,
          [Math.cos(a) * 0.05, y, Math.sin(a) * 0.05 - 0.01],
          [Math.cos(a) * 0.13, -0.05, Math.sin(a) * 0.12 - 0.02],
          0.018,
          0.014,
          4,
        );
        addRod(
          e,
          n,
          [Math.cos(a) * 0.13, -0.05, Math.sin(a) * 0.12 - 0.02],
          [
            Math.cos(a) * random(0.1, 0.2),
            random(-0.85, -0.45),
            Math.sin(a) * random(0.08, 0.2) - 0.04,
          ],
          0.014,
          0.003,
          4,
        );
      }
    });
    parts.arms = [-1, 1].map((q) =>
      addPart(bodyGroup, q * 0.15, 1.72, 0, (e) => {
        addRod(e, c, [0, 0, 0], [q * 0.28, -0.16, 0.12], 0.05, 0.06);
        addRod(e, m, [q * 0.28, -0.16, 0.12], [q * 0.46, -0.02, 0.4], 0.028, 0.02);
        addClaw(e, m, q * 0.46, -0.02, 0.4, 0.7, 5, 0.2);
      }),
    );
  } else if (kind === 'verdugo') {
    size = 1.28;
    const m = skin('#4f443c', 1);
    const l = skin('#241b16');
    const i0 = skin('#3b3d3e', 0.8, 0, {
      metalness: 0.6,
      roughness: 0.5,
    });
    for (const q of [-1, 1]) {
      addRod(bodyGroup, l, [q * 0.17, 0.95, 0], [q * 0.2, 0.5, 0.05], 0.15, 0.11);
      addRod(bodyGroup, i0, [q * 0.2, 0.52, 0.05], [q * 0.21, 0.06, 0], 0.115, 0.09);
      addMesh(bodyGroup, 'ball', l, q * 0.21, 0.06, 0.07, 0.1, 0.07, 0.17);
    }

    addRobe(bodyGroup, l, 0.26, 0.36, 0.6, 0.85, 8);
    addMesh(bodyGroup, 'ball', m, 0, 1.28, 0.02, 0.35, 0.4, 0.28);
    addMesh(bodyGroup, 'ball', m, 0, 1.6, -0.02, 0.43, 0.24, 0.25);
    addRod(bodyGroup, i0, [-0.3, 1.66, 0.22], [-0.02, 1.36, 0.33], 0.045, 0.045);
    addRod(bodyGroup, i0, [-0.02, 1.36, 0.33], [0.28, 1.06, 0.27], 0.045, 0.045);
    addMesh(bodyGroup, 'ball', i0, -0.02, 1.36, 0.31, 0.13, 0.13, 0.07);
    for (const q of [-1, 1]) {
      addMesh(bodyGroup, 'ball', i0, q * 0.42, 1.7, 0, 0.19, 0.14, 0.2);
    }

    addRod(bodyGroup, i0, [0, 1.02, 0], [0, 1.1, 0], 0.33, 0.33, 16);
    parts.head = addPart(bodyGroup, 0, 1.82, 0.05, (e) => {
      addMesh(e, 'cyl', i0, 0, 0.1, 0, 0.16, 0.36, 0.17);
      addMesh(e, 'cone', i0, 0, 0.34, 0, 0.165, 0.14, 0.175);
      addMesh(e, 'box', MATERIALS.ghost, 0, 0.12, 0.165, 0.2, 0.026, 0.03);
      for (const q of [-1, 1]) {
        addMesh(e, 'ball', emberMaterial, q * 0.045, 0.12, 0.172, 0.013, 0.008, 0.01);
      }

      for (let i = 0; i < 6; i++) {
        addMesh(e, 'ball', i0, -0.1 + i * 0.04, -0.02, 0.17, 0.011);
      }
    });
    parts.arms = [-1, 1].map((q) =>
      addPart(bodyGroup, q * 0.4, 1.62, 0, (e) => {
        addMesh(e, 'ball', q > 0 ? i0 : m, 0, 0.02, 0, 0.17, 0.15, 0.17);
        addRod(e, m, [0, 0, 0], [q * 0.1, -0.42, 0.06], 0.12, 0.1);
        addRod(e, m, [q * 0.1, -0.42, 0.06], [q * 0.02, -0.78, 0.26], 0.1, 0.07);
        addMesh(e, 'ball', m, q * 0.02, -0.8, 0.28, 0.08);
        if (q > 0) {
          addRod(e, MATERIALS.wood2, [0.02, -0.95, -0.1], [0.02, -0.55, 1.15], 0.035, 0.035);
          addMesh(e, 'box', i0, 0.02, -0.5, 1.25, 0.42, 0.36, 0.36);
          for (const a of [-1, 1]) {
            addMesh(e, 'cone', i0, 0.02 + a * 0.27, -0.5, 1.25, 0.07, 0.2, 0.07, [0, 0, -a * 1.57]);
          }
        }
      }),
    );
  } else {
    size = 1.62;
    const c = skin('#100f10');
    const c2 = skin('#1c1715');
    const bo = skin('#857a65', 0.9);
    addRobe(bodyGroup, c, 0.2, 0.62, 1.75, 0.9, 9);
    addRobe(bodyGroup, c2, 0.3, 0.5, 0.8, 1.5, 6);
    addMesh(bodyGroup, 'ball', c2, 0, 1.85, -0.06, 0.4, 0.2, 0.22);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 6.283;
      addRod(
        bodyGroup,
        c2,
        [Math.cos(a) * 0.3, 1.86, Math.sin(a) * 0.18 - 0.05],
        [Math.cos(a) * 0.52, 1.98 + random(0, 0.2), Math.sin(a) * 0.3 - 0.08],
        0.05,
        0.004,
        5,
      );
    }

    for (let i = 0; i < 5; i++) {
      for (const q of [-1, 1]) {
        addRod(
          bodyGroup,
          bo,
          [q * 0.02, 1.72 - i * 0.11, 0.24],
          [q * 0.2, 1.68 - i * 0.12, 0.2],
          0.022,
          0.018,
          5,
        );
        addRod(
          bodyGroup,
          bo,
          [q * 0.2, 1.68 - i * 0.12, 0.2],
          [q * 0.24, 1.58 - i * 0.12, 0.02],
          0.018,
          0.008,
          5,
        );
      }
    }

    addRod(bodyGroup, bo, [0, 1.8, 0.24], [0, 1.18, 0.25], 0.026, 0.02, 6);
    parts.head = addPart(bodyGroup, 0, 2.08, 0.14, (e) => {
      addRod(e, c, [0, -0.22, -0.1], [0, 0.02, 0], 0.1, 0.08);
      addMesh(e, 'ball', bo, 0, 0.06, 0.02, 0.15, 0.15, 0.19);
      addRod(e, bo, [0, 0.04, 0.12], [0, -0.1, 0.52], 0.115, 0.052, 9);
      addMesh(e, 'ball', bo, 0, -0.1, 0.52, 0.052, 0.045, 0.05);
      addRod(e, bo, [0, -0.06, 0.06], [0, -0.17, 0.42], 0.06, 0.03, 7);
      for (const q of [-1, 1]) {
        addMesh(e, 'ball', MATERIALS.ghost, q * 0.095, 0.065, 0.15, 0.045, 0.045, 0.05);
        addMesh(e, 'ball', emberMaterial, q * 0.115, 0.067, 0.165, 0.019, 0.019, 0.019);
        addMesh(e, 'ball', MATERIALS.ghost, q * 0.028, -0.065, 0.535, 0.016, 0.013, 0.022);
        for (let i = 0; i < 6; i++) {
          addMesh(e, 'cone', bo, q * 0.045, -0.1 - 0.004 * i, 0.3 + i * 0.04, 0.009, 0.045, 0.009, [
            Math.PI,
            0,
            0,
          ]);
        }

        const ant = (a, v, l, w, k) => {
          const z = [a[0] + v[0] * l, a[1] + v[1] * l, a[2] + v[2] * l];
          addRod(e, bo, a, z, w, w * 0.66, 6);
          if (k) {
            ant(z, [v[0] * 0.55 + q * 0.12, v[1] + 0.25, v[2] - 0.22], l * 0.82, w * 0.66, k - 1);
            ant(
              z,
              [v[0] * 0.4 - q * 0.1, v[1] * 0.7 + 0.3, v[2] + 0.6],
              l * 0.5,
              w * 0.45,
              k > 2 ? 1 : 0,
            );
          }
        };

        ant([q * 0.08, 0.17, -0.02], [q * 0.8, 0.62, -0.16], 0.34, 0.04, 4);
      }
    });
    parts.arms = [-1, 1].map((q) =>
      addPart(bodyGroup, q * 0.36, 1.8, 0, (e) => {
        addRod(e, c2, [0, 0, 0], [q * 0.26, -0.5, 0.02], 0.1, 0.085);
        addRod(e, bo, [q * 0.24, -0.46, 0.02], [q * 0.2, -1, 0.34], 0.045, 0.03);
        addRobe(e, c2, 0.05, 0.13, 0.4, -0.55);
        addClaw(e, bo, q * 0.2, -1, 0.34, 1.7, 5, 0.34);
      }),
    );
  }

  mergeStaticMeshes(bodyGroup);
  group.scale.setScalar(size);
  const power = isBoss || summoned ? 1 : 1 + distance / 170;
  const health = Math.round(spec.hp * power);
  const enemy = {
    g: group,
    b: bodyGroup,
    parts: parts,
    skins,
    kind,
    spec: spec,
    boss: isBoss,
    summoned: !!summoned,
    w: worldId,
    hx: x,
    hz: -distance,
    y,
    rx: rangeX,
    rz: rangeZ,
    x,
    z: -distance,
    hp: health,
    damage: Math.round(spec.d * power),
    max: health,
    vx: 0,
    vz: 0,
    wanderPhase: x + distance,
    flash: 0,
    yaw: 0,
    xp: summoned ? 5 : spec.xp,
    size: size,
    h: spec.h,
    dead: !!summoned,
    stage: '',
    t: 0,
    cooldown: 1,
    altCooldown: 3,
    opacity: 1,
    phase: 1,
  };
  group.visible = !summoned;
  enemies.push(enemy);
}
