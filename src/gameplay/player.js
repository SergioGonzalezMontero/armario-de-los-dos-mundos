/**
 * Movimiento y acciones del personaje.
 */
import { playNoise, playTone } from '../audio/audio.js';
import { clamp, wrapAngle } from '../core/math.js';
import { input, player, state } from '../core/state.js';
import { shootArrow } from './archery.js';
import { meleeStrike } from './combat.js';
import { PLAYER_HEIGHT, PLAYER_RADIUS, isSolidActive, overlapsPlayer } from './physics.js';
import { maxHealth, speedFactor } from './stats.js';
import { setFirstPerson } from '../render/camera.js';
import { burst } from '../render/particles.js';
import { floatText } from '../ui/floating-text.js';
import { refreshHud } from '../ui/hud.js';
import { showMessage } from '../ui/messages.js';
import { movers, solids } from '../world/registry.js';
import { WATER } from '../world/water.js';

export function movePlatforms() {
  for (const platform of movers) {
    if (!platform.mv) {
      continue;
    }

    const [a, b, c] = platform.mv(state.time);
    const X = platform.bx + a;
    const Y = platform.by + b;
    const Z = platform.bz + c;
    platform.dx = X - platform.x;
    platform.dy = Y - platform.y;
    platform.dz = Z - platform.z;
    platform.x = X;
    platform.y = Y;
    platform.z = Z;
    if (player.on === platform && isSolidActive(platform)) {
      player.x += platform.dx;
      player.y += platform.dy;
      player.z += platform.dz;
    }
  }
}

/**
 * Avanza el fundido entre mundos. Devuelve true mientras el personaje no puede moverse.
 */
export function advanceTransition(dt) {
  if (!state.transition) {
    return false;
  }

  state.transition.t += dt;
  if (state.transition.t >= 0.42 && !state.transition.done) {
    state.transition.done = true;
    state.transition.act();
  }

  if (state.transition.t >= 0.9) {
    state.transition = null;
  } else if (!state.transition.done || state.transition.t < 0.55) {
    player.vx = player.vz = 0;
    return true;
  }

  return false;
}

/**
 * Dirección deseada en coordenadas del mundo, según la entrada y el giro de la cámara.
 */
export function wishDirection() {
  let inputX = input.x;
  let inputZ = input.z;
  const length = Math.hypot(inputX, inputZ);
  if (length > 1) {
    inputX /= length;
    inputZ /= length;
  }

  const cos = Math.cos(state.cameraYaw);
  const sin = Math.sin(state.cameraYaw);
  return {
    wx: inputX * cos + inputZ * sin,
    wz: inputZ * cos - inputX * sin,
  };
}

/**
 * Aceleración exponencial: responde igual a cualquier velocidad de simulación.
 */
export function accelerate({ wx, wz }, inWater, dt) {
  const targetSpeed = inWater
    ? 2.6 + state.hero.skills.nadar * 0.9
    : player.climb > 0
      ? 2.4
      : 5.2 * speedFactor();
  const blend = 1 - Math.exp(-dt * (player.on ? 14 : 7));
  player.vx += (wx * targetSpeed - player.vx) * blend;
  player.vz += (wz * targetSpeed - player.vz) * blend;
}

function launchUpwards(velocity) {
  player.vy = velocity;
  player.jumpBuffer = 0;
  player.airTime = 1;
  player.on = null;
  state.squash = -0.22;
  playTone(320, 560, 0.14, 0.07);
}

/**
 * Salto con margen: "jump buffer" (pulsar un poco antes) y "coyote time" (un poco después).
 */
export function jump(inWater, dt) {
  const jumpLevel = state.hero.skills.salto;
  if (input.jump && !jumpLevel && !inWater) {
    input.jump = false;
    showMessage('Todavía no sabes saltar.');
  }

  player.jumpBuffer = input.jump ? 0.12 : player.jumpBuffer - dt;
  input.jump = false;
  player.airTime = player.on ? 0 : player.airTime + dt;
  player.hop -= dt;
  player.climb -= dt;
  if (player.on || inWater || player.climb > 0) {
    player.usedDoubleJump = false;
  }

  if (player.jumpBuffer > 0) {
    if (inWater) {
      if (player.y > WATER.y - 1.1) {
        launchUpwards(7.8);
        player.hop = 0.3;
      }
    } else if (player.airTime < 0.11) {
      launchUpwards(jumpLevel > 1 ? 9.6 : 8.7);
    } else if (jumpLevel > 2 && !player.usedDoubleJump && player.climb <= 0) {
      player.usedDoubleJump = true;
      launchUpwards(8.4);
      burst(player.x, player.y, player.z, '#fff4dc', 8, 2);
    }
  }
}

/**
 * Velocidad vertical: flotar, trepar, volar o caer.
 */
export function updateVerticalSpeed(inWater, dt) {
  player.fly = false;
  if (inWater && player.hop <= 0) {
    player.vy +=
      (clamp((WATER.y - 0.75 - player.y) * 4, -3, 3.4) - player.vy) * Math.min(1, dt * 7);
  } else if (player.climb > 0) {
    const l = state.hero.skills.escalar;
    player.vy = 2 + 0.65 * l;
    state.stamina -= dt / [0, 2.9, 4.5, 7][l];
    if (state.stamina <= 0) {
      player.climb = 0;
    }
  } else if (
    player.jumpHeld &&
    !player.on &&
    player.vy < 1.3 &&
    state.hero.skills.volar &&
    state.stamina > 0 &&
    player.airTime > 0.2
  ) {
    player.fly = true;
    player.vy += (1.5 - player.vy) * Math.min(1, dt * 9);
    state.stamina -= dt / [0, 1.4, 2.2, 3.2][state.hero.skills.volar];
  } else {
    player.vy = Math.max(
      -22,
      player.vy - (player.vy > 0 && !player.jumpHeld && player.vy < 5 ? 34 : 22) * dt,
    );
  }

  if (player.on || inWater) {
    state.stamina = Math.min(1, state.stamina + dt * 1.8);
  }
}

/**
 * Esquiva: un impulso corto en el que nada alcanza al personaje.
 */
export function dodge({ wx, wz }, inWater, dt) {
  /* esquiva: un impulso corto en el que nada te alcanza */
  player.rollCooldown -= dt;
  if (
    input.roll &&
    player.rollCooldown <= 0 &&
    player.on &&
    !inWater &&
    player.climb <= 0 &&
    !(state.attack && state.attack.bow)
  ) {
    const l = Math.hypot(wx, wz);
    const a = player.yaw + (state.lockedEnemy && l < 0.1 ? Math.PI : 0);
    player.rx = l > 0.1 ? wx / l : Math.sin(a);
    player.rz = l > 0.1 ? wz / l : Math.cos(a);
    player.roll = 0.36;
    player.rollCooldown = 0.8;
    state.attack = null;
    playTone(260, 120, 0.18, 0.06);
    playNoise(0.16, 900, 0.05);
    burst(player.x, player.y + 0.1, player.z, '#8a8278', 7, 1.6);
  }

  input.roll = false;
  if (player.roll > 0) {
    player.roll -= dt;
    const s = 10.2 * (0.45 + 0.55 * Math.max(0, player.roll / 0.36));
    player.vx = player.rx * s;
    player.vz = player.rz * s;
  }
}

export function drinkFlask() {
  if (!input.drink) {
    return;
  }

  input.drink = false;
  if (state.hero.flasks > 0 && state.health < maxHealth()) {
    state.hero.flasks--;
    const q = Math.min(maxHealth() - state.health, Math.round(maxHealth() * 0.45));
    state.health += q;
    floatText(player.x, player.y + 1.8, player.z, '+' + q, '#8fd07a');
    burst(player.x, player.y + 1, player.z, '#ffc46b', 26, 3);
    playTone(330, 660, 0.4, 0.07);
    refreshHud();
  } else if (state.hero.flasks < 1) {
    showMessage('No te quedan frascos. Se rellenan en los puntos seguros.');
  }
}

export function fallAndLand(inWater, dt) {
  const previousGround = player.on;
  const fallSpeed = player.vy;
  player.y += player.vy * dt;
  player.on = null;
  for (const solid of solids) {
    if (isSolidActive(solid) && overlapsPlayer(solid)) {
      if (player.vy <= 0 && player.y > solid.y + solid.hy - 0.7) {
        player.y = solid.y + solid.hy;
        player.vy = 0;
      } else if (player.vy > 0) {
        player.y = solid.y - solid.hy - PLAYER_HEIGHT - 0.01;
        player.vy = 0;
      }
    }
  }

  if (player.vy <= 0) {
    for (const solid of solids) {
      if (
        isSolidActive(solid) &&
        Math.abs(player.x - solid.x) < PLAYER_RADIUS + solid.hx - 0.02 &&
        Math.abs(player.z - solid.z) < PLAYER_RADIUS + solid.hz - 0.02 &&
        Math.abs(player.y - (solid.y + solid.hy)) < 0.04
      ) {
        player.y = solid.y + solid.hy;
        player.vy = 0;
        player.on = solid;
        break;
      }
    }
  }

  if (player.inWater !== inWater) {
    player.inWater = inWater;
    burst(player.x, WATER.y, player.z, '#bff0ee', 16, 3);
  }

  if (player.on && !previousGround && fallSpeed < -4) {
    state.squash = 0.25;
    playTone(150, 90, 0.08, 0.05);
  }
}

export function faceDirection({ wx, wz }, dt) {
  if (state.lockedEnemy && player.roll <= 0) {
    const t = Math.atan2(state.lockedEnemy.x - player.x, state.lockedEnemy.z - player.z);
    player.yaw += wrapAngle(t - player.yaw) * Math.min(1, dt * 16);
  } else if (state.aiming && !state.attack && state.hero.weapon === 'arco') {
    player.yaw += wrapAngle(state.cameraYaw + Math.PI - player.yaw) * Math.min(1, dt * 16);
  } else if (state.attack && state.attack.bow) {
    player.yaw += wrapAngle(state.attack.yaw - player.yaw) * Math.min(1, dt * 20);
  } else if (wx * wx + wz * wz > 0.02) {
    const t = player.roll > 0 ? Math.atan2(player.rx, player.rz) : Math.atan2(wx, wz);
    const d = Math.atan2(Math.sin(t - player.yaw), Math.cos(t - player.yaw));
    player.yaw += d * Math.min(1, dt * 13);
  }
}

export function updateAttack(inWater, dt) {
  if (input.attack && state.firstPerson && state.hero.weapon !== 'arco') {
    setFirstPerson(false);
  }

  if (
    input.attack &&
    !state.attack &&
    state.hero.weapon === 'arco' &&
    !inWater &&
    player.climb <= 0 &&
    player.roll <= 0
  ) {
    state.attack = {
      t: 0,
      d: 0.62,
      bow: true,
      hit: false,
      yaw: state.lockedEnemy
        ? Math.atan2(state.lockedEnemy.x - player.x, state.lockedEnemy.z - player.z)
        : wrapAngle(state.cameraYaw + Math.PI),
    };
    playTone(90, 190, 0.2, 0.05);
  } else if (
    input.attack &&
    !state.attack &&
    state.hero.weapon &&
    !inWater &&
    player.climb <= 0 &&
    player.roll <= 0.12
  ) {
    const ax = state.hero.weapon === 'hacha';
    state.attack = {
      t: 0,
      d: ax ? 0.46 : 0.3,
      ax,
      hit: false,
    };
    playTone(ax ? 240 : 420, ax ? 90 : 150, 0.16, 0.08);
  }

  input.attack = false;
  if (state.attack) {
    state.attack.t += dt;
    if (!state.attack.hit && state.attack.t > state.attack.d * 0.38) {
      state.attack.hit = true;
      if (state.attack.bow) {
        shootArrow();
      } else {
        meleeStrike(state.attack.ax);
      }
    }

    if (state.attack.t > state.attack.d + 0.06) {
      state.attack = null;
    }
  }
}

export function updateInvisibility(dt) {
  if (state.invisibleFor > 0) {
    state.invisibleFor -= dt;
    if (state.invisibleFor <= 0) {
      state.invisibleCooldown = 4;
      refreshHud();
    }
  } else if (state.invisibleCooldown > 0 && (state.invisibleCooldown -= dt) <= 0) {
    refreshHud();
  }

  if (
    input.hide &&
    state.hero.skills.invisible &&
    state.invisibleFor <= 0 &&
    state.invisibleCooldown <= 0
  ) {
    state.invisibleFor = [0, 4, 6.5, 9][state.hero.skills.invisible];
    burst(player.x, player.y + 0.8, player.z, '#e8f6f4', 24);
    playTone(700, 240, 0.4, 0.07);
    refreshHud();
  }

  input.hide = false;
}
