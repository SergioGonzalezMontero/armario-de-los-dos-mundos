/**
 * Piezas del escenario: islas, muros, armarios, plataformas y luciérnagas.
 */
import * as THREE from 'three';
import { random } from '../core/random.js';
import { MATERIALS, dualColors, paintMaterial } from '../render/materials.js';
import {
  GEOMETRIES,
  addMesh,
  createRockGeometry,
  mergeStaticMeshes,
} from '../render/primitives.js';
import { darkGroup, groupFor, sharedGroup } from '../render/scene.js';
import { addSolid, closets, fireflies, movers, occluders } from './registry.js';
import { addLawn } from './vegetation.js';

export function addIsland(x, start, end, width, top = 0, worldId = null, bare) {
  const depth = end - start;
  const center = (start + end) / 2;
  const group = groupFor(worldId);
  addSolid(x, top - 1.2, center, width, 1.2, depth, worldId);
  addMesh(
    group,
    'box',
    bare ? MATERIALS.stone : MATERIALS.grass,
    x,
    top - 0.2,
    -center,
    width,
    0.4,
    depth,
  );
  addMesh(
    group,
    'box',
    bare ? MATERIALS.stone2 : MATERIALS.dirt,
    x,
    top - 0.65,
    -center,
    width - 0.16,
    0.6,
    depth - 0.16,
  );
  const rockHeight = 3 + Math.min(width, depth) * 0.35;
  addMesh(
    group,
    createRockGeometry(width - 0.3, rockHeight, depth - 0.3),
    MATERIALS.dirt2,
    x,
    top - 0.9 - rockHeight / 2,
    -center,
  );
  if (!bare) {
    addLawn(x, start, end, width, top);
  }

  if (!bare) {
    for (let i = 0; i < width * depth * 0.16; i++) {
      const X = x + random(-0.46, 0.46) * width;
      const Z = -center + random(-0.47, 0.47) * depth;
      if (Math.abs(X) < 1.5) {
        continue;
      }

      if (random() < 0.35) {
        addMesh(
          sharedGroup,
          'ico',
          MATERIALS.stone2,
          X,
          top + 0.02,
          Z,
          random(0.08, 0.24),
          random(0.05, 0.13),
          random(0.08, 0.2),
          [0, random(0, 3), 0],
        );
      } else if (random() < 0.4) {
        const q = random(0.05, 0.11);
        addMesh(darkGroup, 'cyl', MATERIALS.cream, X, top + q, Z, q * 0.3, q * 2, q * 0.3);
        addMesh(darkGroup, 'ball', MATERIALS.cyan, X, top + q * 2, Z, q, q * 0.6, q);
      }
    }
  }
}

/**
 * Colisión de un escalón entre dos alturas del nivel.
 * Las islas solo chocan en su capa superior; cuando se puede llegar a su base, hace falta cerrarla.
 */
export function addCliffFace(start, end, width, bottom, top) {
  addSolid(0, bottom, (start + end) / 2, width, top - bottom, end - start);
}

/**
 * Prolonga una pared con colisión invisible sobre el vacío y por encima.
 * Evita rodearla o saltarla sin resolver el puzle. Solo frena al personaje: la cámara
 * y las flechas la ignoran.
 */
export function addBarrier(distance, halfWidth, bottom, height, worldId = null) {
  const reach = 10;
  const above = 9;
  const options = { barrier: true };
  for (const side of [-1, 1]) {
    const x = side * (halfWidth + reach / 2);
    addSolid(x, bottom - 3, distance, reach, height + above + 3, 0.7, worldId, options);
  }

  addSolid(0, bottom + height, distance, halfWidth * 2, above, 0.7, worldId, options);
}

/** Saliente de roca que sostiene lo que sobresale de la isla. */
export function addLedge(group, distance, islandHalfWidth, halfWidth, top) {
  const width = halfWidth - islandHalfWidth;
  for (const side of [-1, 1]) {
    const x = side * (islandHalfWidth + width / 2);
    addMesh(group, 'box', MATERIALS.dirt, x, top - 0.35, -distance, width, 0.7, 1.1);
    addMesh(
      group,
      'box',
      MATERIALS.dirt2,
      x - side * 0.25,
      top - 1,
      -distance,
      width * 0.6,
      0.7,
      0.8,
    );
  }
}

export function addWall(distance, halfWidth, top, gap = 1.1, height = 3.1, openingHeight = height) {
  const sideWidth = halfWidth - gap;
  for (const q of [-1, 1]) {
    const x = q * (gap + sideWidth / 2);
    addSolid(x, top, distance, sideWidth, height, 0.7);
    const m = paintMaterial(MATERIALS.stone.clone(), 0.7, 2);
    dualColors.push([m.color, new THREE.Color('#8d857a'), new THREE.Color('#3a474b')]);
    addMesh(sharedGroup, 'box', m, x, top + height / 2, -distance, sideWidth, height, 0.7);
    addMesh(sharedGroup, 'box', m, x, top + height + 0.12, -distance, sideWidth + 0.2, 0.28, 0.95);
  }

  const lintelMaterial = paintMaterial(MATERIALS.stone2.clone(), 0.7, 2);
  dualColors.push([lintelMaterial.color, new THREE.Color('#716a60'), new THREE.Color('#2a363a')]);
  const lintelHeight = height - openingHeight + 0.6;
  addMesh(
    sharedGroup,
    'box',
    lintelMaterial,
    0,
    top + openingHeight + lintelHeight / 2,
    -distance,
    gap * 2 + (openingHeight < height ? 0.1 : 1),
    lintelHeight,
    1.05,
  );
  addSolid(0, top + openingHeight, distance, gap * 2, lintelHeight, 0.7);
  addBarrier(distance, halfWidth, top, height);
}

export function addDoorLeaf(parent, width, height) {
  /* hoja de puerta con tablones y herrajes; el eje está en x=0 */
  const group = new THREE.Group();
  parent.add(group);
  for (let i = 0; i < 3; i++) {
    addMesh(
      group,
      'box',
      i % 2 ? MATERIALS.wood2 : MATERIALS.wood,
      (width * (i + 0.5)) / 3,
      height / 2,
      0,
      width / 3 - 0.03,
      height,
      0.16,
    );
  }

  for (const y of [0.5, height - 0.5]) {
    addMesh(group, 'box', MATERIALS.iron, width / 2, y, 0.1, width * 0.94, 0.15, 0.06);
  }

  addMesh(group, 'ball', MATERIALS.gold, width * 0.84, height * 0.48, 0.16, 0.09);
  return group;
}

export function addCloset(x, distance, top) {
  const group = new THREE.Group();
  group.position.set(x, top, -distance);
  sharedGroup.add(group);
  addMesh(group, 'box', MATERIALS.arm, 0, 1.35, -0.48, 1.9, 2.6, 0.12);
  for (const q of [-1, 1]) {
    addMesh(group, 'box', MATERIALS.arm, q * 0.92, 1.35, 0, 0.12, 2.6, 1.06);
    addMesh(group, 'ball', MATERIALS.gold, q * 0.92, 0.06, 0.5, 0.08);
  }

  addMesh(group, 'box', MATERIALS.arm, 0, 0.1, 0, 1.9, 0.16, 1.06);
  addMesh(group, 'box', MATERIALS.arm, 0, 2.68, 0, 2.1, 0.18, 1.2);
  addMesh(group, 'box', MATERIALS.arm, 0, 2.86, 0, 1.4, 0.2, 1);
  addMesh(group, 'ball', MATERIALS.gold, 0, 3.05, 0, 0.1);
  /* lo que se ve dentro es el color del otro mundo */
  const glowMaterial = new THREE.MeshBasicMaterial({
    color: '#fff',
    fog: false,
  });
  dualColors.push([glowMaterial.color, new THREE.Color('#4fd8c8'), new THREE.Color('#ffb765')]);
  const back = new THREE.Mesh(GEOMETRIES.box, glowMaterial);
  back.position.set(0, 1.38, -0.38);
  back.scale.set(1.72, 2.44, 0.05);
  group.add(back);
  for (const [a, b, w, q] of [
    [0, 2.6, 1.84, 0.03],
    [-0.95, 1.4, 0.03, 2.4],
    [0.95, 1.4, 0.03, 2.4],
  ]) {
    const m = new THREE.Mesh(GEOMETRIES.box, glowMaterial);
    m.position.set(a, b, 0.56);
    m.scale.set(w, q, 0.03);
    m.userData.dyn = 1;
    group.add(m);
  }

  for (const q of [-1, 1]) {
    addMesh(group, 'cone', MATERIALS.arm, q * 0.8, 3.1, 0, 0.12, 0.5, 0.12);
  }

  const doors = [-1, 1].map((q) => {
    const p = new THREE.Group();
    p.position.set(q * 0.86, 0.2, 0.5);
    group.add(p);
    addMesh(p, 'box', MATERIALS.arm, -q * 0.43, 1.18, 0, 0.83, 2.36, 0.09);
    addMesh(p, 'box', MATERIALS.arm2, -q * 0.43, 1.72, 0.06, 0.55, 0.9, 0.04);
    addMesh(p, 'box', MATERIALS.arm2, -q * 0.43, 0.6, 0.06, 0.55, 0.85, 0.04);
    addMesh(p, 'ball', MATERIALS.gold, -q * 0.75, 1.12, 0.1, 0.07);
    return p;
  });
  occluders.push([group, x - 1.3, x + 1.3, -distance, top + 3.1]);
  addSolid(x, top, distance, 1.9, 2.8, 1.06);
  closets.push({
    x,
    y: top,
    z: -distance,
    face: -distance + 0.53,
    doors,
    open: 0,
  });
  mergeStaticMeshes(group);
}

export function addPlatform(x, y, distance, width, depth, worldId, motion) {
  const group = new THREE.Group();
  groupFor(worldId).add(group);
  const material = worldId === 'b' ? MATERIALS.slab : MATERIALS.stone;
  addMesh(group, 'box', material, 0, -0.17, 0, width, 0.34, depth);
  addMesh(
    group,
    'box',
    worldId === 'b' ? MATERIALS.stone2 : MATERIALS.wood,
    0,
    -0.45,
    0,
    width * 0.7,
    0.26,
    depth * 0.7,
  );
  addMesh(group, 'cone', MATERIALS.dirt2, 0, -0.95, 0, width * 0.3, 0.8, depth * 0.3, [
    Math.PI,
    0,
    0,
  ]);
  const box = addSolid(x, y - 0.6, distance, width, 0.6, depth, worldId);
  Object.assign(box, {
    mesh: group,
    bx: x,
    by: box.y,
    bz: -distance,
    mv: motion,
    dx: 0,
    dy: 0,
    dz: 0,
  });
  group.position.set(x, y, -distance);
  movers.push(box);
  return box;
}

export function addFirefly(x, y, distance, worldId = null) {
  const group = new THREE.Group();
  groupFor(worldId).add(group);
  addMesh(group, 'ico', MATERIALS.fly, 0, 0, 0, 0.1).castShadow = false;
  const glowMesh = new THREE.Mesh(GEOMETRIES.ball, haloMaterial);
  glowMesh.scale.setScalar(0.24);
  group.add(glowMesh);
  group.position.set(x, y, -distance);
  fireflies.push({
    g: group,
    x,
    y,
    z: -distance,
    w: worldId,
    got: false,
  });
}

const haloMaterial = new THREE.MeshBasicMaterial({
  color: '#ffd666',
  transparent: true,
  opacity: 0.25,
  depthWrite: false,
});
