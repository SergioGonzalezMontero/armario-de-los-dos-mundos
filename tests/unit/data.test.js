import { expect, it } from 'vitest';
import { ATTACK_TIMINGS, ENEMY_PLACEMENTS, ENEMY_TYPES } from '../../src/data/enemies.js';
import { GEAR, SLOTS } from '../../src/data/gear.js';
import { CHECKPOINTS, SKILLS } from '../../src/data/progression.js';

it('cada enemigo colocado es de un tipo que existe', () => {
  for (const [kind] of ENEMY_PLACEMENTS) {
    expect(ENEMY_TYPES).toHaveProperty(kind);
  }
});

it('hay un único jefe', () => {
  expect(ENEMY_PLACEMENTS.filter(([kind]) => kind === 'jefe')).toHaveLength(1);
});

it('cada ataque define preparación, duración, recuperación y espera', () => {
  for (const timing of Object.values(ATTACK_TIMINGS)) {
    expect(timing).toHaveLength(4);
  }
});

it('cada pieza de equipo va en una ranura válida', () => {
  for (const [slot] of Object.values(GEAR)) {
    expect(SLOTS).toHaveProperty(slot);
  }
});

it('los puntos seguros avanzan siempre hacia delante', () => {
  const distances = CHECKPOINTS.map(([, , distance]) => distance);
  expect(distances).toEqual([...distances].sort((a, b) => a - b));
});

it('cada habilidad describe sus tres niveles', () => {
  for (const [, , levels] of Object.values(SKILLS)) {
    expect(levels).toHaveLength(3);
  }
});
