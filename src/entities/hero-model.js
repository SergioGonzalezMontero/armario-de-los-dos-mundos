/**
 * Modelo del personaje: cuerpo articulado, armas y armadura.
 */
import * as THREE from 'three';
import { MATERIALS, dualColors, smoothMaterial } from '../render/materials.js';
import { addMesh } from '../render/primitives.js';
import { scene } from '../render/scene.js';
import { createAxe, createBow, createSword } from '../world/props.js';

export const heroMesh = new THREE.Group();
export const heroBody = new THREE.Group();
scene.add(heroMesh);
heroMesh.add(heroBody);

const HERO_MATERIALS = {
  skin: smoothMaterial('#d9a27c', '#a88d7c'),
  hair: smoothMaterial('#3a2418', '#241a16'),
  paj: smoothMaterial('#33485c', '#2b3b49'),
  paj2: smoothMaterial('#4a4036', '#37322e'),
  red: smoothMaterial('#5c1f1c', '#3f1b1b'),
  dark: smoothMaterial('#171a1c'),
  lea: smoothMaterial('#5c3d26', '#443124'),
  met: smoothMaterial('#8d979b', '#6f8285'),
};

HERO_MATERIALS.met.metalness = 0.65;
HERO_MATERIALS.met.roughness = 0.36;
export const outfitColors = dualColors.find((q) => q[0] === HERO_MATERIALS.paj.color);

const addTube = (parent, material, x, y, z, topRadius, bottomRadius, length, flatten = 1) => {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(topRadius, bottomRadius, length, 12),
    material,
  );
  mesh.position.set(x, y, z);
  mesh.scale.z = flatten;
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
};

const HIP_HEIGHT = 0.74;

/* torso, cinturón y faldón */
export const torso = addTube(heroBody, HERO_MATERIALS.paj, 0, 1.06, 0, 0.2, 0.145, 0.42, 0.68);

addMesh(heroBody, 'ball', HERO_MATERIALS.paj, 0, 1.25, 0, 0.21, 0.09, 0.14);
addTube(heroBody, HERO_MATERIALS.paj, 0, 0.78, 0, 0.15, 0.2, 0.22, 0.74);
addTube(heroBody, HERO_MATERIALS.lea, 0, 0.87, 0, 0.158, 0.162, 0.06, 0.75);
addMesh(heroBody, 'box', MATERIALS.gold, 0, 0.87, 0.12, 0.07, 0.05, 0.02);
addTube(heroBody, HERO_MATERIALS.skin, 0, 1.34, 0, 0.055, 0.065, 0.12);
addMesh(heroBody, 'box', HERO_MATERIALS.lea, 0.02, 1.08, 0.118, 0.05, 0.5, 0.02, [0, 0, 0.75]);
export const cape = new THREE.Group();
cape.position.set(0, 1.29, -0.1);
heroBody.add(cape);

{
  HERO_MATERIALS.red.side = THREE.DoubleSide;
  const g = new THREE.CylinderGeometry(
    0.17,
    0.36,
    0.98,
    16,
    6,
    true,
    Math.PI * 0.56,
    Math.PI * 0.88,
  );
  const a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    if (a.getY(i) < -0.45) {
      a.setY(i, a.getY(i) + ((i * 7) % 5) * 0.035);
    }
  }

  g.computeVertexNormals();
  const c = new THREE.Mesh(g, HERO_MATERIALS.red);
  c.position.set(0, -0.49, 0.08);
  c.castShadow = true;
  cape.add(c);
}

addMesh(
  heroBody,
  new THREE.TorusGeometry(0.13, 0.055, 8, 18),
  HERO_MATERIALS.red,
  0,
  1.32,
  -0.01,
  1,
  0.9,
  1.1,
  [Math.PI / 2, 0, 0],
);

/* piernas con rodilla y brazos con codo */
const joints = [];

const addLimb = (x, y, material, topRadius, bottomRadius, length) => {
  const group = new THREE.Group();
  group.position.set(x, y, 0);
  heroBody.add(group);
  addMesh(group, 'ball', material, 0, 0, 0, topRadius);
  addTube(group, material, 0, -length / 2, 0, topRadius, bottomRadius, length);
  const joint = new THREE.Group();
  joint.position.y = -length;
  group.add(joint);
  addMesh(joint, 'ball', material, 0, 0, 0, bottomRadius);
  joints.push(joint);
  return group;
};

export const legs = [-0.095, 0.095].map((q) => {
  const g = addLimb(q, HIP_HEIGHT, HERO_MATERIALS.paj2, 0.088, 0.064, 0.35);
  const j = joints.at(-1);
  addTube(j, HERO_MATERIALS.paj2, 0, -0.16, 0, 0.062, 0.045, 0.32);
  addMesh(j, 'ball', HERO_MATERIALS.dark, 0, -0.345, 0.045, 0.055, 0.04, 0.11);
  return g;
});

export const arms = [-0.235, 0.235].map((q) => {
  const g = addLimb(q, 1.24, HERO_MATERIALS.paj, 0.062, 0.048, 0.25);
  const j = joints.at(-1);
  addTube(j, HERO_MATERIALS.paj, 0, -0.11, 0, 0.047, 0.036, 0.22);
  addMesh(j, 'ball', HERO_MATERIALS.skin, 0, -0.265, 0.01, 0.042, 0.055, 0.045);
  return g;
});

export const [kneeL, kneeR, elbL, elbR] = joints;

/* cabeza */
export const head = new THREE.Group();

head.position.y = 1.5;
heroBody.add(head);
addMesh(head, 'ball', HERO_MATERIALS.skin, 0, 0, 0, 0.118, 0.15, 0.13);
export const jaw = addMesh(
  head,
  'ball',
  HERO_MATERIALS.skin,
  0,
  -0.075,
  0.025,
  0.085,
  0.075,
  0.095,
);
addMesh(head, 'ball', HERO_MATERIALS.skin, 0, -0.02, 0.128, 0.017, 0.033, 0.022);

export const eyes = [-1, 1].map((q) => {
  const e = new THREE.Group();
  e.position.set(q * 0.046, 0.012, 0.113);
  head.add(e);
  addMesh(e, 'ball', MATERIALS.cream, 0, 0, 0, 0.021, 0.012, 0.012);
  addMesh(e, 'ball', HERO_MATERIALS.dark, 0, 0, 0.007, 0.0105, 0.0125, 0.008);
  addMesh(head, 'ball', HERO_MATERIALS.hair, q * 0.048, 0.043, 0.118, 0.027, 0.006, 0.01, [
    0,
    0,
    q * 0.14,
  ]);
  addMesh(head, 'ball', HERO_MATERIALS.skin, q * 0.118, -0.01, 0, 0.018, 0.035, 0.025);
  return e;
});

export const lips = addMesh(
  head,
  'ball',
  smoothMaterial('#9c5f4c', '#75524a'),
  0,
  -0.083,
  0.114,
  0.028,
  0.006,
  0.01,
);
export const boyHair = new THREE.Group();
export const girlHair = new THREE.Group();
head.add(boyHair, girlHair);

for (const g of [boyHair, girlHair]) {
  addMesh(g, 'ball', HERO_MATERIALS.hair, 0, 0.04, -0.022, 0.129, 0.135, 0.132);
  for (const [a, b, s] of [
    [-0.085, 0.095, 0.5],
    [-0.04, 0.115, 0.25],
    [0.015, 0.12, -0.1],
    [0.065, 0.108, -0.45],
  ]) {
    addMesh(g, 'ball', HERO_MATERIALS.hair, a, b, 0.082, 0.05, 0.034, 0.05, [0, 0, s]);
  }
}

for (let i = 0; i < 9; i++) {
  const a = -0.1 + i * 0.026;
  addMesh(
    boyHair,
    'cone',
    HERO_MATERIALS.hair,
    a,
    0.13 + Math.sin(i * 2) * 0.015,
    -0.03 + Math.cos(i * 3) * 0.05,
    0.035,
    0.12,
    0.035,
    [-0.5 + Math.sin(i) * 0.5, 0, -a * 6],
  );
}

addMesh(girlHair, 'ball', HERO_MATERIALS.hair, 0, -0.06, -0.07, 0.122, 0.15, 0.085);

for (const q of [-1, 1]) {
  addTube(girlHair, HERO_MATERIALS.hair, q * 0.1, -0.1, -0.01, 0.03, 0.018, 0.28);
}

addTube(girlHair, HERO_MATERIALS.hair, 0, -0.27, -0.1, 0.1, 0.045, 0.44, 0.5);

for (const q of [-1, 1]) {
  const t = addTube(girlHair, HERO_MATERIALS.hair, q * 0.118, -0.2, 0.055, 0.036, 0.016, 0.44);
  t.rotation.z = q * 0.1;
  t.rotation.x = -0.1;
  addMesh(girlHair, 'ball', HERO_MATERIALS.hair, q * 0.1, 0.04, 0.05, 0.035, 0.1, 0.06);
  addMesh(girlHair, 'ball', HERO_MATERIALS.dark, q * 0.052, 0.024, 0.121, 0.026, 0.0045, 0.006, [
    0,
    0,
    q * 0.28,
  ]);
}

addMesh(girlHair, 'ball', HERO_MATERIALS.hair, 0.05, 0.1, 0.09, 0.075, 0.035, 0.045, [0, 0, -0.45]);
export const hatTip = new THREE.Group();
head.add(hatTip);
const handLamp = new THREE.Group();
handLamp.position.set(0, -0.4, 0.02);
elbL.add(handLamp);
addMesh(handLamp, 'cyl', HERO_MATERIALS.dark, 0, 0.08, 0, 0.06, 0.025, 0.06);
addMesh(
  handLamp,
  'cyl',
  smoothMaterial('#ffcf66', '#ffcf66', '#ff9d2e'),
  0,
  0,
  0,
  0.045,
  0.13,
  0.045,
);
addMesh(handLamp, 'cyl', HERO_MATERIALS.dark, 0, -0.08, 0, 0.06, 0.025, 0.06);

for (const a of [0, 1.57, 3.14, 4.71]) {
  addMesh(
    handLamp,
    'cyl',
    HERO_MATERIALS.dark,
    Math.cos(a) * 0.052,
    0,
    Math.sin(a) * 0.052,
    0.006,
    0.16,
    0.006,
  );
}

export const heldWeapons = {
  espada: createSword(),
  hacha: createAxe(),
  arco: createBow(),
};

for (const k in heldWeapons) {
  const g = heldWeapons[k];
  g.position.set(0, -0.27, 0.02);
  g.rotation.x = k === 'arco' ? 0.15 : 1.75;
  if (k === 'arco') {
    g.rotation.y = -Math.PI / 2;
  }

  g.visible = false;
  elbR.add(g);
}

/* piezas de armadura visibles */
export const armorPieces = {};

const addArmor = (id, parent, build) => {
  const group = new THREE.Group();
  group.visible = false;
  parent.add(group);
  build(group);
  (armorPieces[id] ??= []).push(group);
};

for (const [id, m, k] of [
  ['botas1', HERO_MATERIALS.lea, 1],
  ['botas2', HERO_MATERIALS.met, 1.12],
]) {
  for (const j of [kneeL, kneeR]) {
    addArmor(id, j, (g) => {
      addTube(g, m, 0, -0.19, 0, 0.078 * k, 0.062 * k, 0.27);
      addMesh(g, 'ball', m, 0, -0.34, 0.045, 0.066 * k, 0.052, 0.125);
      addTube(g, m, 0, -0.06, 0, 0.088 * k, 0.08 * k, 0.05);
      if (k > 1) {
        addMesh(g, 'ball', m, 0, 0.01, 0.05, 0.06, 0.065, 0.05);
      }
    });
  }
}

for (const [id, m, k] of [
  ['guantes1', HERO_MATERIALS.lea, 1],
  ['guantes2', HERO_MATERIALS.met, 1.15],
]) {
  for (const j of [elbL, elbR]) {
    addArmor(id, j, (g) => {
      addTube(g, m, 0, -0.14, 0, 0.06 * k, 0.047 * k, 0.17);
      addMesh(g, 'ball', m, 0, -0.262, 0.01, 0.05 * k, 0.062, 0.053 * k);
    });
  }
}

addArmor('cuerpo1', heroBody, (g) => {
  addTube(g, HERO_MATERIALS.lea, 0, 1.07, 0, 0.213, 0.162, 0.38, 0.72);
  for (const q of [-1, 1]) {
    addMesh(g, 'ball', HERO_MATERIALS.lea, q * 0.225, 1.265, 0, 0.09, 0.07, 0.1);
    addTube(g, HERO_MATERIALS.lea, q * 0.09, 0.75, 0, 0.085, 0.1, 0.16, 1.2);
  }
});

addArmor('cuerpo2', heroBody, (g) => {
  addTube(g, HERO_MATERIALS.met, 0, 1.07, 0, 0.222, 0.165, 0.38, 0.76);
  addMesh(g, 'ball', HERO_MATERIALS.met, 0, 1.13, 0.07, 0.17, 0.15, 0.11);
  for (const q of [-1, 1]) {
    addMesh(g, 'ball', HERO_MATERIALS.met, q * 0.25, 1.28, 0, 0.115, 0.085, 0.125);
    addMesh(g, 'ball', HERO_MATERIALS.met, q * 0.265, 1.21, 0, 0.095, 0.06, 0.11);
    addTube(g, HERO_MATERIALS.met, q * 0.095, 0.75, 0, 0.09, 0.11, 0.18, 1.25);
  }
});

addArmor('casco1', head, (g) => {
  addMesh(
    g,
    new THREE.SphereGeometry(1, 18, 10, 0, 6.283, 0, 1.75),
    HERO_MATERIALS.met,
    0,
    0.035,
    -0.012,
    0.15,
    0.165,
    0.158,
  );
  addMesh(g, 'box', HERO_MATERIALS.met, 0, 0.0, 0.137, 0.022, 0.15, 0.02);
  const b = addTube(g, HERO_MATERIALS.met, 0, 0.02, -0.01, 0.155, 0.157, 0.03);
  b.scale.z = 1.06;
  for (const q of [-1, 1]) {
    addMesh(g, 'ball', HERO_MATERIALS.met, q * 0.115, -0.06, 0.04, 0.025, 0.08, 0.06);
  }
});

const wingMaterial = new THREE.MeshBasicMaterial({
  color: '#bfe8e2',
  transparent: true,
  opacity: 0.5,
  side: THREE.DoubleSide,
  depthWrite: false,
});

export const wings = [-1, 1].map((q) => {
  const g = new THREE.Group();
  g.position.set(q * 0.08, 1.2, -0.17);
  heroBody.add(g);
  for (let i = 0; i < 3; i++) {
    const s = new THREE.Shape();
    s.ellipse(0.36 - i * 0.05, 0, 0.36 - i * 0.05, 0.1, 0, 6.283);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), wingMaterial);
    m.rotation.z = 0.6 - i * 0.5;
    m.scale.x = 1;
    g.add(m);
  }

  g.scale.x = q;
  g.visible = false;
  return g;
});

export const slashMaterial = new THREE.MeshBasicMaterial({
  color: '#fff6d8',
  transparent: true,
  opacity: 0,
  side: THREE.DoubleSide,
  depthWrite: false,
});

export const slashMesh = new THREE.Mesh(
  new THREE.RingGeometry(0.75, 1.55, 28, 1, -0.2, 2.6),
  slashMaterial,
);
slashMesh.rotation.x = -Math.PI / 2;
slashMesh.position.y = 1.02;
heroMesh.add(slashMesh);
export const heroMaterials = new Set();

heroMesh.traverse((o) => {
  if (o.isMesh && o !== slashMesh && o.material !== wingMaterial) {
    const n = ownMaterial(o.material);
    o.material = n;
  }
});

function ownMaterial(material) {
  for (const q of heroMaterials) {
    if (q.userData.src === material || q === material) {
      return q;
    }
  }

  if (Object.values(HERO_MATERIALS).includes(material)) {
    heroMaterials.add(material);
    return material;
  }

  const clone = material.clone();
  clone.onBeforeCompile = material.onBeforeCompile;
  clone.userData = {
    src: material,
  };
  heroMaterials.add(clone);
  return clone;
}
