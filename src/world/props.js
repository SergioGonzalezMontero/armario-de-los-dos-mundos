/**
 * Objetos con los que se interactúa: armas, cofres, altares, dianas y braseros.
 */
import * as THREE from 'three';
import { random } from '../core/random.js';
import { MATERIALS, smoothMaterial } from '../render/materials.js';
import {
  GEOMETRIES,
  addMesh,
  addRod,
  createRockGeometry,
  mergeStaticMeshes,
} from '../render/primitives.js';
import { darkGroup, groupFor, scene, sharedGroup } from '../render/scene.js';
import { glowTexture } from '../render/textures.js';
import { addSolid } from './registry.js';

export function createSword() {
  const group = new THREE.Group();
  addMesh(group, 'cyl', MATERIALS.wood2, 0, 0.1, 0, 0.04, 0.24, 0.04);
  addMesh(group, 'ball', MATERIALS.gold, 0, -0.04, 0, 0.06);
  addMesh(group, 'box', MATERIALS.gold, 0, 0.24, 0, 0.34, 0.07, 0.1);
  addMesh(group, 'box', MATERIALS.steel, 0, 0.62, 0, 0.12, 0.72, 0.035);
  addMesh(group, 'cone', MATERIALS.steel, 0, 1.05, 0, 0.06, 0.16, 0.02);
  return group;
}

export function createAxe() {
  const group = new THREE.Group();
  addMesh(group, 'cyl', MATERIALS.wood, 0, 0.42, 0, 0.04, 0.95, 0.04);
  addMesh(group, 'box', MATERIALS.iron, 0, 0.78, 0, 0.14, 0.26, 0.12);
  const blade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.34, 0.06, 18, 1, false, 0.5, 2.15),
    MATERIALS.steel,
  );
  blade.rotation.x = Math.PI / 2;
  blade.position.set(0.02, 0.78, 0);
  blade.castShadow = true;
  group.add(blade);
  return group;
}

export function createBow() {
  const group = new THREE.Group();
  for (const q of [-1, 1]) {
    addRod(group, MATERIALS.wood, [0, 0, 0], [0.05, q * 0.28, 0], 0.024, 0.02, 6);
    addRod(group, MATERIALS.wood, [0.05, q * 0.28, 0], [-0.06, q * 0.52, 0], 0.02, 0.012, 6);
    addRod(group, MATERIALS.wood, [-0.06, q * 0.52, 0], [-0.02, q * 0.58, 0], 0.012, 0.008, 5);
    addRod(group, MATERIALS.cream, [-0.06, q * 0.52, 0], [-0.06, 0, 0], 0.003, 0.003, 4);
  }

  addMesh(group, 'cyl', MATERIALS.arm, 0, 0, 0, 0.032, 0.16, 0.032);
  return group;
}

export const targets = [];

export function addTarget(id, x, y, distance, worldId) {
  const group = new THREE.Group();
  group.position.set(x, y, -distance);
  group.rotation.y = 1.25;
  groupFor(worldId).add(group);
  addMesh(group, createRockGeometry(1.7, 3.4, 1.7), MATERIALS.dirt2, 0, -2.2, 0);
  addMesh(group, 'box', MATERIALS.stone2, 0, 0, 0, 1.3, 1.5, 0.5);
  addMesh(group, new THREE.TorusGeometry(0.42, 0.06, 8, 26), MATERIALS.iron, 0, 0.05, 0.28);
  const core = new THREE.Mesh(
    GEOMETRIES.ball,
    new THREE.MeshBasicMaterial({
      color: '#ff7a30',
    }),
  );
  core.position.set(0, 0.05, 0.28);
  core.scale.set(0.24, 0.24, 0.1);
  core.userData.dyn = 1;
  group.add(core);
  targets.push({
    id,
    x: x + 0.27,
    y: y + 0.05,
    z: -distance + 0.09,
    w: worldId,
    c: core,
    on: false,
  });
}

export const pickups = [];

export function addPickup(id, x, y, distance) {
  const group = new THREE.Group();
  group.position.set(x, y, -distance);
  sharedGroup.add(group);
  addMesh(group, 'ico', MATERIALS.stone2, 0, 0.12, 0, 0.5, 0.3, 0.45);
  const weapon = id === 'espada' ? createSword() : id === 'arco' ? createBow() : createAxe();
  weapon.position.y = 1.25;
  weapon.rotation.z = Math.PI;
  group.add(weapon);
  pickups.push({
    id,
    x,
    y,
    z: -distance,
    w: weapon,
  });
}

export const chests = [];

export function addChest(id, x, y, distance) {
  const group = new THREE.Group();
  group.position.set(x, y, -distance);
  sharedGroup.add(group);
  addMesh(group, 'box', MATERIALS.arm2, 0, 0.24, 0, 0.9, 0.46, 0.58);
  for (const q of [-0.34, 0.34]) {
    addMesh(group, 'box', MATERIALS.iron, q, 0.24, 0, 0.08, 0.49, 0.62);
  }

  const lid = new THREE.Group();
  lid.position.set(0, 0.47, -0.29);
  group.add(lid);
  addMesh(lid, 'box', MATERIALS.arm2, 0, 0.1, 0.29, 0.92, 0.22, 0.6);
  for (const q of [-0.34, 0.34]) {
    addMesh(lid, 'box', MATERIALS.iron, q, 0.1, 0.29, 0.085, 0.25, 0.64);
  }

  addMesh(lid, 'box', MATERIALS.gold, 0, 0.02, 0.6, 0.14, 0.16, 0.05);
  const glow = new THREE.Mesh(
    GEOMETRIES.box,
    new THREE.MeshBasicMaterial({
      color: '#ffcf7a',
    }),
  );
  glow.position.set(0, 0.45, 0);
  glow.scale.set(0.78, 0.02, 0.46);
  group.add(glow);
  mergeStaticMeshes(group);
  mergeStaticMeshes(lid);
  addSolid(x, y, distance, 0.9, 0.6, 0.58);
  chests.push({
    id,
    x,
    y,
    z: -distance,
    l: lid,
    w: glow,
  });
}

export const altars = [];

export function addAltar(id, x, y, distance, color) {
  const group = new THREE.Group();
  group.position.set(x, y, -distance);
  sharedGroup.add(group);
  addMesh(group, 'cyl', MATERIALS.rock, 0, 0.1, 0, 0.75, 0.2, 0.75);
  addMesh(group, 'cyl', MATERIALS.rock, 0, 0.4, 0, 0.4, 0.5, 0.4);
  addMesh(group, 'cyl', MATERIALS.rock, 0, 0.68, 0, 0.52, 0.12, 0.52);
  const gem = addMesh(group, 'ico', smoothMaterial(color, color, color), 0, 1.25, 0, 0.26);
  gem.userData.dyn = 1;
  const halo = new THREE.Mesh(
    GEOMETRIES.ball,
    new THREE.MeshBasicMaterial({
      color: color,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    }),
  );
  halo.position.y = 1.25;
  halo.scale.setScalar(0.5);
  halo.userData.dyn = 1;
  group.add(halo);
  mergeStaticMeshes(group);
  altars.push({
    id,
    x,
    y,
    z: -distance,
    o: gem,
    h: halo,
  });
}

/* Tumbas, cruces y cadenas */
export function addGrave(x, distance, y) {
  const a = random(-0.14, 0.14);
  const group = new THREE.Group();
  group.position.set(x, y, -distance);
  group.rotation.set(random(-0.12, 0.08), random(-0.4, 0.4), a);
  sharedGroup.add(group);
  if (random() < 0.5) {
    addMesh(group, 'box', MATERIALS.rock, 0, 0.4, 0, 0.55, 0.8, 0.13);
    addMesh(group, 'cyl', MATERIALS.rock, 0, 0.8, 0, 0.275, 0.13, 0.275, [Math.PI / 2, 0, 0]);
  } else {
    addMesh(group, 'box', MATERIALS.wood2, 0, 0.5, 0, 0.1, 1.1, 0.09);
    addMesh(group, 'box', MATERIALS.wood2, 0, 0.72, 0, 0.6, 0.1, 0.08, [0, 0, random(-0.15, 0.15)]);
  }

  addMesh(group, 'ico', MATERIALS.dirt, 0, 0, 0.5, 0.4, 0.12, 0.65);
  mergeStaticMeshes(group);
}

/* Braseros: devuelven cordura mientras arden */
export const braziers = [];

export function addBrazier(x, y, distance) {
  const group = new THREE.Group();
  group.position.set(x, y, -distance);
  darkGroup.add(group);
  for (let i = 0; i < 3; i++) {
    const a = i * 2.094;
    addRod(
      group,
      MATERIALS.iron,
      [Math.cos(a) * 0.34, 0, Math.sin(a) * 0.34],
      [Math.cos(a) * 0.16, 0.8, Math.sin(a) * 0.16],
      0.028,
      0.028,
      5,
    );
  }

  addMesh(
    group,
    new THREE.CylinderGeometry(0.36, 0.2, 0.26, 12, 1, true),
    MATERIALS.iron,
    0,
    0.9,
    0,
  );
  addMesh(group, 'cyl', MATERIALS.dirt2, 0, 0.86, 0, 0.3, 0.1, 0.3);
  mergeStaticMeshes(group);
  const flames = [0, 1, 2].map((i) => {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture,
        color: i ? '#ff8a2c' : '#ffd08a',
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      }),
    );
    s.position.y = 1.1 + i * 0.22;
    group.add(s);
    return s;
  });
  addSolid(x, y, distance, 0.5, 1, 0.5, 'b');
  braziers.push({
    x,
    y,
    z: -distance,
    f: flames,
    q: 1,
  });
}

export const brazierLight = new THREE.PointLight('#ff9440', 0, 9, 1.5);
scene.add(brazierLight);
