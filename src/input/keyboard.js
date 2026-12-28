/**
 * Teclado: rellena el objeto input que lee la simulación.
 */
import { byId } from '../core/dom.js';
import { input, keysDown, player, state } from '../core/state.js';
import { swapWeapon } from '../gameplay/combat.js';
import { die } from '../gameplay/lifecycle.js';
import { toggleLock } from '../gameplay/targeting.js';
import { stick } from './stick.js';
import { cameraBehindPlayer, setFirstPerson } from '../render/camera.js';
import { togglePanel } from '../ui/panel.js';
import { pausedAt, setPaused, showPage } from '../ui/pause-menu.js';

export function pollKeyboard() {
  const pressed = (...c) => (c.some((q) => keysDown.has(q)) ? 1 : 0);
  input.x = pressed('KeyD', 'ArrowRight') - pressed('KeyA', 'ArrowLeft') + stick.x;
  input.z = pressed('KeyS', 'ArrowDown') - pressed('KeyW', 'ArrowUp') + stick.z;
}

addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.id === 'name') {
    return;
  }

  if (e.code === 'Escape' && (state.mode === 'play' || state.mode === 'pause')) {
    e.preventDefault();
    if (state.mode === 'play') {
      setPaused(true);
    } else if (performance.now() - pausedAt > 350) {
      if (byId('p1').hidden) {
        showPage(1);
      } else {
        setPaused(false);
      }
    }

    return;
  }

  if (
    ((e.code === 'Tab' || e.code === 'KeyK') &&
      (state.mode === 'play' || (state.mode === 'skills' && e.code !== 'Tab'))) ||
    (e.code === 'Escape' && state.mode === 'skills')
  ) {
    e.preventDefault();
    togglePanel(state.mode === 'play');
    return;
  }

  if (state.mode === 'play' && !e.repeat) {
    if (e.code === 'KeyJ' || e.code === 'KeyX') {
      input.attack = true;
    }

    if (e.code === 'KeyQ') {
      input.hide = true;
    }

    if (e.code === 'KeyE') {
      swapWeapon();
    }

    if (e.code === 'KeyV') {
      setFirstPerson(!state.firstPerson);
    }

    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      input.roll = true;
    }

    if (e.code === 'KeyT') {
      toggleLock();
    }

    if (e.code === 'KeyF') {
      input.drink = true;
    }

    if (e.code === 'KeyC' && !state.firstPerson) {
      cameraBehindPlayer();
      state.lastLookAt = -9;
    }
  }

  if (/^Arrow|^Space$/.test(e.code) && state.mode === 'play') {
    e.preventDefault();
  }

  if (e.code === 'Space' && state.mode === 'play' && !e.repeat) {
    input.jump = player.jumpHeld = true;
  }

  if (e.code === 'KeyR' && !e.repeat && state.mode === 'play') {
    die();
  }

  keysDown.add(e.code);
});

addEventListener('keyup', (e) => {
  keysDown.delete(e.code);
  if (e.code === 'Space') {
    player.jumpHeld = false;
  }
});

addEventListener('blur', () => {
  if (state.mode === 'play') {
    setPaused(true);
  }

  keysDown.clear();
  state.aiming = false;
  player.jumpHeld = false;
  stick.x = stick.z = 0;
});
