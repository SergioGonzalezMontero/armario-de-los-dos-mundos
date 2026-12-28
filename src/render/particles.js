/**
 * Chispas: un grupo fijo de partículas que se recicla.
 */
import * as THREE from 'three';
import { scene } from './scene.js';
import { glowTexture } from './textures.js';

/* Chispas */
const SPARK_COUNT = 160;

const sparks = {
  p: new Float32Array(SPARK_COUNT * 3),
  c: new Float32Array(SPARK_COUNT * 3),
  v: [],
  n: 0,
};

const sparkPoints = new THREE.Points(
  new THREE.BufferGeometry(),
  new THREE.PointsMaterial({
    map: glowTexture,
    size: 0.24,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
  }),
);

sparkPoints.geometry.setAttribute('position', new THREE.BufferAttribute(sparks.p, 3));
sparkPoints.geometry.setAttribute('color', new THREE.BufferAttribute(sparks.c, 3));
sparkPoints.frustumCulled = false;
scene.add(sparkPoints);

for (let i = 0; i < SPARK_COUNT; i++) {
  sparks.p[i * 3 + 1] = -999;
  sparks.v.push([0, 0, 0, 0]);
}

export function burst(x, y, z, color, count = 14, speed = 3.4) {
  const tint = new THREE.Color(color);
  for (let i = 0; i < count; i++) {
    const j = (sparks.n = (sparks.n + 1) % SPARK_COUNT);
    const a = Math.random() * 6.283;
    const u = Math.random();
    sparks.p.set([x, y, z], j * 3);
    sparks.c.set([tint.r * 1.6, tint.g * 1.6, tint.b * 1.6], j * 3);
    sparks.v[j] = [
      Math.cos(a) * speed * u,
      Math.random() * speed,
      Math.sin(a) * speed * u,
      0.5 + Math.random() * 0.4,
    ];
  }

  sparkPoints.geometry.attributes.color.needsUpdate = true;
}

export function animateSparks(dt) {
  {
    const P = sparks.p;
    for (let i = 0; i < SPARK_COUNT; i++) {
      const q = sparks.v[i];
      if (q[3] <= 0) {
        continue;
      }

      q[3] -= dt;
      if (q[3] <= 0) {
        P[i * 3 + 1] = -999;
        continue;
      }

      q[1] -= 7 * dt;
      P[i * 3] += q[0] * dt;
      P[i * 3 + 1] += q[1] * dt;
      P[i * 3 + 2] += q[2] * dt;
    }

    sparkPoints.geometry.attributes.position.needsUpdate = true;
  }
}
