/**
 * Partida guardada en el navegador.
 */
import { createHero, state } from '../core/state.js';
import { CHECKPOINTS } from '../data/progression.js';
import { enemies } from '../enemies/models.js';
import { respawn } from './lifecycle.js';
import { clearProgress } from './session.js';
import { maxHealth } from './stats.js';
import { applyAppearance } from '../ui/appearance.js';
import { refreshHud } from '../ui/hud.js';
import { barricade, barricadeMesh, gate, key } from '../world/level.js';
import { targets } from '../world/props.js';
import { fireflies, occluders } from '../world/registry.js';

/** Súbela si cambia la forma de los datos: las partidas antiguas se descartan. */
const SAVE_VERSION = 4;

/**
 * Estado mínimo que hace falta para continuar la partida.
 */
export const serializeGame = () => ({
  v: SAVE_VERSION,
  cp: state.checkpoint,
  cw: state.checkpointWorld,
  key: state.hasKey,
  open: state.gateOpen,
  planks: barricade.off,
  got: fireflies.flatMap((firefly, i) => (firefly.got ? [i] : [])),
  dead: enemies.flatMap((enemy, i) => (enemy.dead && !enemy.summoned ? [i] : [])),
  hero: state.hero,
  who: state.profile,
});

export const saveGame = () => {
  try {
    localStorage.setItem('armario-partida', JSON.stringify(serializeGame()));
  } catch {}
};

/**
 * Restaura una partida guardada. Devuelve false si no es válida.
 */
export function loadGame(data) {
  if (data?.v !== SAVE_VERSION || !(data.cp >= 0 && data.cp < CHECKPOINTS.length)) {
    return false;
  }

  clearProgress();
  state.checkpoint = data.cp;
  state.checkpointWorld = data.cw === 'b' ? 'b' : 'a';
  state.hasKey = !!data.key;
  state.gateOpen = gate.off = !!data.open;
  key.visible = !state.hasKey;
  if (data.planks) {
    barricade.off = true;
    barricadeMesh.visible = false;
    occluders.find((o) => o[0] === barricadeMesh)[4] = -99;
  }

  for (const i of data.got || []) {
    const f = fireflies[i];
    if (f) {
      f.got = true;
      f.g.visible = false;
      state.firefliesFound++;
    }
  }

  for (const i of data.dead || []) {
    const f = enemies[i];
    if (f) {
      f.dead = true;
      f.g.visible = false;
    }
  }

  const base = createHero();
  const savedHero = data.hero || {};
  state.hero = {
    ...base,
    ...savedHero,
    skills: {
      ...base.skills,
    },
    attributes: {
      ...base.attributes,
      ...savedHero.attributes,
    },
    equipped: {
      ...savedHero.equipped,
    },
    inventory: [...(savedHero.inventory || [])],
    weapons: [...(savedHero.weapons || [])],
    targets: [...(savedHero.targets || [])],
    flasks: 3,
  };
  if (state.checkpoint > 5) {
    if (!state.hero.weapons.includes('arco')) {
      state.hero.weapons.push('arco');
    }

    if (!state.hero.targets.includes('piedra')) {
      state.hero.targets.push('piedra');
    }
  }

  for (const target of targets) {
    if (state.hero.targets.includes(target.id)) {
      target.on = true;
      target.c.material.color.set('#6ff0dc');
      state.hiddenPlatformRise = 1;
    }
  }

  for (const k in base.skills) {
    state.hero.skills[k] = savedHero.skills?.[k] || 0;
  }

  state.profile = {
    name: '',
    girl: false,
    col: 0,
    ...data.who,
  };
  respawn();
  state.health = maxHealth();
  state.sanity = 100;
  applyAppearance();
  refreshHud();
  return true;
}
