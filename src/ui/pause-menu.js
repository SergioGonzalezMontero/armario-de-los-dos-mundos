/**
 * Pausa, ajustes y controles.
 */
import { applyVolume, playTone, updateDrone, wakeAudio } from '../audio/audio.js';
import { isTouch } from '../core/device.js';
import { byId } from '../core/dom.js';
import { saveOptions, settings } from '../core/settings.js';
import { keysDown, player, state } from '../core/state.js';
import { die, respawn } from '../gameplay/lifecycle.js';
import { saveGame, serializeGame } from '../gameplay/save.js';
import { maxHealth } from '../gameplay/stats.js';
import { isPointerLocked, lockPointer, releasePointer } from '../input/pointer-lock.js';
import { stick } from '../input/stick.js';
import { drawStick } from '../input/touch.js';
import { floatingTexts } from './floating-text.js';
import { drawBars } from './hud.js';
import { drawMenu, startGame } from './start-menu.js';

export let pausedAt = 0;

export const showPage = (number) => {
  for (const i of [1, 2, 3]) {
    byId('p' + i).hidden = i !== number;
  }

  byId('pnew').className = '';
  byId('pnew').textContent = 'Empezar de nuevo';
  byId('p' + number)
    .querySelector('button,input')
    .focus({
      preventScroll: true,
    });
};

export function setPaused(paused) {
  if (paused) {
    if (state.mode !== 'play') {
      return;
    }

    state.mode = 'pause';
    pausedAt = performance.now();
    keysDown.clear();
    state.aiming = player.jumpHeld = false;
    stick.x = stick.z = 0;
    drawStick();
    releasePointer();
  } else {
    if (state.mode !== 'pause') {
      return;
    }

    state.mode = 'play';
    state.lastFrameAt = 0;
    wakeAudio();
    lockPointer();
    document.activeElement?.blur?.();
  }

  byId('pause').hidden = byId('shade').hidden = !paused;
  if (paused) {
    showPage(1);
  }

  updateDrone();
}

document.addEventListener('pointerlockchange', () => {
  if (!isPointerLocked() && state.mode === 'play') {
    setPaused(true);
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    setPaused(true);
  }
});

byId('menub').onclick = () => setPaused(true);
byId('pgo').onclick = () => setPaused(false);
byId('popt').onclick = () => showPage(2);
byId('pkeys').onclick = () => showPage(3);

for (const b of document.querySelectorAll('.bk')) {
  b.onclick = () => showPage(1);
}

byId('pcp').onclick = () => {
  setPaused(false);
  die();
};

byId('pnew').onclick = (e) => {
  const b = e.currentTarget;
  if (b.className !== 'sure') {
    b.className = 'sure';
    b.textContent = '¿Seguro? Se borrará tu partida';
    return;
  }

  setPaused(false);
  state.transition = null;
  state.savedGame = null;
  state.mode = 'menu';
  startGame();
};

byId('pout').onclick = () => {
  saveGame();
  state.savedGame = serializeGame();
  byId('pause').hidden =
    byId('shade').hidden =
    byId('hud').hidden =
    byId('ban').hidden =
    byId('hint').hidden =
    byId('lvup').hidden =
      true;
  state.shownHint = '';
  state.transition = null;
  state.attack = null;
  state.mode = 'menu';
  respawn();
  state.health = maxHealth();
  state.sanity = 100;
  player.yaw = 0.35;
  document.body.classList.remove('touch');
  for (const f of floatingTexts.splice(0)) {
    f.e.remove();
  }

  drawBars();
  drawMenu();
  byId('card').hidden = false;
  updateDrone();
  byId('go').focus({
    preventScroll: true,
  });
};

byId('pfull').onclick = () => {
  try {
    (document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen()
    )?.catch?.(() => {
      byId('pfull').textContent = 'Aquí no se permite la pantalla completa';
    });
  } catch {
    byId('pfull').textContent = 'Aquí no se permite la pantalla completa';
  }
};

document.addEventListener(
  'fullscreenchange',
  () =>
    (byId('pfull').textContent = document.fullscreenElement
      ? 'Salir de pantalla completa'
      : 'Pantalla completa'),
);

const drawSettings = () => {
  byId('ofx').textContent = settings.fx + ' %';
  byId('oam').textContent = settings.am + ' %';
  byId('ose').textContent = settings.se + ' %';
};

for (const [id, k] of [
  ['vfx', 'fx'],
  ['vam', 'am'],
  ['vse', 'se'],
]) {
  byId(id).value = settings[k];
  byId(id).oninput = (e) => {
    settings[k] = +e.target.value;
    drawSettings();
    applyVolume();
    saveOptions();
  };

  byId(id).onchange = () => {
    if (k === 'fx') {
      playTone(420, 700, 0.2, 0.1);
    }
  };
}

byId('viy').checked = settings.iy;

byId('viy').onchange = (e) => {
  settings.iy = e.target.checked;
  saveOptions();
};

drawSettings();
byId('kl').innerHTML = (
  isTouch
    ? [
        ['Palanca', 'Moverte'],
        ['Arrastrar', 'Mirar'],
        ['Ataca', 'Golpear o disparar'],
        ['Esquiva', 'Evitar un golpe'],
        ['Fija', 'Fijar a un enemigo'],
        ['Frasco', 'Recuperar vida'],
        ['Oculta', 'Hacerte invisible'],
        ['Ojo', 'Primera persona'],
        ['Estrella', 'Equipo y mejoras'],
      ]
    : [
        ['WASD', 'Moverte'],
        ['Ratón', 'Mirar'],
        ['Espacio', 'Saltar; mantener para volar'],
        ['Clic o J', 'Atacar'],
        ['Clic derecho', 'Apuntar con el arco'],
        ['Mayús', 'Esquivar'],
        ['Botón central o T', 'Fijar enemigo'],
        ['E', 'Cambiar de arma'],
        ['F', 'Frasco de vida'],
        ['Q', 'Invisibilidad'],
        ['V', 'Primera persona'],
        ['C', 'Centrar la cámara'],
        ['Tab', 'Equipo y mejoras'],
        ['Escape', 'Pausa'],
      ]
)
  .map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`)
  .join('');
