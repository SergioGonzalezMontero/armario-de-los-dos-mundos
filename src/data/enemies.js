/**
 * Tipos de enemigo, dónde aparecen y duración de sus ataques.
 */

export const ENEMY_TYPES = {
  zarza: {
    hp: 36,
    d: 13,
    xp: 9,
    h: 1.3,
    moveSpeed: 2.3,
    sightRange: 6.5,
  },
  sombra: {
    hp: 50,
    d: 18,
    xp: 14,
    h: 2.3,
    moveSpeed: 2.5,
    sightRange: 7.5,
  },
  acecha: {
    hp: 58,
    d: 23,
    xp: 20,
    h: 1.4,
    moveSpeed: 3.5,
    sightRange: 9.5,
  },
  llorona: {
    hp: 46,
    d: 17,
    xp: 22,
    h: 2.6,
    moveSpeed: 1.9,
    sightRange: 11,
  },
  verdugo: {
    hp: 190,
    d: 38,
    xp: 45,
    h: 3,
    moveSpeed: 1.4,
    sightRange: 8.5,
  },
  jefe: {
    hp: 1500,
    d: 34,
    xp: 150,
    h: 4.3,
    moveSpeed: 2.5,
    sightRange: 16,
  },
};

export const ENEMY_PLACEMENTS = [
  ['sombra', 2.6, 0, 12.4, 1.6, 0.9],
  ['zarza', -2.5, 0, 28, 2.2, 1.6],
  ['zarza', 2.6, 0, 23.8, 1.6, 1.2],
  ['sombra', -2, 0, 28.4, 2.6, 1.4],
  ['zarza', -1.5, 0, 46, 2.4, 2],
  ['sombra', 0, 2.7, 56.5, 3.8, 1.8],
  ['acecha', 1, 3.6, 91.5, 3.4, 1.8],
  ['verdugo', 0, -0.4, 106.8, 3.6, 2.4],
  ['llorona', -2, -0.4, 114.6, 3, 1.8],
  ['zarza', 2.6, 3.6, 125.5, 2, 2],
  ['zarza', -2.4, 3.6, 128, 2, 1.6],
  ['acecha', 2, 9, 138, 3, 1.4],
  ['jefe', 0, 9, 174.5, 5.4, 5.6],
  ['acecha', 0.8, 0, 47.6, 2.6, 1.8],
  ['llorona', 3.4, 2.7, 57.6, 1.2, 1.2],
  ['sombra', 2.6, 3.6, 98.2, 1.8, 1],
  ['sombra', -2.6, 9, 151.4, 1.6, 1],
  ['acecha', -4, 9, 172, 9, 9, 1],
  ['acecha', 4, 9, 172, 9, 9, 1],
];

/* Ataques: [preparación, duración, recuperación, espera] */
export const ATTACK_TIMINGS = {
  carga: [0.55, 0.5, 0.8, 1.5],
  zarpa: [0.42, 0.2, 0.5, 0.8],
  tras: [0.4, 0.05, 0, 0.1],
  salto: [0.62, 0.46, 0.85, 1.8],
  orbe: [0.75, 0.1, 0.5, 2],
  grito: [0.6, 0.15, 0.7, 1.5],
  mazo: [1, 0.25, 1.35, 0.8],
  embiste: [0.75, 0.75, 1.2, 1.4],
  rugido: [0, 2, 0.3, 0.4],
  tajo: [0.5, 0.24, 0.3, 0.2],
  tajo2: [0.3, 0.24, 0.95, 0.5],
  lanza: [0.62, 0.5, 0.2, 0],
  lanza1: [0.62, 0.5, 1.15, 0.5],
  golpe: [0.85, 0.2, 1.1, 0.5],
  lluvia: [0.7, 0.1, 0.9, 0.6],
  grieta: [0.6, 2.1, 0.9, 0.5],
  niebla: [0.5, 0.1, 0.05, 0],
};
