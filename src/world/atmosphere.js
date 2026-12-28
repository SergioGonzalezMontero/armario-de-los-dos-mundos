/**
 * Niebla, tumbas, ojos lejanos, rocas a la deriva y polvo.
 */
import * as THREE from 'three';
import { random } from '../core/random.js';
import { MATERIALS, dualColors } from '../render/materials.js';
import { GEOMETRIES, addMesh, createRockGeometry } from '../render/primitives.js';
import { darkGroup, lightGroup, scene, sharedGroup } from '../render/scene.js';
import { glowTexture } from '../render/textures.js';
import { addBrazier, addGrave } from './props.js';
import { drifters } from './registry.js';

/* Niebla en jirones */
const mistTexture = (() => {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const q = c.getContext('2d');
  for (let i = 0; i < 70; i++) {
    const a = random(45, 211);
    const b = random(40, 88);
    const s = random(14, 40);
    const g = q.createRadialGradient(a, b, 0, a, b, s);
    g.addColorStop(0, 'rgba(255,255,255,.16)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    q.fillStyle = g;
    q.fillRect(0, 0, 256, 128);
  }

  return new THREE.CanvasTexture(c);
})();

const lightFog = new THREE.Color('#9a8372');
const darkFog = new THREE.Color('#31494c');
const mists = [];

function addMist(group, color, x, y, z, width, height, opacity) {
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: mistTexture,
      color: color,
      transparent: true,
      opacity: opacity,
      depthWrite: false,
      fog: false,
    }),
  );
  sprite.position.set(x, y, z);
  sprite.scale.set(width, height, 1);
  sprite.userData.dyn = 1;
  group.add(sprite);
  mists.push(sprite);
  return sprite;
}

for (const [d, y] of [
  [2, 0.3],
  [12, 0.3],
  [26, 0.3],
  [33, 0.3],
  [44, 0.3],
  [57, 3],
  [75, 3.3],
  [91, 3.9],
  [98, 3.9],
  [107, 0.2],
  [117, 0.2],
  [126, 3.9],
  [137, 9.3],
  [146, 9.3],
  [153, 9.3],
  [169, 9.4],
  [177, 9.4],
]) {
  for (const q of [-1, 1]) {
    addMist(
      darkGroup,
      darkFog,
      q * random(1.5, 5),
      y + 0.35,
      -d,
      random(6, 9),
      random(1.3, 2),
      0.3,
    );
    addMist(
      lightGroup,
      lightFog,
      q * random(3, 6),
      y + 0.2,
      -d,
      random(6, 9),
      random(1, 1.6),
      0.16,
    );
  }
}

for (const [x, d, y] of [
  [-4.6, -1.5, 0],
  [-3.7, -3.4, 0],
  [4.7, 9.9 + 0.6, 0],
  [-5.2, 27, 0],
  [5.2, 31.9, 0],
  [-5, 33, 0],
  [4.6, 42, 0],
  [4.7, 48, 0],
  [-4.6, 55, 2.7],
  [4.6, 55.6, 2.7],
  [4.6, 58, 2.7],
  [-4.7, 96, 3.6],
  [4.8, 95.6, 3.6],
  [4.6, 122.6, 3.6],
  [-4.6, 130, 3.6],
  [4.8, 135, 9],
  [-5, 139, 9],
  [-5.6, 171, 9],
  [5.6, 172.5, 9],
  [-5.7, 174.6, 9],
  [5.7, 175.4, 9],
  [4.9, 181, 9],
  [-4.4, 181.2, 9],
]) {
  addGrave(x, d, y);
}

for (const [d, y] of [
  [9, 3.1],
  [31, 3.1],
  [94, 6.7],
]) {
  for (const q of [-1.5, -2.6, 1.7, 2.9]) {
    const n = Math.floor(random(4, 9));
    for (let i = 0; i < n; i++) {
      addMesh(
        sharedGroup,
        new THREE.TorusGeometry(0.055, 0.016, 5, 9),
        MATERIALS.iron,
        q,
        y - 0.1 - i * 0.095,
        -d + 0.5,
        1,
        1.25,
        1,
        [0, (i % 2) * 1.57, 0],
      );
    }
  }
}

/* Ojos que observan desde lejos */
export const watchers = [];

for (let i = 0; i < 22; i++) {
  const q = i % 2 ? 1 : -1;
  const g = new THREE.Group();
  g.position.set(
    q * random(8.5, 17),
    random(-1, 4) + (i > 13 ? 8 : i > 8 ? 3.5 : 0),
    -(i * 8.2 + random(0, 6)),
  );
  darkGroup.add(g);
  const m = new THREE.MeshBasicMaterial({
    color: '#ff9a4a',
    fog: false,
  });
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(GEOMETRIES.ball, m);
    e.position.x = s * 0.13;
    e.scale.set(0.055, 0.022, 0.02);
    e.rotation.z = s * 0.35;
    g.add(e);
  }

  watchers.push({
    g,
    o: random(0, 9),
  });
}

addBrazier(-4.4, 0, 30);
addBrazier(-4.7, 2.7, 53.4);
addBrazier(4.6, 3.6, 97.4);
addBrazier(4.6, -0.4, 113);
addBrazier(-4.4, 9, 150.8);
addBrazier(-5.3, 9, 169);
addBrazier(5.3, 9, 169);

/* Fondo: nubes en la luz, rocas a la deriva en las tinieblas */
for (let i = 0; i < 46; i++) {
  const d = i * 4.6 - 14;
  const q = i % 2 ? 1 : -1;
  const X = q * random(15, 34);
  const Y = random(-11, 5) + Math.max(0, d - 115) * 0.12;
  const s = random(1.2, 2.6);
  for (const [g, c, o] of [
    [lightGroup, lightFog, 0.34],
    [darkGroup, darkFog, 0.3],
  ]) {
    const m = addMist(
      g,
      c,
      X * random(0.5, 1),
      Y + random(-3, 1),
      -d,
      random(14, 26),
      random(5, 9),
      o,
    );
    drifters.push({
      o: m,
      v: 0.1,
      x: m.position.x,
    });
  }

  const k = addMesh(
    sharedGroup,
    createRockGeometry(s * 1.8, s * 2.6, s * 1.8),
    MATERIALS.dirt2,
    X * 0.9,
    Y,
    -d,
    1,
    1,
    1,
    [random(0, 3), random(0, 3), 0],
  );
  k.castShadow = false;
  k.userData.dyn = 1;
  drifters.push({
    o: k,
    r: 0.08,
  });
}

/* Mota de polvo o ceniza */
export const dust = new THREE.Points(
  new THREE.BufferGeometry(),
  new THREE.PointsMaterial({
    map: glowTexture,
    size: 0.11,
    depthWrite: false,
    transparent: true,
    opacity: 0.75,
  }),
);

{
  const a = [];
  for (let i = 0; i < 260; i++) {
    a.push(random(-14, 14), random(-5, 9), random(-16, 10));
  }

  dust.geometry.setAttribute('position', new THREE.Float32BufferAttribute(a, 3));
  dust.frustumCulled = false;
  scene.add(dust);
  dualColors.push([dust.material.color, new THREE.Color('#fff8e0'), new THREE.Color('#63e6cf')]);
}
