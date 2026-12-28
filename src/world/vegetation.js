/**
 * Césped, hojas, setos y árboles con mallas instanciadas.
 */
import * as THREE from 'three';
import { vec3 } from '../core/math.js';
import { random } from '../core/random.js';
import { MATERIALS, clockUniform, dualColors } from '../render/materials.js';
import { addRod, mergeStaticMeshes } from '../render/primitives.js';
import { darkGroup, lightGroup, sharedGroup } from '../render/scene.js';
import { lawns, trees } from './registry.js';

/* Césped: briznas instanciadas que se mueven con el viento */
const bladeGeometry = new THREE.BufferGeometry();

bladeGeometry.setAttribute(
  'position',
  new THREE.Float32BufferAttribute(
    [-0.02, 0, 0, 0.02, 0, 0, -0.013, 0.5, 0.05, 0.013, 0.5, 0.05, 0, 1, 0.2],
    3,
  ),
);
bladeGeometry.setAttribute(
  'normal',
  new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3),
);
bladeGeometry.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);

const bladeMaterial = new THREE.MeshStandardMaterial({
  color: '#fff',
  roughness: 0.9,
  side: THREE.DoubleSide,
});

dualColors.push([bladeMaterial.color, new THREE.Color('#6a6440'), new THREE.Color('#20302f')]);

bladeMaterial.onBeforeCompile = (s) => {
  s.uniforms.clk = clockUniform;
  s.vertexShader = s.vertexShader
    .replace('#include <common>', '#include <common>\nuniform float clk;varying float vH;')
    .replace(
      '#include <begin_vertex>',
      /* glsl */ `
#include <begin_vertex>
vH=position.y;
vec4 ip=instanceMatrix*vec4(0.,0.,0.,1.);
float wn=sin(clk*1.7+ip.x*.6+ip.z*.45)+.5*sin(clk*3.1+ip.x*1.7);
transformed.x+=wn*.13*position.y*position.y;
`,
    )
    .replace(
      '#include <defaultnormal_vertex>',
      'vec3 transformedNormal=normalMatrix*vec3(0.,1.,0.);',
    );
  s.fragmentShader = s.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying float vH;')
    .replace(
      '#include <color_fragment>',
      '#include <color_fragment>\ndiffuseColor.rgb*=.62+.62*vH;',
    )
    .replace(
      '#include <normal_fragment_begin>',
      'vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;',
    );
};

bladeMaterial.customProgramCacheKey = () => 'cesped';
const dummy = new THREE.Object3D();
const tint = new THREE.Color();

export function addLawn(x, start, end, width, top) {
  const count = Math.round(width * (end - start) * 34);
  const mesh = new THREE.InstancedMesh(bladeGeometry, bladeMaterial, count);
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  for (let i = 0; i < count; i++) {
    const X = x + random(-0.49, 0.49) * width;
    const d = random(start + 0.08, end - 0.08);
    const path = Math.abs(X) < 0.85 + Math.sin(d * 0.8) * 0.25;
    const s = path ? random(0.03, 0.08) : random(0.12, 0.4);
    dummy.position.set(X, top, -d);
    dummy.rotation.set(random(-0.25, 0.25), random(0, 6.3), 0);
    dummy.scale.set(random(0.9, 1.5), s, 1);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    tint.setHSL(random(0.12, 0.2), 0.5, random(0.62, 0.95));
    mesh.setColorAt(i, tint);
  }

  sharedGroup.add(mesh);
  lawns.push([mesh, -start, -end]);
}

/* Hojas instanciadas: f(i) devuelve [x,y,z,nx,ny,nz,tamaño] */
const leafGeometry = new THREE.BufferGeometry();

leafGeometry.setAttribute(
  'position',
  new THREE.Float32BufferAttribute(
    [0, -0.5, 0, 0.26, -0.05, 0.07, 0, 0.5, 0, -0.26, -0.05, 0.07, 0, 0, 0],
    3,
  ),
);
leafGeometry.setIndex([0, 1, 4, 1, 2, 4, 2, 3, 4, 3, 0, 4]);
leafGeometry.computeVertexNormals();

const leafMaterial = new THREE.MeshStandardMaterial({
  color: '#fff',
  roughness: 0.85,
  side: THREE.DoubleSide,
});

export const ivyMaterial = leafMaterial.clone();
dualColors.push(
  [leafMaterial.color, new THREE.Color('#7d4f28'), new THREE.Color('#33504d')],
  [ivyMaterial.color, new THREE.Color('#3f4a2a'), new THREE.Color('#2a3a34')],
);

export function addLeaves(parent, material, count, place) {
  const mesh = new THREE.InstancedMesh(leafGeometry, material, count);
  for (let i = 0; i < count; i++) {
    const [a, b, c, u, v, w, s] = place(i);
    dummy.position.set(a, b, c);
    dummy.lookAt(a + u + random(-0.6, 0.6), b + v + random(-0.6, 0.6), c + w + random(-0.6, 0.6));
    dummy.rotateZ(random(0, 6.3));
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    tint.setHSL(random(0.04, 0.15), random(0.15, 0.5), random(0.45, 0.95));
    mesh.setColorAt(i, tint);
  }

  dummy.rotation.set(0, 0, 0);
  mesh.frustumCulled = false;
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export const addHedge = (x0, x1, y0, y1, distance, count) => {
  const mesh = addLeaves(lightGroup, ivyMaterial, count, (i) => {
    const t = i % 5;
    return t < 3
      ? [
          random(x0, x1),
          random(y0, y1),
          -distance + 0.62 + random(-0.12, 0.1),
          0,
          0.3,
          1,
          random(0.14, 0.27),
        ]
      : t < 4
        ? [
            random(x0, x1),
            random(y0, y1),
            -distance - 0.62 + random(-0.1, 0.12),
            0,
            0.3,
            -1,
            random(0.14, 0.27),
          ]
        : [
            random(x0, x1),
            y1 + random(-0.08, 0.14),
            -distance + random(-0.6, 0.6),
            0,
            1,
            0,
            random(0.14, 0.27),
          ];
  });
  lawns.push([mesh, -distance, -distance]);
};

export function addTree(x, distance, top, scale = 1) {
  const lightTree = new THREE.Group();
  const darkTree = new THREE.Group();
  lightGroup.add(lightTree);
  darkGroup.add(darkTree);
  for (const q of [lightTree, darkTree]) {
    trees.push([q, x - 1.2 * scale, x + 1.2 * scale, -distance, top + 3.7 * scale]);
  }

  const tips = [];
  const grow = (a, d, l, w, k) => {
    let q = a.clone();
    const v = d.clone();
    const N = k > 2 ? 3 : 2;
    for (let i = 0; i < N; i++) {
      const e = q.clone().addScaledVector(v, l / N);
      const r0 = w * (1 - (i / N) * 0.4);
      const r1 = w * (1 - ((i + 1) / N) * 0.4);
      for (const g of [lightTree, darkTree]) {
        addRod(g, MATERIALS.bark, q.toArray(), e.toArray(), r0, r1, k > 2 ? 8 : 5);
      }

      q = e;
      v.add(vec3(random(-0.35, 0.35), random(-0.12, 0.3), random(-0.35, 0.35))).normalize();
    }

    if (k <= 0) {
      tips.push(q);
      return;
    }

    const n = k > 2 ? 4 : k > 1 ? 3 : 2;
    for (let i = 0; i < n; i++) {
      const t = (i / n) * 6.283 + random(0, 1.5);
      const u = v
        .clone()
        .multiplyScalar(0.75)
        .add(vec3(Math.cos(t) * 0.85, random(-0.05, 0.55), Math.sin(t) * 0.85))
        .normalize();
      grow(q, u, l * random(0.58, 0.78), w * 0.56, k - 1);
    }
  };

  grow(
    vec3(x, top - 0.1, -distance),
    vec3(random(-0.14, 0.14), 1, random(-0.1, 0.1)).normalize(),
    1.55 * scale,
    0.17 * scale,
    3,
  );
  for (let i = 0; i < 5; i++) {
    const t = i * 1.26 + random(0, 0.6);
    for (const g of [lightTree, darkTree]) {
      addRod(
        g,
        MATERIALS.bark,
        [x, top + 0.28 * scale, -distance],
        [x + Math.cos(t) * 0.5 * scale, top - 0.06, -distance + Math.sin(t) * 0.5 * scale],
        0.1 * scale,
        0.03 * scale,
        5,
      );
    }
  }

  addLeaves(lightTree, leafMaterial, Math.min(900, tips.length * 9), (i) => {
    const q = tips[i % tips.length];
    return [
      q.x + random(-0.3, 0.3) * scale,
      q.y + random(-0.3, 0.22) * scale,
      q.z + random(-0.3, 0.3) * scale,
      random(-1, 1),
      random(0, 1),
      random(-1, 1),
      random(0.1, 0.2),
    ];
  });
  mergeStaticMeshes(lightTree);
  mergeStaticMeshes(darkTree);
}
