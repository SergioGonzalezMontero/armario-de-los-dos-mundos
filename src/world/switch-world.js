/**
 * Paso de un mundo a otro.
 */
import { updateDrone } from '../audio/audio.js';
import { byId } from '../core/dom.js';
import { state } from '../core/state.js';
import { setBlend } from '../render/environment.js';
import { darkGroup, lightGroup } from '../render/scene.js';

/**
 * Cambia de mundo: visibilidad, colores, rótulo y sonido ambiente.
 */
export function switchWorld(nextWorld) {
  state.world = nextWorld;
  lightGroup.visible = nextWorld === 'a';
  darkGroup.visible = nextWorld === 'b';
  setBlend(nextWorld === 'a' ? 0 : 1);
  byId('where').textContent = nextWorld === 'a' ? 'La luz' : 'Las tinieblas';
  updateDrone();
}
