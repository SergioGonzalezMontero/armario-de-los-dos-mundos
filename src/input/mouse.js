/**
 * Ratón y arrastre sobre el lienzo.
 */
import { isTouch } from '../core/device.js';
import { clamp } from '../core/math.js';
import { input, state } from '../core/state.js';
import { toggleLock } from '../gameplay/targeting.js';
import { canvas, isPointerLocked, lockPointer } from './pointer-lock.js';
import { turnCamera } from '../render/camera.js';

let drag = null;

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

  if (isPointerLocked()) {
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
