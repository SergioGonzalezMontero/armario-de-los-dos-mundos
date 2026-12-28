/**
 * Susurros, latidos y tambores.
 */
import { audioReady, playGrowl, playNoise, playTone } from './audio.js';
import { lerp } from '../core/math.js';
import { state } from '../core/state.js';
import { boss } from '../enemies/roster.js';

let nextWhisperAt = 6;
let nextHeartbeatAt = 0;

export function updateDread() {
  if (state.mode !== 'play' || !audioReady()) {
    return;
  }

  if (state.world === 'b') {
    if (state.sanity < 40 && state.time > nextHeartbeatAt) {
      nextHeartbeatAt = state.time + lerp(0.62, 1.1, state.sanity / 40);
      playTone(62, 38, 0.16, 0.2);
      setTimeout(() => playTone(56, 34, 0.16, 0.13), 190);
    }

    if (state.time > nextWhisperAt) {
      nextWhisperAt = state.time + 5 + Math.random() * 9;
      const n = Math.random();
      if (n < 0.45) {
        for (let i = 0; i < 5; i++) {
          setTimeout(
            () => playNoise(0.16, 1500 + Math.random() * 1700, 0.035, 5),
            i * (120 + Math.random() * 90),
          );
        }
      } else if (n < 0.75) {
        playGrowl(0.38, 1.7);
      } else {
        playTone(740 + Math.random() * 200, 690, 1.8, 0.018);
      }
    }

    if (boss.awake && !boss.dead && state.time > nextDrumAt) {
      nextDrumAt = state.time + (boss.phase > 2 ? 0.46 : 0.62);
      playTone(58, 34, 0.28, 0.17);
      if (++beat % 4 === 3) {
        playNoise(0.12, 180, 0.12);
      }
    }
  }
}

let nextDrumAt = 0;
let beat = 0;
