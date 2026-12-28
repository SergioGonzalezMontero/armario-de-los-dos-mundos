/**
 * Reserva fija de círculos, ondas y orbes: se reciclan para no crear objetos en plena partida.
 */
import * as THREE from 'three';
import { GEOMETRIES } from '../render/primitives.js';
import { scene } from '../render/scene.js';
import { glowTexture } from '../render/textures.js';

/* Peligros: círculos que estallan, ondas que hay que saltar y orbes que persiguen */
const dangerColor = new THREE.Color('#ff4a1c');

export const zones = [];
export const rings = [];
export const orbs = [];

for (let i = 0; i < 14; i++) {
  const g = new THREE.Group();
  const a = new THREE.Mesh(
    new THREE.CircleGeometry(1, 36),
    new THREE.MeshBasicMaterial({
      color: dangerColor,
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
    }),
  );
  const b = new THREE.Mesh(
    new THREE.RingGeometry(0.955, 1, 44),
    new THREE.MeshBasicMaterial({
      color: dangerColor,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    }),
  );
  g.rotation.x = -Math.PI / 2;
  g.add(a, b);
  g.visible = false;
  scene.add(g);
  zones.push({
    g,
    a,
    on: false,
  });
}

for (let i = 0; i < 6; i++) {
  const g = new THREE.Group();
  const m = new THREE.MeshBasicMaterial({
    color: '#ff8a4a',
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.34, 64, 1, true), m));
  g.visible = false;
  scene.add(g);
  rings.push({
    g,
    m,
    on: false,
  });
}

for (let i = 0; i < 20; i++) {
  const g = new THREE.Group();
  g.add(
    new THREE.Mesh(
      GEOMETRIES.ball,
      new THREE.MeshBasicMaterial({
        color: '#d8fff6',
      }),
    ),
  );
  g.children[0].scale.setScalar(0.13);
  const h = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture,
      color: '#4fd8c4',
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  h.scale.setScalar(1.1);
  g.add(h);
  g.visible = false;
  scene.add(g);
  orbs.push({
    g,
    on: false,
  });
}

/**
 * Círculo de aviso que estalla al cumplirse el plazo.
 */
export const spawnZone = (x, z, y, radius, delay, damage) => {
  const slot = zones.find((zone) => !zone.on);
  if (slot) {
    Object.assign(slot, {
      on: true,
      x,
      z,
      y,
      r: radius,
      T: delay,
      t: 0,
      d: damage,
    });
  }
};

/**
 * Onda expansiva que hay que saltar.
 */
export const spawnRing = (x, z, y, damage, delay = 0) => {
  const slot = rings.find((ring) => !ring.on);
  if (slot) {
    Object.assign(slot, {
      on: true,
      x,
      z,
      y,
      t: -delay,
      d: damage,
      hit: false,
    });
  }
};

/**
 * Proyectil que puede perseguir al personaje.
 */
export const spawnOrb = (x, y, z, angle, speed, homing, damage) => {
  const slot = orbs.find((orb) => !orb.on);
  if (slot) {
    Object.assign(slot, {
      on: true,
      x,
      y,
      z,
      vx: Math.sin(angle) * speed,
      vz: Math.cos(angle) * speed,
      s: speed,
      homing: homing,
      d: damage,
      t: 0,
    });
  }
};

export function clearHazards() {
  for (const o of [...zones, ...rings, ...orbs]) {
    o.on = false;
    o.g.visible = false;
  }
}
