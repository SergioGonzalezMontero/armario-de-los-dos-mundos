/**
 * Montaje del nivel, de la puerta al farol. El orden importa (generador con semilla).
 */
import * as THREE from 'three';
import { random } from '../core/random.js';
import { state } from '../core/state.js';
import { MATERIALS, dualMaterial, smoothMaterial } from '../render/materials.js';
import { GEOMETRIES, addMesh } from '../render/primitives.js';
import { darkGroup, lightGroup, scene, sharedGroup } from '../render/scene.js';
import {
  addBarrier,
  addCliffFace,
  addCloset,
  addDoorLeaf,
  addFirefly,
  addIsland,
  addLedge,
  addPlatform,
  addWall,
} from './builders.js';
import { addAltar, addChest, addPickup, addTarget } from './props.js';
import { addSolid, lawns, occluders } from './registry.js';
import { addHedge, addLeaves, addTree, ivyMaterial } from './vegetation.js';
import { waterMaterial } from './water.js';

/* Isla 1: la puerta */
addIsland(0, -5, 14, 11);

addWall(9, 7, 0);
addLedge(sharedGroup, 9, 5.5, 7, 0);
addCloset(3.4, 4, 0);
addCloset(-3.4, 12.6, 0);
addSolid(0, 0, 9, 2.2, 3.1, 0.5, 'a');

{
  const g = new THREE.Group();
  occluders.push([g, -1.5, 1.5, -9, 3.1]);
  g.position.set(-1.1, 0, -9);
  lightGroup.add(g);
  addDoorLeaf(g, 1.08, 3.05);
  const h = new THREE.Group();
  h.position.set(1.1, 0, 0);
  h.scale.x = -1;
  g.add(h);
  h.position.x = 2.2;
  addDoorLeaf(h, 1.08, 3.05);
  const k = new THREE.Group();
  k.position.set(-1.1, 0, -9);
  darkGroup.add(k);
  addDoorLeaf(k, 1.08, 3.05).rotation.y = 1.9;
  const j = new THREE.Group();
  j.position.set(1.1, 0, -9);
  j.scale.x = -1;
  darkGroup.add(j);
  addDoorLeaf(j, 1.08, 3.05).rotation.y = 1.6;
}

addTree(-4.1, 1.5, 0, 1.15);
addTree(4.5, -2.6, 0, 0.9);
addTree(4.2, 11.8, 0, 0.8);
addTree(-4.5, 7, 0, 0.75);

/* Puente: solo en la luz */
addSolid(0, -0.4, 17.5, 2, 0.4, 7.2, 'a');

for (let i = 0; i < 14; i++) {
  addMesh(
    lightGroup,
    'box',
    i % 2 ? MATERIALS.wood : MATERIALS.wood2,
    0,
    -0.1,
    -14.25 - i * 0.5,
    2,
    0.18,
    0.44,
    [0, random(-0.04, 0.04), 0],
  );
}

for (const q of [-1, 1]) {
  for (const d of [14, 17.5, 21]) {
    addMesh(lightGroup, 'cyl', MATERIALS.wood2, q * 1.05, 0.35, -d, 0.08, 1.1, 0.08);
  }

  addMesh(lightGroup, 'cyl', MATERIALS.cream, q * 1.05, 0.75, -17.5, 0.035, 7, 0.035, [
    Math.PI / 2,
    0,
    0,
  ]);
  for (const d of [14.1, 20.9]) {
    addMesh(darkGroup, 'cyl', MATERIALS.wood2, q * 1.05, 0.1, -d, 0.08, 0.7, 0.08, [
      q * 0.3,
      0,
      0.2,
    ]);
  }
}

for (let i = 0; i < 4; i++) {
  addMesh(
    darkGroup,
    'box',
    MATERIALS.wood2,
    random(-1, 1),
    -2 - i * 0.8,
    -15.5 - i * 1.3,
    1.6,
    0.16,
    0.4,
    [random(-1, 1), random(-1, 1), random(-1, 1)],
  );
}

/* Isla 2: la llave */
addIsland(0, 21, 35, 12);

addWall(31, 7.5, 0);
addLedge(sharedGroup, 31, 6, 7.5, 0);
addCloset(4, 26.5, 0);
addTree(-4.8, 23, 0, 0.9);
addTree(5, 33.2, 0, 0.8);
addTree(-4.8, 29, 0, 0.7);
addPlatform(-8.7, 0, 26, 2.1, 2.1, 'b');
addPlatform(-12.2, 0.3, 26, 2.1, 2.1, 'b', (t) => [0, 0, Math.sin(t * 1.1) * 1.5]);
addIsland(-17, 23.5, 28.5, 5, 0.5);
addTree(-18.6, 27.4, 0.5, 0.8);
export const gate = addSolid(0, 0, 31, 2.2, 3.1, 0.5, 'a');
export const gateMesh = new THREE.Group();
gateMesh.position.set(-1.1, 0, -31);
lightGroup.add(gateMesh);
occluders.push([gateMesh, -1.5, 1.5, -31, 3.1]);

for (let i = 0; i < 7; i++) {
  addMesh(gateMesh, 'cyl', MATERIALS.iron, 0.16 + i * 0.313, 1.5, 0, 0.05, 3, 0.05);
}

for (const y of [0.4, 1.5, 2.7]) {
  addMesh(gateMesh, 'box', MATERIALS.iron, 1.1, y, 0, 2.2, 0.11, 0.12);
}

addMesh(gateMesh, 'box', MATERIALS.gold, 1.1, 1.45, 0.16, 0.46, 0.4, 0.16);
addMesh(gateMesh, new THREE.TorusGeometry(0.15, 0.045, 8, 16), MATERIALS.iron, 1.1, 1.7, 0.16);
addSolid(0, 0, 31, 2.2, 3.1, 0.6, 'b');

for (let i = 0; i < 15; i++) {
  addMesh(
    darkGroup,
    new THREE.TorusGeometry(random(0.4, 0.8), 0.07, 6, 14, random(2.5, 5)),
    MATERIALS.thorn,
    random(-0.7, 0.7),
    random(0.3, 2.7),
    -31 + random(-0.2, 0.3),
    1,
    1,
    1,
    [random(-0.6, 0.6), random(-0.6, 0.6), random(0, 6)],
  );
}

for (let i = 0; i < 9; i++) {
  addMesh(
    darkGroup,
    'cone',
    MATERIALS.red,
    random(-0.9, 0.9),
    random(0.3, 2.8),
    -30.6,
    0.06,
    0.22,
    0.06,
    [1.3, 0, random(-1, 1)],
  );
}

export const key = new THREE.Group();
key.position.set(-17, 1.5, -26);
sharedGroup.add(key);
addMesh(key, new THREE.TorusGeometry(0.2, 0.065, 8, 18), MATERIALS.gold, 0, 0.25, 0);
addMesh(key, 'cyl', MATERIALS.gold, 0, -0.18, 0, 0.06, 0.55, 0.06);
addMesh(key, 'box', MATERIALS.gold, 0.12, -0.36, 0, 0.22, 0.08, 0.08);
addMesh(key, 'box', MATERIALS.gold, 0.1, -0.2, 0, 0.16, 0.08, 0.08);

/* Isla 3: la caja y el seto */
addIsland(0, 37.4, 51, 11);

addIsland(0, 51, 62.5, 11, 2.7);
addCliffFace(51, 62.5, 11, 0, 2.7);
addCloset(-3.6, 43, 0);
addTree(4.5, 39.4, 0, 0.85);
addTree(-4.6, 39, 0, 0.7);
addMesh(sharedGroup, 'box', MATERIALS.stone2, 0, 1.25, -50.97, 11.02, 2.3, 0.1);
addSolid(0, 2.7, 51.7, 11, 2.2, 1.4, 'a');
addHedge(-6.9, 6.9, 2.7, 4.75, 51.7, 1700);
addMesh(lightGroup, 'box', MATERIALS.hedge, 0, 3.6, -51.7, 13.6, 1.8, 1);
addLedge(lightGroup, 51.7, 5.5, 7, 2.7);
addBarrier(51.7, 5.5, 2.7, 2.2, 'a');

for (let i = 0; i < 16; i++) {
  addMesh(
    darkGroup,
    'cyl',
    MATERIALS.bark,
    -5 + i * 0.66,
    2.95,
    -51.7 + random(-0.3, 0.3),
    0.035,
    random(0.4, 0.8),
    0.035,
    [random(-0.4, 0.4), 0, random(-0.6, 0.6)],
  );
}

export const crate = addSolid(2, 0, 45.5, 1.5, 1.4, 1.5, null, {
  crate: true,
});

export const crateMesh = new THREE.Group();
sharedGroup.add(crateMesh);
addMesh(crateMesh, 'box', dualMaterial('#8a623c', '#4a5a5e'), 0, 0, 0, 1.42, 1.32, 1.42);

for (const a of [-1, 1]) {
  for (const b of [-1, 1]) {
    const m = dualMaterial('#5e3e26', '#323f43');
    addMesh(crateMesh, 'box', m, a * 0.66, 0, b * 0.66, 0.2, 1.4, 0.2);
    addMesh(crateMesh, 'box', m, 0, a * 0.62, b * 0.68, 1.5, 0.18, 0.16);
    addMesh(crateMesh, 'box', m, a * 0.68, b * 0.62, 0, 0.16, 0.18, 1.5);
  }
}

addCloset(3.3, 60.6, 2.7);
addTree(-4.4, 60.6, 2.7, 0.8);

/* Plataformas repartidas */
addPlatform(0, 2.7, 65, 2.3, 2.3, 'a', (t) => [Math.sin(t * 0.9) * 1.6, 0, 0]);

addPlatform(0, 3, 69, 2.3, 2.3, 'a', (t) => [-Math.sin(t * 0.9) * 1.6, 0, 0]);
addIsland(0, 71.7, 78, 7, 3);
addCloset(-2, 76.4, 3);
addTree(2.7, 76.8, 3, 0.65);
addPlatform(0, 3.1, 80.6, 2.2, 2.2, 'b', (t) => [0, Math.sin(t) * 0.45, 0]);
addPlatform(0, 3.6, 84.4, 2.2, 2.2, 'b', (t) => [
  Math.sin(t * 1.1) * 1.7 * state.hiddenPlatformRise,
  /* dormida queda por debajo del límite de caída: nadie puede quedarse atrapado encima */
  (state.hiddenPlatformRise - 1) * 14,
  0,
]);

/* Isla del hacha: la barricada */
addIsland(0, 87, 101, 11, 3.6);
addCliffFace(87, 101, 11, -0.4, 3.6);

addWall(94, 7, 3.6);
addLedge(sharedGroup, 94, 5.5, 7, 3.6);
addTree(-4.4, 91.8, 3.6, 0.9);
addTree(4.5, 88.6, 3.6, 0.75);
export const barricade = addSolid(0, 3.6, 94, 2.2, 3.1, 0.5);
export const barricadeMesh = new THREE.Group();
barricadeMesh.position.set(0, 3.6, -94);
sharedGroup.add(barricadeMesh);

for (let i = 0; i < 6; i++) {
  addMesh(
    barricadeMesh,
    'box',
    i % 2 ? MATERIALS.wood : MATERIALS.wood2,
    -0.9 + i * 0.36,
    1.5,
    random(-0.05, 0.05),
    0.33,
    random(2.7, 3),
    0.14,
    [0, 0, random(-0.05, 0.05)],
  );
}

for (const q of [-1, 1]) {
  addMesh(barricadeMesh, 'box', MATERIALS.wood2, 0, 1.5, 0.16, 2.9, 0.3, 0.12, [0, 0, q * 0.75]);
}

occluders.push([barricadeMesh, -1.5, 1.5, -94, 6.8]);

/* El lago: lleno en la luz, seco en las tinieblas */
addCloset(3.9, 99.6, 3.6);

addIsland(0, 101, 121, 13, -0.4);

for (const q of [-1, 1]) {
  addSolid(q * 6, -0.4, 111, 1, 4, 20);
  addMesh(sharedGroup, 'box', MATERIALS.stone2, q * 6, 1.55, -111, 1, 3.9, 20);
  addMesh(sharedGroup, 'box', MATERIALS.grass, q * 6, 3.5, -111, 1.05, 0.24, 20);
}

for (let i = 0; i < 8; i++) {
  const y = 3.1 - i * 0.5;
  addSolid(-3.6, -0.4, 101.3 + i * 0.6, 3, y + 0.4, 0.6);
  addMesh(
    sharedGroup,
    'box',
    i % 2 ? MATERIALS.stone : MATERIALS.stone2,
    -3.6,
    (y - 0.4) / 2,
    -101.3 - i * 0.6,
    3,
    y + 0.4,
    0.6,
  );
}

addMesh(sharedGroup, 'box', MATERIALS.stone2, 0, 1.55, -101.04, 11, 3.9, 0.1);
/* Más ancho que el lago y más alto que un doble salto: solo se pasa por el arco. */
addWall(111, 8, -0.4, 1.1, 8.8, 2.3);
addLedge(sharedGroup, 111, 6.5, 8, -0.4);
addCloset(2.6, 117, -0.4);

{
  const m = new THREE.Mesh(new THREE.PlaneGeometry(11, 20), waterMaterial);
  m.rotation.x = -Math.PI / 2;
  m.position.set(0, 3.15, -111);
  m.userData.dyn = 1;
  lightGroup.add(m);
  for (let i = 0; i < 9; i++) {
    const q = random(0.25, 0.42);
    addMesh(
      lightGroup,
      'cyl',
      MATERIALS.hedge,
      random(1.5, 5) * (i % 2 ? 1 : -1),
      3.17,
      -random(103, 120),
      q,
      0.04,
      q,
    );
  }
}

/* El acantilado: la hiedra solo vive en la luz */
addIsland(0, 121, 131, 11, 3.6);
addCliffFace(121, 131, 11, -0.4, 3.6);

addTree(-4.3, 124, 3.6, 0.85);
addTree(4.4, 129, 3.6, 0.9);
const cliff = addSolid(0, 3.6, 143, 11, 5.4, 24);
cliff.climb = true;
addIsland(0, 131, 155, 11, 9);
addMesh(sharedGroup, 'box', MATERIALS.stone2, 0, 6.15, -131.0, 11.03, 5.1, 0.12);
lawns.push([
  addLeaves(lightGroup, ivyMaterial, 1100, () => [
    random(-1.55, 1.55),
    random(3.6, 9.1),
    -130.86 + random(-0.04, 0.08),
    0,
    0.35,
    1,
    random(0.13, 0.25),
  ]),
  -131,
  -131,
]);

for (const q of [-1.1, -0.3, 0.5, 1.2]) {
  addMesh(lightGroup, 'cyl', MATERIALS.wood2, q, 6.3, -130.9, 0.05, 5.4, 0.05, [0, 0, q * 0.04]);
}

for (const q of [-1.1, -0.3, 0.5, 1.2]) {
  addMesh(darkGroup, 'cyl', MATERIALS.bark, q, 7.4, -130.9, 0.035, random(1.5, 3), 0.035, [
    0,
    0,
    q * 0.06,
  ]);
}

addCloset(-3.6, 136.5, 9);
addTree(4.4, 137.4, 9, 0.7);

/* El corredor del vigilante */
addSolid(0, 9, 141, 11, 4.8, 1.4, 'a');

addHedge(-6.9, 6.9, 9, 13.6, 141, 2900);
addMesh(lightGroup, 'box', MATERIALS.hedge, 0, 11.3, -141, 13.6, 4.4, 1);
addLedge(lightGroup, 141, 5.5, 7, 9);
addBarrier(141, 5.5, 9, 4.8, 'a');

for (const q of [-1, 1]) {
  for (let i = 0; i < 4; i++) {
    addMesh(sharedGroup, 'box', MATERIALS.stone, q * 4.9, 10.4, -141.5 - i * 2.6, 0.7, 2.8, 0.7);
    addMesh(
      sharedGroup,
      'box',
      MATERIALS.stone2,
      q * 4.9,
      11.9,
      -141.5 - i * 2.6,
      0.95,
      0.25,
      0.95,
    );
    addSolid(q * 4.9, 9, 141.5 + i * 2.6, 0.7, 3, 0.7);
  }
}

export const watcherEye = new THREE.Group();
watcherEye.position.set(0, 12.4, -152.6);
darkGroup.add(watcherEye);
addSolid(3.9, 9, 152.6, 1.4, 3, 1.4, 'b');
addMesh(darkGroup, 'box', MATERIALS.stone2, 0, 13.9, -152.8, 9, 0.5, 0.9);

for (const q of [-1, 1]) {
  addMesh(darkGroup, 'box', MATERIALS.stone2, q * 4.2, 11.4, -152.8, 0.8, 4.8, 0.8);
}

addMesh(watcherEye, 'ball', MATERIALS.cream, 0, 0, 0, 0.95);
export const watcherIris = addMesh(
  watcherEye,
  'ball',
  smoothMaterial('#d93a2b', '#d93a2b', '#d93a2b'),
  0,
  0,
  0.6,
  0.5,
  0.5,
  0.45,
);
addMesh(watcherEye, 'ball', MATERIALS.ghost, 0, 0, 0.92, 0.2, 0.36, 0.16);

export const watcherBeam = new THREE.MeshBasicMaterial({
  color: '#ff5a3c',
  transparent: true,
  opacity: 0.16,
  depthWrite: false,
});

{
  const m = new THREE.Mesh(GEOMETRIES.box, watcherBeam);
  m.position.set(0, 9.05, -144.4);
  m.scale.set(8.9, 0.06, 8.6);
  m.userData.dyn = 1;
  darkGroup.add(m);
}

/* El vacío y el farol */
addIsland(0, 165.6, 182, 13, 9);

addTree(-5, 178, 9, 1.1);
addTree(5.2, 180, 9, 1.2);
addTree(-5.3, 168.5, 9, 0.8);
addMesh(sharedGroup, 'cyl', MATERIALS.stone2, 0, 9.2, -179, 1.1, 0.4, 1.1);
addMesh(sharedGroup, 'cyl', MATERIALS.iron, 0, 10.9, -179, 0.11, 3.2, 0.11);
addMesh(sharedGroup, 'cone', MATERIALS.iron, 0, 13.35, -179, 0.55, 0.45, 0.55);

export const bulbMaterial = new THREE.MeshBasicMaterial({
  color: '#31484c',
});

const bulb = new THREE.Mesh(GEOMETRIES.ball, bulbMaterial);
bulb.position.set(0, 12.8, -179);
bulb.scale.setScalar(0.38);
bulb.userData.dyn = 1;
sharedGroup.add(bulb);
export const beaconLight = new THREE.PointLight('#ffc46b', 0, 34, 1.2);
beaconLight.position.copy(bulb.position);
scene.add(beaconLight);

/* Armas por el camino */
addTarget('piedra', -10, 5, 74.6, 'a');

addPickup('espada', -2.6, 0, 5.6);
addPickup('hacha', 0, 3.6, 90.8);
addPickup('arco', 1.7, 3, 73.4);

/* Altares de habilidad */
addChest('botas1', 2.9, 0, 12.9);

addChest('guantes1', -3.4, 0, 33.6);
addChest('cuerpo1', -1.5, 2.7, 60.8);
addChest('casco1', 3.4, 3.6, 90.3);
addChest('botas2', -3.8, -0.4, 118.6);
addChest('cuerpo2', 3.6, 9, 133);
addChest('guantes2', 2.2, 9, 154);
addAltar('salto', 0, 0, 24.4, '#ffc93c');
addAltar('nadar', -0.6, 3.6, 97.4, '#39b8e8');
addAltar('escalar', 0, 3.6, 125, '#7ed957');
addAltar('invisible', 1.2, 9, 134.6, '#e8f6f4');
addAltar('volar', -2.4, 9, 153.6, '#ff9a4d');

/* Luciérnagas */
addFirefly(-4, 1, 10.8, 'b');

addFirefly(0, 1.2, 17.5, 'a');
addFirefly(-12.2, 1.6, 26, 'b');
addFirefly(4.7, 1, 28.8);
addFirefly(-4.3, 1, 48.6);
addFirefly(-4.2, 3.7, 57.8);
addFirefly(0, 4.4, 67, 'a');
addFirefly(0, 5.1, 82.5, 'b');
addFirefly(4.3, 4.6, 92.6);
addFirefly(-4.4, 0.7, 108.5, 'b');
addFirefly(4.3, 3.6, 106, 'a');
addFirefly(-4, 4.6, 128.6);
addFirefly(4, 10, 147, 'b');
addFirefly(0, 11.2, 160, 'b');
