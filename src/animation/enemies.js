/**
 * Postura y barras de vida de los enemigos.
 */
import * as THREE from 'three';
import { clamp } from '../core/math.js';
import { state } from '../core/state.js';
import { ATTACK_TIMINGS } from '../data/enemies.js';
import { enemies } from '../enemies/models.js';
import { camera, scene } from '../render/scene.js';

const barBackMaterial = new THREE.MeshBasicMaterial({
  color: '#0b0f11',
  transparent: true,
  opacity: 0.85,
  depthTest: false,
  fog: false,
});

const barFillMaterial = new THREE.MeshBasicMaterial({
  color: '#b23a2c',
  transparent: true,
  depthTest: false,
  fog: false,
});

const barBackGeometry = new THREE.PlaneGeometry(0.94, 0.11);
const barFillGeometry = new THREE.PlaneGeometry(0.88, 0.06).translate(0.44, 0, 0);

export function animateEnemies(dt) {
  for (const enemy of enemies) {
    if (enemy.dead) {
      continue;
    }

    const kind = enemy.kind;
    const parts = enemy.parts;
    const speed = Math.hypot(enemy.vx, enemy.vz);
    const localTime = state.time * 1.0 + enemy.hx;
    enemy.step =
      (enemy.step || 0) + speed * dt * (kind === 'acecha' ? 4.5 : kind === 'zarza' ? 6 : 2.6);
    enemy.g.position.set(enemy.x, enemy.y, enemy.z);
    enemy.g.rotation.y = enemy.yaw;
    const windup =
      enemy.stage === 'wind' ? clamp(enemy.t / ATTACK_TIMINGS[enemy.name][0], 0, 1) : 0;
    const acting = enemy.stage === 'act' ? 1 : 0;
    const recovering = enemy.stage === 'rec' ? 1 : 0;
    const tremble = windup * 0.02 * Math.sin(state.time * 60);
    const stride = Math.sin(enemy.step);
    const blend = 1 - Math.exp(-dt * 14);
    const approach = (o, ax, v) => (o.rotation[ax] += (v - o.rotation[ax]) * blend);
    enemy.b.position.set(
      tremble,
      kind === 'sombra'
        ? Math.sin(localTime * 2) * 0.05 + 0.06
        : kind === 'llorona'
          ? 0.28 + Math.sin(localTime * 1.6) * 0.11
          : kind === 'verdugo'
            ? Math.abs(stride) * 0.05
            : enemy.boss
              ? Math.sin(localTime * 1.3) * 0.05
              : 0,
      0,
    );
    approach(
      enemy.b,
      'x',
      kind === 'acecha'
        ? windup
          ? -0.3 * windup
          : acting
            ? 0.25
            : 0
        : kind === 'zarza'
          ? -0.22 * windup + acting * 0.12
          : acting && enemy.name !== 'rugido'
            ? 0.28
            : -0.14 * windup + recovering * 0.18,
    );
    if (kind === 'verdugo') {
      enemy.b.rotation.z = stride * 0.05;
    }

    if (parts.legs) {
      parts.legs.forEach((l, i) => {
        l.rotation.x =
          Math.sin(enemy.step + (i % 2 ? 3.14 : 0) + (i > 1 ? 1.6 : 0) + (i > 3 ? 1.6 : 0)) *
            Math.min(0.6, speed * 0.2) -
          (acting && kind === 'acecha' ? (i < 2 ? 1.1 : -0.8) : 0);
      });
    }

    if (parts.arms) {
      const n = enemy.name;
      const up = n === 'mazo' || n === 'golpe' || n === 'rugido' || n === 'grieta';
      parts.arms.forEach((a, i) => {
        const q = i ? 1 : -1;
        let x = Math.sin(localTime * 1.4 + i) * 0.07;
        let z = 0;
        if (kind === 'llorona') {
          x = -0.5 + Math.sin(localTime + i) * 0.12 - windup * 0.9;
          z = q * (0.25 + windup * 0.6);
        } else if (up) {
          x = n === 'rugido' ? -1.1 : windup ? -2.5 * windup : acting ? 0.25 : -0.1;
          z = n === 'rugido' ? q * 0.9 : 0;
        } else if (n === 'tajo2' || n === 'zarpa' || n === 'tajo') {
          const me = n === 'tajo2' ? !i : i;
          x = me ? (windup ? -2.1 * windup : acting ? -0.7 : -0.2) : -0.3;
          z = me ? q * (windup ? 0.9 * windup : acting ? -0.6 : 0) : 0;
        } else if (windup || acting) {
          x = -1.3 * (windup || 1);
          z = q * 0.35;
        }

        if (kind === 'verdugo' && !up && !windup && !acting) {
          x += stride * 0.25 * q;
        }

        approach(a, 'x', x);
        approach(a, 'z', z);
      });
    }

    if (parts.head) {
      approach(parts.head, 'x', windup ? -0.25 : acting ? 0.2 : Math.sin(localTime * 0.9) * 0.06);
      parts.head.rotation.z =
        kind === 'llorona'
          ? 0.3 + Math.sin(localTime * 0.7) * 0.2
          : Math.sin(localTime * 11) > 0.985
            ? 0.35
            : Math.sin(localTime * 0.6) * 0.07;
    }

    const translucent = enemy.opacity < 0.995;
    for (const m of enemy.skins) {
      m.emissive.setScalar(enemy.flash > 0 ? 0.28 : 0);
      if (m.transparent !== translucent) {
        m.transparent = translucent;
        m.needsUpdate = true;
      }

      m.opacity = translucent ? enemy.opacity : 1;
    }

    if (enemy.veil !== enemy.opacity < 0.5) {
      enemy.veil = enemy.opacity < 0.5;
      enemy.g.traverse((o) => {
        if (o.isMesh && !enemy.skins.includes(o.material)) {
          o.visible = !enemy.veil;
        }

        o.castShadow = !enemy.veil;
      });
    }
  }
}

export function drawEnemyBars() {
  for (const enemy of enemies) {
    const s =
      !enemy.dead &&
      !enemy.boss &&
      enemy.opacity > 0.5 &&
      enemy.w === state.world &&
      enemy.seenT > state.time &&
      state.mode !== 'menu';
    if (!enemy.bar) {
      if (!s) {
        continue;
      }

      const m = new THREE.Group();
      const a = new THREE.Mesh(barBackGeometry, barBackMaterial);
      const b = new THREE.Mesh(barFillGeometry, barFillMaterial);
      b.position.set(-0.44, 0, 0.005);
      a.renderOrder = 8;
      b.renderOrder = 9;
      m.add(a, b);
      scene.add(m);
      enemy.bar = m;
    }

    enemy.bar.visible = s;
    if (s) {
      enemy.bar.position.set(enemy.x, enemy.y + enemy.h + 0.15, enemy.z);
      enemy.bar.quaternion.copy(camera.quaternion);
      enemy.bar.scale.setScalar(enemy.boss ? 1.8 : 1);
      enemy.bar.children[1].scale.x = Math.max(0.001, enemy.hp / enemy.max);
    }
  }
}
