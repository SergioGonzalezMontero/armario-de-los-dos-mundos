/**
 * Fijar enemigos.
 */
import { playTone } from '../audio/audio.js';
import { player, state } from '../core/state.js';
import { enemies } from '../enemies/models.js';
import { showMessage } from '../ui/messages.js';

/* Fijar objetivo */
export function toggleLock() {
  if (state.mode !== 'play') {
    return;
  }

  if (state.lockedEnemy) {
    state.lockedEnemy = null;
    return;
  }

  let best = null;
  let bestScore = 9;
  const forwardX = -Math.sin(state.cameraYaw);
  const forwardZ = -Math.cos(state.cameraYaw);
  for (const enemy of enemies) {
    if (enemy.dead || enemy.w !== state.world || Math.abs(enemy.y - player.y) > 4) {
      continue;
    }

    const a = enemy.x - player.x;
    const c = enemy.z - player.z;
    const l = Math.hypot(a, c) || 1;
    const k = (a * forwardX + c * forwardZ) / l;
    if (l > 14 || k < 0.25) {
      continue;
    }

    const s = (1 - k) * 3 + l / 7;
    if (s < bestScore) {
      bestScore = s;
      best = enemy;
    }
  }

  if (best) {
    state.lockedEnemy = best;
    best.seenT = state.time + 3;
    playTone(620, 820, 0.09, 0.05);
  } else {
    showMessage('No hay ningún enemigo a la vista.', 1.4);
  }
}

export function releaseLostTarget() {
  if (
    state.lockedEnemy &&
    (state.lockedEnemy.dead ||
      state.lockedEnemy.w !== state.world ||
      Math.hypot(state.lockedEnemy.x - player.x, state.lockedEnemy.z - player.z) > 17)
  ) {
    state.lockedEnemy = null;
  }
}
