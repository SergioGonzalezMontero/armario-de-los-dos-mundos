/**
 * Experiencia y subida de nivel.
 */
import { playTone } from '../audio/audio.js';
import { player, state } from '../core/state.js';
import { maxHealth, xpToNextLevel } from './stats.js';
import { burst } from '../render/particles.js';
import { refreshHud } from '../ui/hud.js';

/**
 * Suma experiencia y sube de nivel las veces que haga falta.
 */
export function gainXp(amount) {
  state.hero.xp += amount;
  let leveledUp = 0;
  while (state.hero.xp >= xpToNextLevel()) {
    state.hero.xp -= xpToNextLevel();
    state.hero.level++;
    state.hero.points++;
    leveledUp = 1;
  }

  if (leveledUp) {
    state.health = Math.min(maxHealth(), state.health + Math.round(maxHealth() * 0.3));
    state.levelUpNoticeUntil = state.time + 12;
    setTimeout(() => {
      [196, 294, 392, 587].forEach((f, i) => setTimeout(() => playTone(f, f, 0.45, 0.07), i * 110));
    }, 150);
    burst(player.x, player.y + 1, player.z, '#e0b04c', 30, 5);
  }

  refreshHud();
}
