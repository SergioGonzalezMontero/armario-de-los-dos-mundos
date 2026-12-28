/**
 * Captura del ratón.
 */
import { isTouch } from '../core/device.js';
import { byId } from '../core/dom.js';
import { state } from '../core/state.js';

export const canvas = byId('c');
export const isPointerLocked = () => document.pointerLockElement === canvas;

/**
 * Algunos navegadores incrustados no dejan capturar el ratón.
 * En ese caso la vista sigue al ratón sin capturarlo.
 */
let lockDenied = false;
export const isFreeLook = () => lockDenied && !isPointerLocked();
export const hasMouseLook = () => isPointerLocked() || lockDenied;

const requestLock = (onError) => {
  try {
    canvas.requestPointerLock?.()?.catch?.(onError);
  } catch {}
};

export const lockPointer = () => {
  if (!isTouch && !lockDenied) {
    requestLock(() =>
      setTimeout(() => {
        if (state.mode === 'play' && !isPointerLocked()) {
          requestLock(() => (lockDenied = true));
        }
      }, 1300),
    );
  }
};

export const releasePointer = () => {
  if (isPointerLocked()) {
    document.exitPointerLock();
  }
};
