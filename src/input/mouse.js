/**
 * Ratón y arrastre sobre el lienzo.
 */
import { isTouch } from '../core/device.js';
import { clamp } from '../core/math.js';
import { input, state } from '../core/state.js';
import { toggleLock } from '../gameplay/targeting.js';
import { canvas, isFreeLook, isPointerLocked, lockPointer } from './pointer-lock.js';
import { turnCamera } from '../render/camera.js';

let drag = null;

/** Posición horizontal del ratón, de -1 a 1, para seguir girando al llegar al borde. */
let cursorX = 0;
const EDGE = 0.85;

/** Sin captura, el ratón se acaba en el borde: allí la cámara sigue girando sola. */
export function pollMouse(dt) {
  if (!isFreeLook()) {
    return;
  }

  const beyond = (value) => Math.sign(value) * Math.max(0, Math.abs(value) - EDGE);
  turnCamera((beyond(cursorX) / (1 - EDGE)) * 2.4 * dt, 0);
}

canvas.addEventListener('mousedown', (e) => {
  if (e.button === 1) {
    e.preventDefault();
  }
});

addEventListener('mouseup', (e) => {
  if (e.button === 2) {
    state.aiming = false;
  }
});

canvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button === 1) {
    e.preventDefault();
    toggleLock();
    return;
  }

  if (e.pointerType === 'mouse' && e.button === 2) {
    state.aiming = true;
    return;
  }

  if (isPointerLocked() || (isFreeLook() && e.pointerType === 'mouse')) {
    if (e.button === 0) {
      input.attack = true;
    }

    return;
  }

  drag = [e.pointerId, e.clientX, e.clientY, 0];
  try {
    canvas.setPointerCapture(e.pointerId);
  } catch {}
});

canvas.addEventListener('pointermove', (e) => {
  if (isPointerLocked() || drag?.[0] !== e.pointerId) {
    return;
  }

  const a = e.clientX - drag[1];
  const b = e.clientY - drag[2];
  drag[1] = e.clientX;
  drag[2] = e.clientY;
  drag[3] += Math.abs(a) + Math.abs(b);
  if (drag[3] > 5) {
    turnCamera(a * 0.0058, b * 0.0045);
  }
});

document.addEventListener('mousemove', (e) => {
  if (isPointerLocked()) {
    turnCamera(clamp(e.movementX, -140, 140) * 0.0026, clamp(e.movementY, -140, 140) * 0.0022);
  } else if (isFreeLook()) {
    cursorX = (e.clientX / innerWidth) * 2 - 1;
    turnCamera(clamp(e.movementX, -140, 140) * 0.0042, clamp(e.movementY, -140, 140) * 0.0032);
  }
});

canvas.addEventListener('mousedown', (e) => {
  if (isPointerLocked() && e.buttons !== [1, 4, 2][e.button]) {
    if (e.button === 0) {
      input.attack = true;
    }

    if (e.button === 1) {
      toggleLock();
    }

    if (e.button === 2) {
      state.aiming = true;
    }
  }
});

canvas.addEventListener('pointerup', () => {
  if (drag && !isTouch && drag[3] < 6 && state.mode === 'play') {
    input.attack = true;
    lockPointer();
  }

  drag = null;
});

canvas.addEventListener('pointercancel', () => (drag = null));
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

document.addEventListener('mouseleave', () => (cursorX = 0));
