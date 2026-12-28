/**
 * Panel de personaje, equipo y mejoras.
 */
import { animateFrame } from '../animation/pose.js';
import { playTone } from '../audio/audio.js';
import { byId } from '../core/dom.js';
import { keysDown, state } from '../core/state.js';
import { GEAR, SLOTS } from '../data/gear.js';
import { OUTFITS } from '../data/looks.js';
import { ATTRIBUTES, SKILLS } from '../data/progression.js';
import { swapWeapon } from '../gameplay/combat.js';
import { saveGame } from '../gameplay/save.js';
import {
  defense,
  heroName,
  maxHealth,
  sanityDuration,
  weaponDamage,
  xpToNextLevel,
} from '../gameplay/stats.js';
import { lockPointer, releasePointer } from '../input/pointer-lock.js';
import { applyAppearance } from './appearance.js';
import { refreshHud } from './hud.js';

export function togglePanel(visible) {
  if (visible && state.mode !== 'play') {
    return;
  }

  if (!visible) {
    byId('panel').hidden = true;
    if (state.mode === 'skills') {
      state.mode = 'play';
    }

    state.lastFrameAt = 0;
    return;
  }

  state.mode = 'skills';
  keysDown.clear();
  releasePointer();
  state.levelUpNoticeUntil = 0;
  byId('pname').textContent = heroName() + ', nivel ' + state.hero.level;
  byId('have').textContent = state.hero.points
    ? `Tienes ${state.hero.points} ${state.hero.points === 1 ? 'punto' : 'puntos'} para repartir.`
    : `Faltan ${xpToNextLevel() - state.hero.xp} de experiencia para el próximo nivel.`;
  const defenseNow = defense();
  byId('stats').innerHTML = [
    [Math.ceil(state.health) + ' / ' + maxHealth(), 'Vida'],
    [state.hero.weapon ? weaponDamage(state.hero.weapon) : '—', 'Daño'],
    [defenseNow, `Defensa (−${Math.round(100 - 5000 / (50 + defenseNow))} % de daño)`],
    [Math.round(sanityDuration()) + ' s', 'Aguante en las tinieblas'],
  ]
    .map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`)
    .join('');
  const row = (n, t, b, off) =>
    `<div class="sk${off ? ' off' : ''}"><b>${n}</b><span>${t}</span>${b}</div>`;
  byId('gear').innerHTML =
    row(
      'Arma',
      state.hero.weapon
        ? {
            hacha: 'Hacha, 20 de daño base',
            arco: 'Arco, 14 de daño base a distancia',
            espada: 'Espada, 12 de daño base y más rápida',
          }[state.hero.weapon]
        : 'Vacío',
      state.hero.weapons.length > 1 ? '<button data-w="1">Cambiar</button>' : '',
      !state.hero.weapon,
    ) +
    Object.entries(SLOTS)
      .map(([s, n]) => {
        const i = state.hero.equipped[s];
        const own = state.hero.inventory.filter((k) => GEAR[k]?.[0] === s);
        return row(
          n,
          i
            ? `${GEAR[i][1]}, defensa +${GEAR[i][2]}${GEAR[i][4] ? '. ' + GEAR[i][4] : ''}`
            : 'Vacío',
          own.length > 1 ? `<button data-s="${s}">Cambiar</button>` : '',
          !i,
        );
      })
      .join('');
  const dots = (l, m) => `<em>${'●'.repeat(l) + '○'.repeat(m - l)}</em>`;
  const upgradeButton = (a, k, on) =>
    `<button data-${a}="${k}" ${on ? '' : 'disabled'}>Mejorar</button>`;
  byId('attr').innerHTML = Object.entries(ATTRIBUTES)
    .map(([k, [n, t]]) =>
      row(
        n + ' ' + dots(state.hero.attributes[k], 5),
        t,
        upgradeButton('a', k, state.hero.points && state.hero.attributes[k] < 5),
      ),
    )
    .join('');
  byId('lookp').innerHTML =
    row(
      'Personaje',
      state.profile.girl ? 'Chica' : 'Chico',
      '<button data-g="1">Cambiar</button>',
    ) + row('Ropa', OUTFITS[state.profile.col]?.[1] || '', '<button data-c="1">Cambiar</button>');
  byId('list').innerHTML = Object.entries(SKILLS)
    .map(([k, [n, , t]]) => {
      const l = state.hero.skills[k];
      return l
        ? row(
            n + ' ' + dots(l, 3),
            l < 3
              ? t[l - 1] + '. Siguiente: ' + t[l].toLowerCase() + '.'
              : t[2] + '. Nivel máximo.',
            upgradeButton('k', k, state.hero.points && l < 3),
          )
        : row('Por descubrir', 'Busca su altar en el camino.', '', true);
    })
    .join('');
  byId('panel').hidden = false;
}

byId('skills').onclick = (e) => {
  e.currentTarget.blur();
  togglePanel(state.mode === 'play');
};

byId('close').onclick = () => {
  togglePanel(false);
  lockPointer();
};

byId('panel').addEventListener('click', (e) => {
  const q = e.target.dataset || {};
  let id;
  if (q.g) {
    state.profile.girl = !state.profile.girl;
    applyAppearance();
    animateFrame(0);
    id = '[data-g]';
  } else if (q.c) {
    state.profile.col = (state.profile.col + 1) % OUTFITS.length;
    applyAppearance();
    animateFrame(0);
    id = '[data-c]';
  } else if (q.w) {
    swapWeapon();
    id = '[data-w]';
  } else if (q.s) {
    const own = state.hero.inventory.filter((k) => GEAR[k]?.[0] === q.s);
    state.hero.equipped[q.s] = own[(own.indexOf(state.hero.equipped[q.s]) + 1) % own.length];
    id = `[data-s=${q.s}]`;
  } else if (q.k && state.hero.points && state.hero.skills[q.k] < 3) {
    state.hero.points--;
    state.hero.skills[q.k]++;
    id = `[data-k=${q.k}]`;
  } else if (q.a && state.hero.points && state.hero.attributes[q.a] < 5) {
    state.hero.points--;
    state.hero.attributes[q.a]++;
    if (q.a === 'vit') {
      state.health += 15;
    }

    id = `[data-a=${q.a}]`;
  } else {
    return;
  }

  playTone(260, 520, 0.25, 0.07);
  refreshHud();
  saveGame();
  const y = byId('panel').scrollTop;
  state.mode = 'play';
  togglePanel(true);
  byId('panel').scrollTop = y;
  byId('panel').querySelector(id)?.focus({
    preventScroll: true,
  });
});

byId('lvup').onclick = () => togglePanel(true);
