/**
 * Pantalla inicial y creación del personaje.
 */
import { updateDrone, wakeAudio } from '../audio/audio.js';
import { isTouch } from '../core/device.js';
import { byId } from '../core/dom.js';
import { player, state } from '../core/state.js';
import { OUTFITS } from '../data/looks.js';
import { loadGame, saveGame } from '../gameplay/save.js';
import { clearProgress, startNewGame } from '../gameplay/session.js';
import { heroName } from '../gameplay/stats.js';
import { lockPointer } from '../input/pointer-lock.js';
import { cameraBehindPlayer } from '../render/camera.js';
import { camera } from '../render/scene.js';
import { applyAppearance } from './appearance.js';
import { refreshHud } from './hud.js';
import { switchWorld } from '../world/switch-world.js';

export function startGame() {
  wakeAudio();
  if (state.mode === 'won' || (state.mode === 'menu' && !state.savedGame)) {
    startNewGame();
    applyAppearance();
  }

  state.savedGame = null;
  state.mode = 'play';
  player.yaw = Math.PI;
  cameraBehindPlayer();
  state.firstPerson = false;
  state.firstPersonBlend = 0;
  state.lastLookAt = -9;
  lockPointer();
  byId('card').hidden = true;
  byId('hud').hidden = false;
  document.body.classList.toggle('touch', isTouch);
  document.activeElement?.blur?.();
  updateDrone();
  refreshHud();
  saveGame();
}

byId('go').onclick = startGame;

byId('anew').onclick = () => {
  state.savedGame = null;
  clearProgress();
  player.x = player.y = 0;
  player.z = 3;
  player.yaw = 0.35;
  camera.ready = false;
  drawMenu();
};

export function drawMenu() {
  byId('make').hidden = !!state.savedGame;
  byId('anew').hidden = !state.savedGame;
  byId('go').textContent = state.savedGame ? 'Seguir con ' + heroName() : 'Jugar';
}

byId('cols').innerHTML = OUTFITS.map(
  ([c, n], i) =>
    `<button class="c" style="--c:${c}" aria-label="Ropa ${n.toLowerCase()}" aria-pressed="${!i}"></button>`,
).join('');

[...byId('cols').children].forEach(
  (b, i) =>
    (b.onclick = () => {
      state.profile.col = i;
      applyAppearance();
    }),
);

byId('boy').onclick = () => {
  state.profile.girl = false;
  applyAppearance();
};

byId('girl').onclick = () => {
  state.profile.girl = true;
  applyAppearance();
};

byId('name').oninput = (e) => (state.profile.name = e.target.value);

byId('name').onkeydown = (e) => {
  if (e.key === 'Enter') {
    startGame();
  }
};

/**
 * Prepara la pantalla inicial y ofrece continuar si hay partida guardada.
 */
export function boot() {
  switchWorld('a');
  let stored = null;
  try {
    stored = JSON.parse(localStorage.getItem('armario-partida'));
  } catch {}

  try {
    if (stored && loadGame(stored)) {
      state.savedGame = stored;
    }
  } catch {
    clearProgress();
  }

  if (!state.savedGame) {
    player.yaw = 0.35;
  }

  player.yaw = 0.35;
  applyAppearance();
  refreshHud();
  drawMenu();
  byId('go').disabled = false;
}
