/**
 * Captura del ratón.
 */
import { isTouch } from '../core/device.js';
import { byId } from '../core/dom.js';
import { state } from '../core/state.js';

export const canvas = byId('c');
export const isPointerLocked = () => document.pointerLockElement === canvas;

const requestLock = (onError) => {
  try {
    canvas.requestPointerLock?.()?.catch?.(onError);
  } catch {}
};

export const lockPointer = () => {
  if (!isTouch) {
    requestLock(() =>
      setTimeout(() => {
        if (state.mode === 'play' && !isPointerLocked()) {
          requestLock(() => {});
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
