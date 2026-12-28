/**
 * Armarios, objetos, puntos seguros, altares y cordura.
 */
import { playNoise, playTone } from '../audio/audio.js';
import { isTouch } from '../core/device.js';
import { clamp } from '../core/math.js';
import { player, state } from '../core/state.js';
import { GEAR } from '../data/gear.js';
import { CHECKPOINTS, SKILLS } from '../data/progression.js';
import { enemies } from '../enemies/models.js';
import { die } from './lifecycle.js';
import { gainXp } from './progression.js';
import { saveGame } from './save.js';
import { heroName, maxHealth, sanityDuration } from './stats.js';
import { burst } from '../render/particles.js';
import { floatText } from '../ui/floating-text.js';
import { drawBars, refreshHud } from '../ui/hud.js';
import { showBanner, showMessage } from '../ui/messages.js';
import { gate, key } from '../world/level.js';
import { altars, braziers, chests, pickups } from '../world/props.js';
import { closets, fireflies } from '../world/registry.js';
import { switchWorld } from '../world/switch-world.js';

/**
 * Cruza al otro mundo si se entra en un armario. Devuelve true si empieza la transición.
 */
export function useClosets({ wx, wz }) {
  if (Math.hypot(wx, wz) < 0.1) {
    state.closetArmed = true;
  }

  for (const closet of closets) {
    const near = Math.abs(player.x - closet.x) < 0.75 && Math.abs(player.y - closet.y) < 0.5;
    const g = player.z - closet.face;
    closet.want =
      Math.abs(player.x - closet.x) < 2 && g > -0.2 && g < 2.8 && Math.abs(player.y - closet.y) < 2;
    if (near && state.closetArmed && g > 0 && g < 0.42 && wz < -0.35) {
      state.closetArmed = false;
      playTone(180, 620, 0.5, 0.1);
      playTone(90, 50, 0.7, 0.12);
      state.transition = {
        t: 0,
        act() {
          player.x = closet.x;
          player.z = closet.face + 1.7;
          player.y = closet.y;
          player.vx = player.vy = player.vz = 0;
          player.yaw = Math.PI;
          state.lastLookAt = state.time;
          switchWorld(state.world === 'a' ? 'b' : 'a');
        },
      };
      return true;
    }
  }

  return false;
}

export function collectFireflies() {
  for (const firefly of fireflies) {
    if (
      !firefly.got &&
      (!firefly.w || firefly.w === state.world) &&
      Math.hypot(firefly.x - player.x, firefly.y - player.y - 0.6, firefly.z - player.z) < 0.95
    ) {
      firefly.got = true;
      firefly.g.visible = false;
      state.firefliesFound++;
      burst(firefly.x, firefly.y, firefly.z, '#ffd25e', 10);
      gainXp(10);
      if (state.world === 'b') {
        state.sanity = Math.min(100, state.sanity + 20);
        floatText(firefly.x, firefly.y + 0.6, firefly.z, '+20 cordura', '#7fe0d6');
      }

      playTone(880, 1320, 0.16, 0.07);
      setTimeout(() => playTone(1320, 1760, 0.2, 0.06), 90);
    }
  }
}

export function useKey() {
  if (
    !state.hasKey &&
    Math.hypot(
      key.position.x - player.x,
      key.position.y - player.y - 0.6,
      key.position.z - player.z,
    ) < 1.1
  ) {
    state.hasKey = true;
    key.visible = false;
    refreshHud();
    saveGame();
    [523, 659, 784].forEach((f, i) => setTimeout(() => playTone(f, f, 0.3, 0.09), i * 110));
  }

  if (
    state.hasKey &&
    !state.gateOpen &&
    state.world === 'a' &&
    Math.abs(player.x) < 1.6 &&
    Math.abs(player.z + 30) < 1.6
  ) {
    state.gateOpen = true;
    gate.off = true;
    refreshHud();
    saveGame();
    playTone(110, 220, 0.6, 0.1);
  }
}

export function reachCheckpoints() {
  CHECKPOINTS.forEach((q, i) => {
    if (
      i > state.checkpoint &&
      player.on &&
      -player.z >= q[2] - 1 &&
      Math.abs(player.x) < 6 &&
      player.y > q[1] - 0.1
    ) {
      state.checkpoint = i;
      state.checkpointWorld = state.world;
      if (state.hero.flasks < 3) {
        state.hero.flasks = 3;
        refreshHud();
      }

      saveGame();
    }
  });
}

export function collectWeapons() {
  for (const pickup of pickups) {
    if (
      !state.hero.weapons.includes(pickup.id) &&
      Math.hypot(pickup.x - player.x, pickup.z - player.z) < 1.1 &&
      Math.abs(player.y - pickup.y) < 1.2
    ) {
      state.hero.weapons.push(pickup.id);
      state.hero.weapon = pickup.id;
      burst(pickup.x, pickup.y + 1, pickup.z, '#fff4dc', 20);
      gainXp(8);
      showBanner(
        pickup.id === 'espada'
          ? 'Has encontrado una espada'
          : pickup.id === 'arco'
            ? 'Has encontrado un arco'
            : 'Has encontrado un hacha',
        pickup.id === 'arco'
          ? isTouch
            ? 'Dispara al centro de la pantalla.'
            : 'Clic para disparar y botón derecho para apuntar mejor.'
          : pickup.id === 'espada'
            ? isTouch
              ? 'Pulsa Ataca para usarla.'
              : 'Ataca con J o con un clic.'
            : isTouch
              ? 'Rompe la madera. Toca el arma para cambiar.'
              : 'Golpea más fuerte y rompe la madera. Cambia de arma con E.',
      );
      refreshHud();
      saveGame();
    }
  }
}

export function openChests() {
  for (const chest of chests) {
    if (
      !state.hero.inventory.includes(chest.id) &&
      Math.hypot(chest.x - player.x, chest.z - player.z) < 1.25 &&
      Math.abs(player.y - chest.y) < 1
    ) {
      const [s, n, d, , t] = GEAR[chest.id];
      state.hero.inventory.push(chest.id);
      const o = state.hero.equipped[s];
      if (!o || GEAR[o][2] < d) {
        state.hero.equipped[s] = chest.id;
      }

      burst(chest.x, chest.y + 0.6, chest.z, '#ffcf7a', 24);
      playTone(160, 90, 0.25, 0.1);
      gainXp(8);
      showBanner(n, `Defensa +${d}` + (t ? '. ' + t + '.' : '.') + ' Equipo puesto.');
      refreshHud();
      saveGame();
    }
  }
}

export function useAltars() {
  for (const altar of altars) {
    if (
      !state.hero.skills[altar.id] &&
      Math.hypot(altar.x - player.x, altar.z - player.z) < 1.35 &&
      Math.abs(player.y - altar.y) < 1.6
    ) {
      state.hero.skills[altar.id] = 1;
      burst(altar.x, altar.y + 1.2, altar.z, '#ffe9a8', 40, 5);
      gainXp(15);
      showBanner(
        `${heroName()} ha aprendido a ${SKILLS[altar.id][0].toLowerCase().replace('hacerte', 'hacerse')}`,
        isTouch && altar.id === 'invisible'
          ? 'Pulsa Oculta para que nadie te vea.'
          : isTouch && altar.id === 'salto'
            ? 'Usa el botón Salta.'
            : SKILLS[altar.id][1],
      );
      refreshHud();
      saveGame();
    }
  }
}

/* Devuelve true si las tinieblas acaban con el personaje */
export function drainSanity(dt) {
  if (state.world === 'b') {
    const b = state.sanity;
    let dr = 100 / sanityDuration();
    for (const enemy of enemies) {
      if (
        !enemy.dead &&
        enemy.kind === 'llorona' &&
        Math.hypot(enemy.x - player.x, enemy.z - player.z) < 5.5 &&
        Math.abs(enemy.y - player.y) < 3
      ) {
        dr *= 1.7;
      }
    }

    for (const brazier of braziers) {
      const n =
        Math.hypot(brazier.x - player.x, brazier.z - player.z) < 2.5 &&
        Math.abs(brazier.y - player.y) < 2;
      if (n && brazier.q > 0 && !brazier.out) {
        brazier.q -= dt / 5;
        dr = -22;
        if (brazier.q <= 0) {
          brazier.out = true;
          playTone(300, 60, 0.5, 0.06);
          playNoise(0.5, 500, 0.06);
        }
      } else {
        brazier.q = Math.min(1, brazier.q + dt / 26);
      }

      if (brazier.out && brazier.q > 0.97) {
        brazier.out = false;
      }
    }

    state.sanity = clamp(state.sanity - dt * dr, 0, 100);
    if (b > 0 && state.sanity <= 0) {
      state.madnessTimer = 0;
      showMessage('Has perdido la cordura. Busca un armario antes de que sea tarde.', 4);
    }

    if (state.sanity <= 0) {
      state.madnessTimer += dt;
      if (state.madnessTimer >= 1) {
        state.madnessTimer -= 1;
        const d = Math.max(1, Math.round(maxHealth() * 0.02));
        state.health -= d;
        floatText(player.x, player.y + 1.7, player.z, '-' + d, '#b48ad8');
        playTone(70, 48, 0.22, 0.1);
        if (state.health <= 0) {
          state.health = 0;
          showMessage('Las tinieblas te han consumido.');
          die();
          return true;
        }
      }
    }
  } else {
    state.sanity = Math.min(100, state.sanity + dt * 14);
  }

  drawBars();
  return false;
}
