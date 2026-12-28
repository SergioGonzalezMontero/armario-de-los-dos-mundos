/**
 * Reúne toda la parte visual de un fotograma.
 */
import { animateEnemies, drawEnemyBars } from './enemies.js';
import { animateHero } from './hero.js';
import { animateEnding, animateWorld, followCamera } from './world.js';
import { updateDread } from '../audio/ambience.js';
import { player } from '../core/state.js';
import { updateCamera } from '../render/camera.js';
import { animateSparks } from '../render/particles.js';
import { animateMadness } from '../render/postprocess.js';
import { animateFloats } from '../ui/floating-text.js';
import { drawIris, drawOverlay } from '../ui/overlay.js';

/**
 * Actualiza todo lo visual a partir del estado. No cambia las reglas del juego.
 */
export function animateFrame(dt) {
  const speed = Math.hypot(player.vx, player.vz);
  animateHero(dt, speed);
  animateEnemies(dt);
  animateWorld(dt);
  drawOverlay();
  updateDread();
  animateSparks(dt);
  animateFloats(dt);
  drawEnemyBars();
  animateMadness(dt);
  updateCamera(dt, speed);
  followCamera();
  animateEnding();
  drawIris();
}
