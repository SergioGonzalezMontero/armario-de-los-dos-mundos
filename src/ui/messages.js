/**
 * Avisos y rótulos.
 */
import { playTone } from '../audio/audio.js';
import { byId } from '../core/dom.js';
import { state } from '../core/state.js';

/**
 * Rótulo grande para logros y descubrimientos.
 */
export function showBanner(title, subtitle) {
  byId('ban').children[0].textContent = title;
  byId('ban').children[1].textContent = subtitle;
  byId('ban').hidden = false;
  state.bannerUntil = state.time + 3.8;
  [392, 523, 659, 784].forEach((f, i) => setTimeout(() => playTone(f, f, 0.4, 0.07), i * 120));
}

/**
 * Aviso breve en la parte baja de la pantalla.
 */
export function showMessage(text, seconds = 2.6) {
  state.message = text;
  state.messageUntil = state.time + seconds;
}
