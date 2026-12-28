/**
 * El vigilante: te ve si pasas por su haz en las tinieblas.
 */
import { clamp } from '../core/math.js';
import { player, state } from '../core/state.js';
import { die } from './lifecycle.js';
import { showMessage } from '../ui/messages.js';

export function watcherSees(dt) {
  state.watcherBlindFor -= dt;
  const inSight =
    state.watcherBlindFor <= 0 &&
    state.world === 'b' &&
    player.z < -140.1 &&
    player.z > -148.7 &&
    player.y > 8.5 &&
    state.invisibleFor <= 0;
  state.detection = clamp(state.detection + (inSight ? dt / 0.4 : -dt * 2), 0, 1);
  if (state.detection >= 1) {
    state.detection = 0;
    showMessage('El vigilante te ha visto.');
    die();
    return true;
  }

  return false;
}
