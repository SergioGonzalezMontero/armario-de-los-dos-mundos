/**
 * Un paso de simulación, de principio a fin.
 */
import { player, state } from '../core/state.js';
import { updateEnemies } from '../enemies/ai.js';
import { boss } from '../enemies/roster.js';
import { updateArrows } from './archery.js';
import { updateHazards } from './hazards.js';
import {
  collectFireflies,
  collectWeapons,
  drainSanity,
  openChests,
  reachCheckpoints,
  useAltars,
  useClosets,
  useKey,
} from './interactions.js';
import { die, win } from './lifecycle.js';
import { isInWater, moveAlongAxis } from './physics.js';
import {
  accelerate,
  advanceTransition,
  dodge,
  drinkFlask,
  faceDirection,
  fallAndLand,
  jump,
  movePlatforms,
  updateAttack,
  updateInvisibility,
  updateVerticalSpeed,
  wishDirection,
} from './player.js';
import { releaseLostTarget } from './targeting.js';
import { watcherSees } from './watcher.js';
import { burst } from '../render/particles.js';
import { showMessage } from '../ui/messages.js';
import { WATER } from '../world/water.js';

/**
 * Un paso fijo de simulación (1/120 s). El orden importa: entrada, física, interacción, enemigos.
 */
export function stepSimulation(dt) {
  state.time += dt;
  movePlatforms();
  if (advanceTransition(dt)) {
    return;
  }

  if (state.mode !== 'play') {
    return;
  }

  const direction = wishDirection();
  const inWater = isInWater();
  accelerate(direction, inWater, dt);
  if (inWater && !state.hero.skills.nadar) {
    showMessage('No sabes nadar.');
    burst(player.x, WATER.y, player.z, '#bff0ee', 20);
    die();
    return;
  }

  jump(inWater, dt);
  updateVerticalSpeed(inWater, dt);
  dodge(direction, inWater, dt);
  drinkFlask();
  moveAlongAxis('x', player.vx, dt);
  moveAlongAxis('z', player.vz, dt);
  fallAndLand(inWater, dt);
  faceDirection(direction, dt);
  if (useClosets(direction)) {
    return;
  }

  collectFireflies();
  useKey();
  reachCheckpoints();
  collectWeapons();
  openChests();
  if (drainSanity(dt)) {
    return;
  }

  useAltars();
  updateAttack(inWater, dt);
  updateInvisibility(dt);
  state.invulnerableFor -= dt;
  updateEnemies(dt);
  if (state.transition) {
    return;
  }

  updateArrows(dt);
  updateHazards(dt);
  if (state.transition) {
    return;
  }

  releaseLostTarget();
  if (watcherSees(dt)) {
    return;
  }

  if (player.y < -9) {
    die(1);
  }

  reachBeacon();
}

function reachBeacon() {
  if (Math.hypot(player.x, player.z + 179) >= 2 || !player.on) {
    return;
  }

  if (boss.dead) {
    win();
  } else {
    showMessage('El Astado protege el farol.');
  }
}
