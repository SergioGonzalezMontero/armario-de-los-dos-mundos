/**
 * Pistas según el lugar y lo que ya se ha conseguido.
 */
import { isTouch } from '../core/device.js';
import { byId } from '../core/dom.js';
import { player, state } from '../core/state.js';
import { crate } from '../world/level.js';

function currentHint() {
  if (state.mode !== 'play') {
    return '';
  }

  if (state.time < state.messageUntil) {
    return state.message;
  }

  if (state.transition) {
    return '';
  }

  return placeHint();
}

function placeHint() {
  const distance = -player.z;
  const inLight = state.world === 'a';
  let text = '';
  if (distance < 9) {
    text = inLight
      ? !state.hero.weapon
        ? 'Hay una espada clavada en la piedra.'
        : distance > 2
          ? 'La puerta no se abre. Prueba a entrar en el armario.'
          : ''
      : distance < 7
        ? 'Es el mismo sitio, pero aquí la puerta está abierta.'
        : '';
  } else if (distance < 14) {
    text = inLight ? '' : 'Aquí no hay puente. ¿Y en el otro mundo?';
  } else if (distance > 21 && distance < 31) {
    if (!state.gateOpen) {
      text = !state.hero.skills.salto
        ? 'Acércate al altar.'
        : state.hasKey
          ? inLight
            ? 'Lleva la llave a la verja.'
            : 'Ya tienes la llave. El candado está en el mundo de la luz.'
          : inLight
            ? distance > 28
              ? 'La verja tiene candado. Busca la llave.'
              : 'Hay algo que brilla en la isla de la izquierda.'
            : 'Las tinieblas sostienen piedras que en la luz no existen.';
    }
  } else if (distance > 37 && distance < 51 && player.y < 2) {
    text = inLight
      ? crate.z > -49.8
        ? 'Empuja la caja hasta el muro.'
        : 'Arriba, el seto no deja pasar. ¿Seguirá vivo en las tinieblas?'
      : crate.z > -49.8
        ? 'Aquí la caja es de piedra y no se mueve.'
        : 'El seto está seco. Sube por la caja.';
  } else if (distance > 71.7 && distance < 86 && !state.hero.targets.includes('piedra')) {
    text = inLight
      ? state.hero.weapons.includes('arco')
        ? 'En la roca de la izquierda arde una diana. Está demasiado lejos para la espada.'
        : 'Hay un arco clavado en la piedra.'
      : state.hero.weapons.includes('arco')
        ? 'Falta una piedra en el camino. Vuelve a la luz y dispara a la diana.'
        : 'Falta una piedra en el camino. Vuelve a la luz: hay un arco en esta isla.';
  } else if (distance > 87 && distance < 94) {
    text = state.hero.weapons.includes('hacha') ? 'La barricada es de madera.' : '';
  } else if (distance > 98 && distance < 111 && player.y > -1) {
    text = inLight
      ? 'El muro corta el lago. Por debajo hay un arco, pero el agua te empuja hacia arriba.'
      : player.y < 2
        ? ''
        : 'Sin agua se puede bajar al fondo.';
  } else if (distance > 111 && distance < 121 && !inLight) {
    text = '¿Y si el agua volviera ahora?';
  } else if (distance > 126 && distance < 131 && player.y < 8) {
    text = inLight
      ? state.hero.skills.escalar
        ? 'La hiedra aguanta tu peso.'
        : 'Acércate al altar.'
      : '';
  } else if (distance > 136 && distance < 141) {
    text = inLight
      ? 'El seto es demasiado alto.'
      : 'El vigilante nunca parpadea. Que no te vea... o déjalo ciego.';
  } else if (distance > 150 && distance < 156) {
    text = state.hero.skills.volar
      ? 'Salta y mantén pulsado para cruzar el vacío.'
      : 'Acércate al altar.';
  }

  return text;
}

/** En pantallas táctiles las pistas se retiran solas para dejar ver el juego. */
const TOUCH_HINT_SECONDS = 6;
let shownAt = 0;

export function drawHint() {
  const text = currentHint();
  const element = byId('hint');
  if (text !== state.shownHint) {
    state.shownHint = text;
    shownAt = state.time;
    element.textContent = text || element.textContent;
    element.hidden = !text;
  } else if (isTouch && state.time - shownAt > TOUCH_HINT_SECONDS) {
    element.hidden = true;
  }
}
