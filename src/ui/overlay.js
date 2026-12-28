/**
 * Marcas sobre la escena: jefe, puntería, subida de nivel y fundido.
 */
import { isTouch } from '../core/device.js';
import { byId } from '../core/dom.js';
import { clamp, vec3 } from '../core/math.js';
import { player, state } from '../core/state.js';
import { boss } from '../enemies/roster.js';
import { camera } from '../render/scene.js';

export function drawOverlay() {
  {
    const b = boss.awake && !boss.dead && state.mode === 'play';
    byId('boss').hidden = !b;
    if (b) {
      byId('boss').lastElementChild.firstElementChild.style.transform =
        `scaleX(${clamp(boss.hp / boss.max, 0, 1)})`;
    }

    byId('cross').hidden = !(
      state.mode === 'play' &&
      !state.lockedEnemy &&
      state.hero.weapon === 'arco'
    );
    const m = byId('mark');
    m.hidden = !state.lockedEnemy || state.mode !== 'play';
    if (state.lockedEnemy) {
      const q = vec3(
        state.lockedEnemy.x,
        state.lockedEnemy.y + state.lockedEnemy.h * 0.55,
        state.lockedEnemy.z,
      ).project(camera);
      m.style.transform = `translate(${((q.x + 1) / 2) * innerWidth}px,${((1 - q.y) / 2) * innerHeight}px) rotate(45deg)`;
    }
  }

  {
    const s =
      state.hero.points > 0 && state.mode === 'play' && state.time < state.levelUpNoticeUntil;
    if (byId('lvup').hidden === s) {
      byId('lvup').hidden = !s;
    }

    if (s && byId('lvt').dataset.n !== state.hero.level + '/' + state.hero.points) {
      byId('lvt').dataset.n = state.hero.level + '/' + state.hero.points;
      byId('lvt').textContent = 'Nivel ' + state.hero.level;
      byId('lvs').innerHTML =
        `${state.hero.points} ${state.hero.points === 1 ? 'punto' : 'puntos'} para mejorar${isTouch ? '' : ' <kbd>Tab</kbd>'}`;
    }
  }

  byId('en').hidden = !(state.stamina < 0.98 && state.mode === 'play');
  byId('en').firstElementChild.style.width = clamp(state.stamina, 0, 1) * 100 + '%';
  if (!byId('ban').hidden && state.time > state.bannerUntil) {
    byId('ban').hidden = true;
  }
}

export function drawIris() {
  const I = byId('iris');
  if (state.transition) {
    const r = Math.hypot(innerWidth, innerHeight) * 0.6;
    const t = state.transition.t;
    const k = t < 0.42 ? 1 - t / 0.42 : clamp((t - 0.5) / 0.4, 0, 1);
    const q = r * k * k;
    const v = vec3(player.x, player.y + 0.8, player.z).project(camera);
    I.style.display = 'block';
    I.style.background = `radial-gradient(circle at ${(v.x + 1) * 50}% ${(1 - v.y) * 50}%,transparent ${q}px,#0a1a20 ${q + 3}px)`;
  } else if (I.style.display !== 'none') {
    I.style.display = 'none';
  }
}
