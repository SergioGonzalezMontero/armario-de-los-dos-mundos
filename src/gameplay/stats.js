/**
 * Fórmulas del personaje: vida, daño, defensa, cordura y nivel.
 */
import { state } from '../core/state.js';
import { GEAR } from '../data/gear.js';

const wornGear = () => Object.values(state.hero.equipped).filter((i) => GEAR[i]);
const gearBonus = (stat) => wornGear().reduce((a, i) => a + (GEAR[i][3][stat] || 0), 0);
export const maxHealth = () => 100 + 8 * (state.hero.level - 1) + 15 * state.hero.attributes.vit;
export const defense = () =>
  wornGear().reduce((a, i) => a + GEAR[i][2], 0) + 4 * state.hero.attributes.def;
export const weaponDamage = (weapon) =>
  (weapon === 'hacha' ? 20 : weapon === 'arco' ? 14 : weapon ? 12 : 0) +
  2 * (state.hero.level - 1) +
  4 * state.hero.attributes.fue +
  gearBonus('f');
export const speedFactor = () => 1 + gearBonus('v');

/**
 * La defensa reduce el daño con rendimientos decrecientes: 50 / (50 + defensa).
 */
export const damageTaken = (damage) => Math.max(1, Math.round((damage * 50) / (50 + defense())));

export const sanityDuration = () =>
  (45 * (1 + 0.25 * state.hero.attributes.vol)) / (1 - gearBonus('c'));
export const xpToNextLevel = () => 20 + 8 * state.hero.level;
export const heroName = () => state.profile.name.trim() || (state.profile.girl ? 'Alba' : 'Elías');
