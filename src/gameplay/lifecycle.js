/**
 * Morir, reaparecer y ganar.
 */
import { playTone } from '../audio/audio.js';
import { prefersCalm } from '../core/device.js';
import { byId } from '../core/dom.js';
import { player, state } from '../core/state.js';
import { CHECKPOINTS } from '../data/progression.js';
import { enemies } from '../enemies/models.js';
import { clearHazards } from './hazard-pool.js';
import { heroName, maxHealth } from './stats.js';
import { releasePointer } from '../input/pointer-lock.js';
import { cameraBehindPlayer } from '../render/camera.js';
import { camera } from '../render/scene.js';
import { refreshHud } from '../ui/hud.js';
import { bulbMaterial, crate } from '../world/level.js';
import { braziers } from '../world/props.js';
import { fireflies } from '../world/registry.js';
import { switchWorld } from '../world/switch-world.js';

/**
 * Funde a negro y reaparece en el último punto seguro.
 */
export function die(byFalling) {
  if (state.transition) {
    return;
  }

  playTone(260, 60, 0.5, 0.12);
  player.vx = player.vz = 0;
  state.diedFalling = byFalling;
  state.transition = {
    t: 0,
    act() {
      respawn();
      if (state.diedFalling && state.health > maxHealth() * 0.15) {
        state.health = Math.round(state.health - maxHealth() * 0.15);
      } else {
        state.health = maxHealth();
      }

      state.sanity = 100;
      state.diedFalling = 0;
      refreshHud();
    },
  };
}

export function respawn() {
  const spot = CHECKPOINTS[state.checkpoint];
  player.x = spot[0];
  player.y = spot[1];
  player.z = -spot[2];
  player.vx = player.vy = player.vz = 0;
  player.yaw = Math.PI;
  player.on = null;
  player.climb = 0;
  state.stamina = 1;
  state.invulnerableFor = 1.5;
  state.invisibleFor = state.detection = 0;
  state.attack = null;
  if (state.world !== state.checkpointWorld) {
    switchWorld(state.checkpointWorld);
  }

  if (state.checkpoint === 3) {
    crate.x = 2;
    crate.z = -45.5;
  }

  state.lockedEnemy = null;
  state.aiming = false;
  player.roll = 0;
  state.hero.flasks = 3;
  clearHazards();
  for (const enemy of enemies) {
    if (enemy.summoned) {
      enemy.dead = true;
      enemy.g.visible = false;
    }

    if (!enemy.dead) {
      enemy.x = enemy.hx;
      enemy.z = enemy.hz;
      enemy.hp = enemy.max;
      enemy.vx = enemy.vz = 0;
      enemy.stage = enemy.name = '';
      enemy.phase = 1;
      enemy.awake = false;
      enemy.cooldown = 1;
    }
  }

  for (const brazier of braziers) {
    brazier.q = 1;
    brazier.out = false;
  }

  camera.ready = false;
  if (state.firstPerson) {
    state.firstPerson = false;
    byId('eye').setAttribute('aria-pressed', false);
  }

  state.firstPersonBlend = 0;
  cameraBehindPlayer();
}

export function win() {
  state.mode = 'won';
  releasePointer();
  if (state.firstPerson) {
    state.firstPerson = false;
  }

  state.wonAt = state.time;
  byId('hint').hidden = true;
  bulbMaterial.color.set('#ffe9b0');
  [392, 523, 659, 784, 1047].forEach((f, i) =>
    setTimeout(() => playTone(f, f, 0.7, 0.08), i * 170),
  );
  try {
    localStorage.removeItem('armario-partida');
  } catch {}

  setTimeout(
    () => {
      byId('title').textContent = heroName() + ' ha encendido el farol';
      byId('msg').textContent =
        `La luz llega a los dos mundos. Nivel ${state.hero.level}, con ${state.firefliesFound} de ${fireflies.length} luciérnagas.`;
      byId('keys').hidden = byId('make').hidden = true;
      byId('go').textContent = 'Jugar otra vez';
      byId('anew').hidden = true;
      byId('card').hidden = false;
    },
    prefersCalm ? 600 : 3000,
  );
}
