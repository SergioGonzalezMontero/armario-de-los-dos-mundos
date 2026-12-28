/**
 * Piezas básicas con las que se modela todo el juego.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { vec3 } from '../core/math.js';
import { random } from '../core/random.js';

export const GEOMETRIES = {
  box: new RoundedBoxGeometry(1, 1, 1, 1, 0.035),
  ball: new THREE.SphereGeometry(1, 18, 14),
  ico: new THREE.IcosahedronGeometry(1, 2),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 14),
  cone: new THREE.ConeGeometry(1, 1, 12),
};

export function addMesh(parent, shape, material, x, y, z, sx = 1, sy = sx, sz = sx, rotation) {
  const mesh = new THREE.Mesh(GEOMETRIES[shape] || shape, material);
  mesh.position.set(x, y, z);
  mesh.scale.set(sx, sy, sz);
  if (rotation) {
    mesh.rotation.set(...rotation);
  }

  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function createRockGeometry(width, height, depth) {
  const geometry = new THREE.BoxGeometry(
    width,
    height,
    depth,
    Math.max(2, Math.round(width / 2)),
    3,
    Math.max(2, Math.round(depth / 2)),
  );
  const positions = geometry.attributes.position;
  const seen = {};
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const y = positions.getY(i);
    const z = positions.getZ(i);
    const k = [x, y, z].map((v) => v.toFixed(2)).join();
    const t = (height / 2 - y) / height;
    const j = (seen[k] ??= [random(-0.5, 0.5), random(-0.5, 0.6), random(-0.5, 0.5)]);
    const s = 1 - t * t * 0.75;
    positions.setXYZ(
      i,
      x * s + j[0] * t * 1.5,
      y + (t > 0.1 && t < 1 ? j[1] : t === 1 ? j[1] * 3 : 0),
      z * s + j[2] * t * 1.5,
    );
  }

  geometry.computeVertexNormals();
  return geometry;
}

/* vara entre dos puntos: sirve para ramas, huesos y garras */
const UP = vec3(0, 1, 0);

/**
 * Vara entre dos puntos: sirve para ramas, huesos y garras.
 */
export function addRod(parent, material, from, to, startRadius, endRadius, sides = 7) {
  const start = vec3(...from);
  const direction = vec3(...to).sub(start);
  const length = direction.length();
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(endRadius, startRadius, length, sides),
    material,
  );
  mesh.position.copy(start).addScaledVector(direction, 0.5);
  mesh.quaternion.setFromUnitVectors(UP, direction.normalize());
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/**
 * Une las mallas quietas que comparten material para reducir las llamadas de dibujo.
 * Las marcadas con userData.dyn se quedan sueltas porque se mueven o cambian.
 */
export function mergeStaticMeshes(group) {
  const byMaterial = {};
  for (const o of [...group.children]) {
    if (!o.isMesh || o.isInstancedMesh || o.userData.dyn) {
      continue;
    }

    const k = o.material.uuid + o.castShadow + Math.floor(o.position.z / 24);
    (byMaterial[k] ??= []).push(o);
  }

  for (const k in byMaterial) {
    const L = byMaterial[k];
    if (L.length < 2) {
      continue;
    }

    const P = [];
    const N = [];
    for (const o of L) {
      o.updateMatrix();
      const q = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(
        o.matrix,
      );
      P.push(q.attributes.position.array);
      N.push(q.attributes.normal.array);
      group.remove(o);
    }

    const join = (A) => {
      let n = 0;
      for (const a of A) {
        n += a.length;
      }

      const f = new Float32Array(n);
      n = 0;
      for (const a of A) {
        f.set(a, n);
        n += a.length;
      }

      return new THREE.BufferAttribute(f, 3);
    };

    const q = new THREE.BufferGeometry();
    q.setAttribute('position', join(P));
    q.setAttribute('normal', join(N));
    const m = new THREE.Mesh(q, L[0].material);
    m.castShadow = L[0].castShadow;
    m.receiveShadow = true;
    group.add(m);
  }
}
