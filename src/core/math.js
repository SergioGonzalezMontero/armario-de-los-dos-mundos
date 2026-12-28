/**
 * Funciones matemáticas puras. No dependen del juego, así que se prueban solas.
 */
import * as THREE from 'three';

export const vec3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;

/**
 * Lleva un ángulo al intervalo (-π, π].
 */
export const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/**
 * Primer choque del segmento from→to con una caja alineada a los ejes (método de las bandas o "slab method").
 * Devuelve la fracción recorrida [0..1]; 1 significa que no hay choque.
 */
export function segmentBoxHit(from, to, minX, maxX, minY, maxY, minZ, maxZ) {
  let enter = 0;
  let exit = 1;
  for (const [o, q, l, g] of [
    [from.x, to.x, minX, maxX],
    [from.y, to.y, minY, maxY],
    [from.z, to.z, minZ, maxZ],
  ]) {
    const d = q - o;
    if (Math.abs(d) < 1e-6) {
      if (o < l || o > g) {
        return 1;
      }

      continue;
    }

    let u = (l - o) / d;
    let w = (g - o) / d;
    if (u > w) {
      [u, w] = [w, u];
    }

    enter = Math.max(enter, u);
    exit = Math.min(exit, w);
    if (enter > exit) {
      return 1;
    }
  }

  return enter;
}

const segmentDir = vec3(0, 0, 0);

/**
 * Choque de un segmento con una esfera. Devuelve la fracción [0..1], o 2 si no la toca.
 */
export const segmentSphereHit = (from, to, center, radius) => {
  const direction = segmentDir.subVectors(to, from);
  const length = direction.length() || 1;
  direction.multiplyScalar(1 / length);
  const t = clamp(
    (center.x - from.x) * direction.x +
      (center.y - from.y) * direction.y +
      (center.z - from.z) * direction.z,
    0,
    length,
  );
  const x = from.x + direction.x * t - center.x;
  const y = from.y + direction.y * t - center.y;
  const z = from.z + direction.z * t - center.z;
  return x * x + y * y + z * z < radius * radius ? t / length : 2;
};
