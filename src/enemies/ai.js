/**
 * Comportamiento de los enemigos y del jefe.
 */
import { playGrowl, playNoise, playTone } from '../audio/audio.js';
import { clamp, wrapAngle } from '../core/math.js';
import { player, state } from '../core/state.js';
import { ATTACK_TIMINGS } from '../data/enemies.js';
import { enemies } from './models.js';
import { damagePlayer } from '../gameplay/combat.js';
import { clearHazards, spawnOrb, spawnRing, spawnZone } from '../gameplay/hazard-pool.js';
import { burst } from '../render/particles.js';
import { floatText } from '../ui/floating-text.js';
import { refreshHud } from '../ui/hud.js';
import { showBanner, showMessage } from '../ui/messages.js';

/**
 * Empieza la preparación de un ataque: el aviso que el jugador puede leer.
 */
function startAttack(enemy, attackName) {
  enemy.name = attackName;
  enemy.stage = 'wind';
  enemy.t = 0;
  enemy.hasHit = false;
  if (attackName === 'salto' || attackName === 'carga' || attackName === 'embiste') {
    playGrowl(enemy.kind === 'acecha' ? 2.1 : 1.1, 0.4);
  } else if (enemy.boss && attackName !== 'rugido') {
    playGrowl(0.75, 0.45);
  }

  if (attackName === 'mazo') {
    spawnZone(
      enemy.x + Math.sin(enemy.yaw) * 2,
      enemy.z + Math.cos(enemy.yaw) * 2,
      enemy.y,
      2.5,
      ATTACK_TIMINGS.mazo[0] + 0.06,
      enemy.damage,
    );
  }
}

const moveInTerritory = (enemy, x, z) => {
  enemy.x = clamp(x, enemy.hx - enemy.rx, enemy.hx + enemy.rx);
  enemy.z = clamp(z, enemy.hz - enemy.rz, enemy.hz + enemy.rz);
};

/**
 * Elige el siguiente ataque según el tipo de enemigo, la distancia y la fase.
 */
function chooseAttack(enemy, distance) {
  const kind = enemy.kind;
  const roll = Math.random();
  if (kind === 'zarza') {
    return distance < 5 ? 'carga' : 0;
  }

  if (kind === 'sombra') {
    return distance < 2.2
      ? 'zarpa'
      : distance < 7 && enemy.hp < enemy.max * 0.6 && enemy.altCooldown <= 0
        ? 'tras'
        : 0;
  }

  if (kind === 'acecha') {
    return distance < 1.7 ? 'zarpa' : distance < 6.8 ? 'salto' : 0;
  }

  if (kind === 'llorona') {
    return distance < 2.7 && enemy.altCooldown <= 0 ? 'grito' : distance < 11 ? 'orbe' : 0;
  }

  if (kind === 'verdugo') {
    return distance < 3.1 ? 'mazo' : distance < 8 && roll < 0.5 ? 'embiste' : 0;
  }

  /* El Astado: nunca repite y mezcla según la distancia y la fase */
  const options = distance < 3.4 ? ['tajo', 'tajo', 'golpe'] : ['lanza', 'lluvia', 'golpe'];
  if (enemy.phase > 1) {
    options.push('grieta', 'lluvia');
  }

  if (enemy.phase > 2) {
    options.push('niebla', 'niebla', 'lanza');
  }

  let choice;
  do {
    choice = options[Math.floor(Math.random() * options.length)];
  } while (choice === enemy.last);

  enemy.last = choice;
  if (choice === 'lanza') {
    enemy.combo = enemy.phase;
    choice = enemy.phase > 1 ? 'lanza' : 'lanza1';
  }

  return choice;
}

/**
 * Lo que ocurre en el instante en que se suelta el ataque.
 */
function releaseAttack(enemy, toX, toZ, distance) {
  /* lo que ocurre al soltar el ataque */
  const attackName = enemy.name;
  enemy.dx = toX / distance;
  enemy.dz = toZ / distance;
  if (attackName === 'tras' || attackName === 'niebla') {
    burst(enemy.x, enemy.y + 1, enemy.z, '#1c2a2c', 24, 3);
    const t = player.yaw + Math.PI + (Math.random() - 0.5) * 0.8;
    moveInTerritory(
      enemy,
      player.x + Math.sin(t) * (enemy.boss ? 2.4 : 1.7),
      player.z + Math.cos(t) * (enemy.boss ? 2.4 : 1.7),
    );
    burst(enemy.x, enemy.y + 1, enemy.z, '#1c2a2c', 24, 3);
    enemy.yaw = Math.atan2(player.x - enemy.x, player.z - enemy.z);
    enemy.altCooldown = 5;
    playTone(500, 90, 0.3, 0.08);
  }

  if (attackName === 'orbe') {
    spawnOrb(
      enemy.x + enemy.dx * 0.6,
      enemy.y + 1.7,
      enemy.z + enemy.dz * 0.6,
      Math.atan2(toX, toZ),
      4.4,
      1.5,
      enemy.damage,
    );
  }

  if (attackName === 'grito') {
    enemy.altCooldown = 6;
    playGrowl(2.4, 0.9);
    burst(enemy.x, enemy.y + 1.6, enemy.z, '#a8fff0', 34, 6);
    if (distance < 3.4 && player.roll <= 0) {
      state.sanity = Math.max(0, state.sanity - 18);
      floatText(player.x, player.y + 2.1, player.z, '-18 cordura', '#7fe0d6');
      damagePlayer(enemy.damage * 0.5, toX, toZ);
    }
  }

  if (attackName === 'golpe') {
    state.cameraShake = 0.8;
    playTone(70, 28, 0.6, 0.24);
    playNoise(0.4, 200, 0.2);
    for (let i = 0; i < enemy.phase; i++) {
      spawnRing(enemy.x, enemy.z, enemy.y, 26, i * 0.55);
    }

    burst(enemy.x, enemy.y + 0.2, enemy.z, '#6b5a4c', 40, 7);
  }

  if (attackName === 'lluvia') {
    const m = 3 + enemy.phase * 2;
    const t = Math.atan2(toX, toZ);
    for (let i = 0; i < m; i++) {
      spawnOrb(
        enemy.x,
        enemy.y + 2,
        enemy.z,
        t + (i - (m - 1) / 2) * 0.34,
        5 + enemy.phase * 0.4,
        enemy.phase > 2 ? 0.9 : 0.35,
        17,
      );
    }
  }

  if (attackName === 'rugido') {
    state.cameraShake = 1;
    playGrowl(0.42, 2);
  }

  if (attackName === 'grieta') {
    enemy.n = 0;
  }
}

/**
 * El jefe cambia de fase al perder cada tercio de vida.
 */
function startNextBossPhase(boss) {
  boss.phase++;
  boss.name = 'rugido';
  boss.stage = 'act';
  boss.t = 0;
  releaseAttack(boss, player.x - boss.x, player.z - boss.z, 1);
  clearHazards();
  state.sanity = Math.min(100, state.sanity + 35);
  state.hero.flasks = Math.min(3, state.hero.flasks + 1);
  refreshHud();
  let summonedCount = 0;
  for (const enemy of enemies) {
    if (enemy.summoned && summonedCount < boss.phase - 1) {
      summonedCount++;
      enemy.dead = false;
      enemy.g.visible = true;
      enemy.hp = enemy.max;
      enemy.opacity = 0;
      enemy.stage = '';
      enemy.cooldown = 1.5;
      enemy.x = boss.x + (summonedCount > 1 ? 3 : -3);
      enemy.z = boss.z + 1.5;
      moveInTerritory(enemy, clamp(enemy.x, -5, 5), clamp(enemy.z, -180, -169));
      burst(enemy.x, enemy.y + 0.6, enemy.z, '#1c2a2c', 26, 3);
    }
  }

  showMessage(
    boss.phase === 2 ? 'El suelo tiembla. Salta las ondas.' : 'El Astado se funde con la niebla.',
    3.5,
  );
}

const DASH_SPEED = { carga: 7.6, salto: 11.5, embiste: 7, lanza: 13, lanza1: 13 };
const MELEE_ATTACKS = ['zarpa', 'tajo', 'tajo2'];
/** Ataques que encadenan con otro al terminar. */
const FOLLOW_UPS = { tras: 'zarpa', niebla: 'tajo', tajo: 'tajo2' };

/** Vector y distancia del enemigo al personaje. */
function sensePlayer(enemy) {
  const toX = player.x - enemy.x;
  const toZ = player.z - enemy.z;
  return { toX, toZ, distance: Math.hypot(toX, toZ) || 1 };
}

function noticesPlayer(enemy, distance) {
  const sight = enemy.spec.sightRange * (enemy.aggro > 0 ? 1.6 : 1);
  if (Math.abs(player.y - enemy.y) >= 2.4 || state.invisibleFor > 0 || distance >= sight) {
    return false;
  }

  const nearTerritory =
    Math.abs(player.x - enemy.hx) < enemy.rx + 4.5 &&
    Math.abs(player.z - enemy.hz) < enemy.rz + 4.5;
  return enemy.boss || enemy.summoned || nearTerritory;
}

/** Despierta al jefe o lo hace cambiar de fase. */
function updateBoss(enemy, sense, noticed) {
  if (!enemy.awake) {
    if (noticed && sense.distance < 11) {
      enemy.awake = true;
      enemy.name = 'rugido';
      enemy.stage = 'act';
      enemy.t = 0;
      releaseAttack(enemy, sense.toX, sense.toZ, sense.distance);
      showBanner('El Astado', 'Señor de las tinieblas');
    }

    return;
  }

  const phaseLost = enemy.hp < enemy.max * (1 - enemy.phase / 3);
  if (phaseLost && enemy.phase < 3 && enemy.name !== 'rugido') {
    startNextBossPhase(enemy);
  }
}

/*
 * Cada estado devuelve lo que el enemigo quiere hacer en este paso:
 * dirección (dirX, dirZ), velocidad (speed) y rapidez de giro hacia el personaje (turnRate).
 */
const STAND_STILL = { dirX: 0, dirZ: 0, speed: 0, turnRate: 0 };

function windUp(enemy, sense, tempo) {
  const duration = ATTACK_TIMINGS[enemy.name][0] * tempo;
  /* deja de girar al final de la preparación: ese es el hueco para esquivar */
  const turnRate = enemy.t < duration * 0.75 ? 9 : 0;
  if (enemy.t >= duration) {
    enemy.stage = 'act';
    enemy.t = 0;
    releaseAttack(enemy, sense.toX, sense.toZ, sense.distance);
  }

  return { ...STAND_STILL, turnRate };
}

function performAttack(enemy, { toX, toZ, distance }, tempo) {
  const attackName = enemy.name;
  const timing = ATTACK_TIMINGS[attackName];
  const heightGap = Math.abs(player.y - enemy.y);
  let intent = STAND_STILL;

  const dash = DASH_SPEED[attackName];
  if (dash) {
    intent = { dirX: enemy.dx, dirZ: enemy.dz, speed: dash, turnRate: 0 };
    if (!enemy.hasHit && distance < 0.55 * enemy.size + 0.4 && heightGap < enemy.h * 0.6) {
      enemy.hasHit = damagePlayer(enemy.damage * (enemy.boss ? 1.1 : 1), toX, toZ);
    }
  }

  if (MELEE_ATTACKS.includes(attackName)) {
    const lunge = enemy.boss ? 7 : 4;
    intent = {
      dirX: enemy.dx,
      dirZ: enemy.dz,
      speed: distance > 1.2 * enemy.size ? lunge : 0,
      turnRate: 0,
    };
    const facing = (toX * Math.sin(enemy.yaw) + toZ * Math.cos(enemy.yaw)) / distance;
    if (!enemy.hasHit && distance < (enemy.boss ? 3.1 : 2.1) && heightGap < 1.6 && facing > 0.2) {
      enemy.hasHit = damagePlayer(enemy.damage, toX, toZ);
    }
  }

  if (attackName === 'grieta') {
    const due = Math.floor(enemy.t / 0.34);
    if (due >= enemy.n && enemy.n < 4 + enemy.phase) {
      enemy.n++;
      /* apunta a donde estará el personaje, no a donde está */
      spawnZone(player.x + player.vx * 0.35, player.z + player.vz * 0.35, enemy.y, 1.5, 0.8, 24);
    }
  }

  if (enemy.t >= timing[1]) {
    enemy.stage = 'rec';
    enemy.t = 0;
    enemy.cooldown = timing[3] * tempo;
    if (FOLLOW_UPS[attackName]) {
      startAttack(enemy, FOLLOW_UPS[attackName]);
    } else if (attackName === 'lanza' && --enemy.combo > 0) {
      startAttack(enemy, enemy.combo > 1 ? 'lanza' : 'lanza1');
    }
  }

  return intent;
}

function recover(enemy, tempo) {
  if (enemy.t >= ATTACK_TIMINGS[enemy.name][2] * tempo) {
    enemy.stage = '';
    enemy.name = '';
  }

  return STAND_STILL;
}

function engage(enemy, { toX, toZ, distance }, dt) {
  const turnRate = 8;
  const attackName = enemy.cooldown <= 0 && chooseAttack(enemy, distance);
  if (attackName) {
    startAttack(enemy, attackName);
    return { ...STAND_STILL, turnRate };
  }

  const dirX = toX / distance;
  const dirZ = toZ / distance;
  const speed = enemy.spec.moveSpeed * (enemy.boss ? 1 + 0.15 * (enemy.phase - 1) : 1);
  if (enemy.kind === 'llorona') {
    /* mantiene las distancias mientras se balancea hacia los lados */
    const approach = distance < 5 ? -1 : distance > 7 ? 1 : 0;
    enemy.wanderPhase += dt;
    const sway = Math.sin(enemy.wanderPhase) * 0.7;
    return {
      dirX: dirX * approach - dirZ * sway,
      dirZ: dirZ * approach + dirX * sway,
      speed,
      turnRate,
    };
  }

  if (distance < 1.3 * enemy.size) {
    return { dirX, dirZ, speed: 0, turnRate };
  }

  if (enemy.boss && enemy.cooldown > 0 && distance < 4) {
    /* el jefe rodea al personaje mientras espera */
    return { dirX: -dirZ, dirZ: dirX, speed: speed * 0.6, turnRate };
  }

  return { dirX, dirZ, speed, turnRate };
}

function patrol(enemy, dt) {
  enemy.wanderPhase += dt * 0.6;
  const goalX = enemy.summoned
    ? enemy.x
    : enemy.hx + Math.sin(enemy.wanderPhase) * Math.min(3, enemy.rx) * 0.8;
  const goalZ = enemy.summoned
    ? enemy.z
    : enemy.hz + Math.cos(enemy.wanderPhase * 0.7) * Math.min(3, enemy.rz) * 0.7;
  const remaining = Math.hypot(goalX - enemy.x, goalZ - enemy.z) || 1;
  const dirX = (goalX - enemy.x) / remaining;
  const dirZ = (goalZ - enemy.z) / remaining;
  const speed = enemy.boss ? 0 : Math.min(1.1, remaining * 2);
  if (speed > 0.2) {
    enemy.yaw += wrapAngle(Math.atan2(dirX, dirZ) - enemy.yaw) * Math.min(1, dt * 4);
  } else if (enemy.boss) {
    enemy.yaw = 0;
  }

  return { dirX, dirZ, speed, turnRate: 0 };
}

/**
 * Máquina de estados: '' (vigila o persigue) → wind (prepara) → act (ataca) → rec (se recupera).
 */
function decide(enemy, sense, noticed, dt) {
  /* el jefe se acelera en cada fase */
  const tempo = enemy.boss ? 1 - 0.14 * (enemy.phase - 1) : 1;
  if (enemy.stun > 0) {
    return STAND_STILL;
  }

  switch (enemy.stage) {
    case 'wind':
      return windUp(enemy, sense, tempo);
    case 'act':
      return performAttack(enemy, sense, tempo);
    case 'rec':
      return recover(enemy, tempo);
    default:
      return noticed ? engage(enemy, sense, dt) : patrol(enemy, dt);
  }
}

function move(enemy, { dirX, dirZ, speed }, dt) {
  if (enemy.stun <= 0) {
    const blend = 1 - Math.exp(-dt * (enemy.stage === 'act' ? 22 : 8));
    enemy.vx += (dirX * speed - enemy.vx) * blend;
    enemy.vz += (dirZ * speed - enemy.vz) * blend;
  } else {
    enemy.vx *= 1 - dt * 5;
    enemy.vz *= 1 - dt * 5;
  }

  if (enemy.summoned) {
    enemy.x = clamp(enemy.x + enemy.vx * dt, -5.6, 5.6);
    enemy.z = clamp(enemy.z + enemy.vz * dt, -181, -167);
  } else {
    moveInTerritory(enemy, enemy.x + enemy.vx * dt, enemy.z + enemy.vz * dt);
  }
}

/** Algunos enemigos se desvanecen: el que acecha, o quien prepara una aparición. */
function targetOpacity(enemy, distance, noticed) {
  if (enemy.kind === 'acecha' && !enemy.stage && enemy.stun <= 0 && distance > 2.4) {
    return noticed ? 0.07 : 0.3;
  }

  if (enemy.stage === 'wind' && enemy.boss && enemy.name === 'niebla') {
    return 0;
  }

  if (enemy.stage === 'wind' && enemy.name === 'tras') {
    return 0.1;
  }

  return 1;
}

function updateEnemy(enemy, dt) {
  enemy.flash -= dt;
  enemy.cooldown -= dt;
  enemy.altCooldown -= dt;
  enemy.aggro = (enemy.aggro || 0) - dt;
  enemy.t += dt;
  enemy.stun = (enemy.stun || 0) - dt;

  const sense = sensePlayer(enemy);
  const noticed = noticesPlayer(enemy, sense.distance);
  if (enemy.boss) {
    updateBoss(enemy, sense, noticed);
  }

  const intent = decide(enemy, sense, noticed, dt);
  if (intent.turnRate) {
    const facing = Math.atan2(sense.toX, sense.toZ);
    enemy.yaw += wrapAngle(facing - enemy.yaw) * Math.min(1, dt * intent.turnRate);
  }

  move(enemy, intent, dt);

  const goal = targetOpacity(enemy, sense.distance, noticed);
  enemy.opacity += (goal - enemy.opacity) * (1 - Math.exp(-dt * (goal < enemy.opacity ? 5 : 14)));
}

export function updateEnemies(dt) {
  for (const enemy of enemies) {
    if (!enemy.dead && enemy.w === state.world) {
      updateEnemy(enemy, dt);
    }
  }
}
