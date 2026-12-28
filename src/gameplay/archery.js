/**
 * Arco, flechas y dianas.
 */
import * as THREE from 'three';
import { playGrowl, playNoise, playTone } from '../audio/audio.js';
import { isTouch } from '../core/device.js';
import { segmentSphereHit, vec3 } from '../core/math.js';
import { player, state } from '../core/state.js';
import { enemies } from '../enemies/models.js';
import { damageEnemy } from './combat.js';
import { firstSolidHit } from './physics.js';
import { saveGame } from './save.js';
import { weaponDamage } from './stats.js';
import { cameraDistance } from '../render/camera.js';
import { MATERIALS } from '../render/materials.js';
import { burst } from '../render/particles.js';
import { addMesh, addRod } from '../render/primitives.js';
import { camera, scene } from '../render/scene.js';
import { showMessage } from '../ui/messages.js';
import { targets } from '../world/props.js';

/* Arco */
const arrows = [];

for (let i = 0; i < 10; i++) {
  const g = new THREE.Group();
  addRod(g, MATERIALS.wood, [0, 0, -0.35], [0, 0, 0.35], 0.011, 0.011, 5);
  addMesh(g, 'cone', MATERIALS.steel, 0, 0, 0.4, 0.025, 0.1, 0.025, [Math.PI / 2, 0, 0]);
  for (const a of [0, 2.1, 4.2]) {
    addMesh(
      g,
      'box',
      MATERIALS.cream,
      Math.cos(a) * 0.025,
      Math.sin(a) * 0.025,
      -0.3,
      0.035,
      0.035,
      0.12,
    );
  }

  g.visible = false;
  scene.add(g);
  arrows.push({
    g,
    on: false,
    t: 0,
    p: vec3(0, 0, 0),
    v: vec3(0, 0, 0),
  });
}

const arrowOrigin = vec3(0, 0, 0);
const aimPoint = vec3(0, 0, 0);
let nextArrow = 0;
const enemyCenter = (enemy) => vec3(enemy.x, enemy.y + enemy.h * 0.55, enemy.z);
const WATCHER_EYE = vec3(0, 12.4, -152.2);

/**
 * Dispara hacia el enemigo fijado o hacia el centro de la pantalla, con una pequeña ayuda de puntería.
 */
export function shootArrow() {
  const arrow = arrows[nextArrow++ % 10];
  arrowOrigin.set(player.x, player.y + 1.25, player.z);
  if (state.lockedEnemy) {
    aimPoint.copy(enemyCenter(state.lockedEnemy));
  } else {
    const d = camera.getWorldDirection(vec3(0, 0, 0));
    const c = camera.position.clone();
    const e = c.clone().addScaledVector(d, 48);
    let f = firstSolidHit(c, e, (state.firstPerson ? 0.1 : cameraDistance + 0.2) / 48);
    for (const enemy of enemies) {
      if (!enemy.dead && enemy.w === state.world) {
        const q = segmentSphereHit(
          c,
          e,
          enemyCenter(enemy),
          0.75 * enemy.size + (isTouch ? 0.8 : 0),
        );
        if (q < f && q * 48 > cameraDistance) {
          f = q;
        }
      }
    }

    for (const target of targets) {
      if (target.w === state.world) {
        const q = segmentSphereHit(c, e, target, isTouch ? 1.6 : 0.8);
        if (q < f) {
          f = q;
        }
      }
    }

    aimPoint.copy(c).addScaledVector(d, 48 * f);
    for (const target of targets) {
      if (
        target.w === state.world &&
        aimPoint.distanceTo(vec3(target.x, target.y, target.z)) < (isTouch ? 1.7 : 0.95)
      ) {
        aimPoint.set(target.x, target.y, target.z);
      }
    }
  }

  const direction = aimPoint.clone().sub(arrowOrigin);
  if (direction.length() < 0.5) {
    direction.set(Math.sin(player.yaw), 0, Math.cos(player.yaw));
  }

  direction.normalize();
  player.yaw = Math.atan2(direction.x, direction.z);
  arrow.p.copy(arrowOrigin).addScaledVector(direction, 0.4);
  arrow.v.copy(direction).multiplyScalar(36);
  arrow.on = true;
  arrow.t = 0;
  arrow.w = state.world;
  arrow.g.visible = true;
  playTone(520, 130, 0.12, 0.1);
  playNoise(0.12, 2600, 0.09);
}

export function updateArrows(dt) {
  for (const arrow of arrows) {
    if (!arrow.g.visible) {
      continue;
    }

    arrow.t += dt;
    if (arrow.t > (arrow.on ? 1.6 : 4) || arrow.w !== state.world) {
      arrow.on = false;
      arrow.g.visible = false;
      continue;
    }

    if (!arrow.on) {
      continue;
    }

    const b = arrow.p.clone().addScaledVector(arrow.v, dt);
    let hit = null;
    let f = firstSolidHit(arrow.p, b);
    for (const enemy of enemies) {
      if (!enemy.dead && enemy.w === state.world) {
        const q = segmentSphereHit(arrow.p, b, enemyCenter(enemy), 0.55 * enemy.size + 0.12);
        if (q <= f) {
          f = q;
          hit = enemy;
        }
      }
    }

    for (const target of targets) {
      if (
        target.w === state.world &&
        !target.on &&
        segmentSphereHit(arrow.p, b, target, 0.75) <= 1
      ) {
        activateTarget(target);
        hit = 0;
        f = 0;
      }
    }

    if (
      state.world === 'b' &&
      state.watcherBlindFor <= 0 &&
      segmentSphereHit(arrow.p, b, WATCHER_EYE, 1.05) <= 1
    ) {
      state.watcherBlindFor = 6;
      state.detection = 0;
      playGrowl(0.7, 1);
      burst(0, 12.4, -151.6, '#a01c10', 26, 4);
      showMessage('El vigilante está ciego. Corre.');
      arrow.on = false;
      arrow.g.visible = false;
      continue;
    }

    arrow.p.lerp(b, Math.min(1, f));
    if (hit) {
      const v = arrow.v;
      damageEnemy(hit, weaponDamage('arco'), v.x / 36, v.z / 36, true);
      arrow.on = false;
      arrow.g.visible = false;
    } else if (f < 1) {
      arrow.on = false;
      arrow.t = 0;
      playTone(140, 80, 0.08, 0.06);
      burst(arrow.p.x, arrow.p.y, arrow.p.z, '#8a8278', 5, 1.5);
    }

    arrow.g.position.copy(arrow.p);
    arrow.g.lookAt(b.x + arrow.v.x, b.y + arrow.v.y, b.z + arrow.v.z);
  }
}

function activateTarget(target) {
  target.on = true;
  if (!state.hero.targets.includes(target.id)) {
    state.hero.targets.push(target.id);
  }

  target.c.material.color.set('#6ff0dc');
  burst(target.x, target.y, target.z, '#6ff0dc', 30, 4);
  playTone(90, 45, 1.1, 0.16);
  playTone(392, 784, 0.6, 0.07);
  state.cameraShake = 0.5;
  showMessage('Algo enorme se ha movido en el otro mundo.', 4);
  saveGame();
}
