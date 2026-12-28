/**
 * Controles táctiles.
 */
import { isTouch } from '../core/device.js';
import { byId } from '../core/dom.js';
import { input, player, state } from '../core/state.js';
import { swapWeapon } from '../gameplay/combat.js';
import { toggleLock } from '../gameplay/targeting.js';
import { stick } from './stick.js';
import { setFirstPerson } from '../render/camera.js';

for (const [k, f] of [
  ['rol', () => (input.roll = true)],
  ['lok', toggleLock],
  ['fl', () => (input.drink = true)],
]) {
  byId(k).addEventListener('pointerdown', (e) => {
    e.preventDefault();
    f();
  });
}

byId('eye').onclick = (e) => {
  e.currentTarget.blur();
  setFirstPerson(!state.firstPerson);
};

const padElement = byId('pad');
export const drawStick = () =>
  (byId('nub').style.transform = `translate(${stick.x * 38}px,${stick.z * 38}px)`);

const moveStick = (e) => {
  if (stick.id !== e.pointerId) {
    return;
  }

  const rect = padElement.getBoundingClientRect();
  const x = (e.clientX - rect.left - rect.width / 2) / 48;
  const z = (e.clientY - rect.top - rect.height / 2) / 48;
  const length = Math.max(1, Math.hypot(x, z));
  stick.x = x / length;
  stick.z = z / length;
  drawStick();
};

padElement.addEventListener('pointerdown', (e) => {
  stick.id = e.pointerId;
  try {
    padElement.setPointerCapture(e.pointerId);
  } catch {}

  moveStick(e);
});

padElement.addEventListener('pointermove', moveStick);

for (const n of ['pointerup', 'pointercancel']) {
  padElement.addEventListener(n, () => {
    stick.id = null;
    stick.x = stick.z = 0;
    drawStick();
  });
}

byId('jump').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  input.jump = player.jumpHeld = true;
});

for (const n of ['pointerup', 'pointercancel', 'pointerleave']) {
  byId('jump').addEventListener(n, () => (player.jumpHeld = false));
}

if (isTouch) {
  byId('keys').textContent =
    'Muévete con la palanca y arrastra para mirar. El ojo activa la primera persona.';
}

byId('hit').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  input.attack = true;
});

byId('inv').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  input.hide = true;
});

byId('weap').onclick = (e) => {
  e.currentTarget.blur();
  swapWeapon();
};
