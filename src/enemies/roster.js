/**
 * Crea los enemigos del nivel.
 */
import { ENEMY_PLACEMENTS } from '../data/enemies.js';
import { enemies, spawnEnemy } from './models.js';

for (const a of ENEMY_PLACEMENTS) {
  spawnEnemy(...a);
}

export const boss = enemies.find((enemy) => enemy.boss);
