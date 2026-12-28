/**
 * Aspecto elegido por el jugador.
 */
import { byId } from '../core/dom.js';
import { state } from '../core/state.js';
import { OUTFITS } from '../data/looks.js';
import {
  arms,
  boyHair,
  girlHair,
  head,
  jaw,
  lips,
  outfitColors,
  torso,
} from '../entities/hero-model.js';
import { setBlend } from '../render/environment.js';

/* Interfaz */
export function applyAppearance() {
  const isGirl = state.profile.girl;
  torso.scale.x = isGirl ? 0.84 : 1;
  jaw.scale.set(isGirl ? 0.066 : 0.085, isGirl ? 0.07 : 0.075, isGirl ? 0.085 : 0.095);
  lips.scale.set(isGirl ? 0.024 : 0.028, isGirl ? 0.0105 : 0.006, 0.011);
  arms.forEach((a, i) => (a.position.x = (i ? 1 : -1) * (isGirl ? 0.205 : 0.235)));
  arms.forEach((a) => a.scale.set(isGirl ? 0.86 : 1, 1, isGirl ? 0.86 : 1));
  head.position.y = isGirl ? 1.475 : 1.5;
  boyHair.visible = !state.profile.girl;
  girlHair.visible = state.profile.girl;
  const color = OUTFITS[state.profile.col]?.[0] || OUTFITS[0][0];
  outfitColors[1].set(color);
  outfitColors[2].set(color).multiplyScalar(0.75);
  setBlend(state.worldBlend);
  byId('boy').setAttribute('aria-pressed', !state.profile.girl);
  byId('girl').setAttribute('aria-pressed', state.profile.girl);
  byId('name').placeholder = state.profile.girl ? 'Alba' : 'Elías';
  if (byId('name').value !== state.profile.name) {
    byId('name').value = state.profile.name;
  }

  [...byId('cols').children].forEach((b, i) =>
    b.setAttribute('aria-pressed', i === state.profile.col),
  );
}
