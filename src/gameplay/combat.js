/**
 * Golpes cuerpo a cuerpo, daño y muerte de enemigos.
 */
import { playGrowl, playNoise, playTone } from '../audio/audio.js';
import { player, state } from '../core/state.js';
import { enemies } from '../enemies/models.js';
import { boss } from '../enemies/roster.js';
import { clearHazards, orbs } from './hazard-pool.js';
import { die } from './lifecycle.js';
import { gainXp } from './progression.js';
import { saveGame } from './save.js';
import { damageTaken, maxHealth, weaponDamage } from './stats.js';
import { burst } from '../render/particles.js';
import { floatText } from '../ui/floating-text.js';
import { refreshHud } from '../ui/hud.js';
import { showBanner, showMessage } from '../ui/messages.js';
import { barricade, barricadeMesh } from '../world/level.js';
import { occluders } from '../world/registry.js';

/**
 * Aplica un golpe del personaje a un enemigo: crítico, armadura, empuje y aturdimiento.
 */
export function damageEnemy(enemy, baseDamage, dx, dz, arrow) {
  if (enemy.name === 'rugido' || enemy.opacity < 0.02) {
    floatText(enemy.x, enemy.y + enemy.h, enemy.z, 'Inmune', '#b9c4c6');
    return;
  }

  const isCritical = Math.random() < 0.12;
  let damage = baseDamage * (0.88 + Math.random() * 0.24) * (isCritical ? 1.7 : 1);
  const isExposed = enemy.stage === 'rec';
  if (enemy.kind === 'verdugo') {
    damage *= isExposed ? 1.25 : 0.55;
  } else if (enemy.boss && isExposed) {
    damage *= 1.2;
  }

  damage = Math.max(1, Math.round(damage));
  enemy.hp -= damage;
  enemy.seenT = state.time + 5;
  enemy.aggro = 6;
  floatText(
    enemy.x,
    enemy.y + enemy.h,
    enemy.z,
    isCritical ? damage + '!' : damage,
    isCritical ? '#ffcf5a' : enemy.kind === 'verdugo' && !isExposed ? '#9aa3a5' : '#fff',
  );
  enemy.flash = 0.12;
  const isHeavy = enemy.boss || enemy.kind === 'verdugo';
  const knockback = isHeavy ? 0.6 : arrow ? 3 : 6.5;
  enemy.vx = dx * knockback;
  enemy.vz = dz * knockback;
  if (!isHeavy && enemy.stage !== 'act') {
    enemy.stage = '';
    enemy.stun = 0.3;
    enemy.cooldown = Math.max(enemy.cooldown, 0.35);
  }

  burst(
    enemy.x,
    enemy.y + 0.55 * enemy.h,
    enemy.z,
    enemy.w === 'b' ? '#3a0f0c' : '#4a1a10',
    12,
    3.4,
  );
  playTone(190, 70, 0.12, 0.12);
  playNoise(0.08, 1800, 0.08);
  if (enemy.w === 'b') {
    state.sanity = Math.min(100, state.sanity + 1.5);
  }

  if (enemy.hp <= 0) {
    killEnemy(enemy);
  }
}

function killEnemy(enemy) {
  enemy.dead = true;
  enemy.g.visible = false;
  if (state.lockedEnemy === enemy) {
    state.lockedEnemy = null;
  }

  burst(
    enemy.x,
    enemy.y + 0.5 * enemy.h,
    enemy.z,
    enemy.w === 'b' ? '#26383a' : '#3b2c1e',
    enemy.boss ? 110 : 34,
    enemy.boss ? 9 : 4.5,
  );
  playGrowl(enemy.boss ? 0.5 : 1.2, enemy.boss ? 2 : 0.6);
  gainXp(enemy.xp);
  if (enemy.w === 'b') {
    state.sanity = Math.min(100, state.sanity + 12);
  }

  if (state.health < maxHealth() && Math.random() < 0.5) {
    const q = Math.min(maxHealth() - state.health, Math.round(maxHealth() * 0.15));
    state.health += q;
    floatText(player.x, player.y + 1.7, player.z, '+' + q, '#8fd07a');
  }

  refreshHud();
  if (enemy.boss) {
    for (const enemy of enemies) {
      if (enemy.summoned && !enemy.dead) {
        enemy.dead = true;
        enemy.g.visible = false;
      }
    }

    clearHazards();
    state.cameraShake = 1;
    showBanner('El Astado ha caído', 'Ya puedes encender el farol.');
  }

  if (!enemy.summoned) {
    saveGame();
  }
}

export function meleeStrike(withAxe) {
  const facingX = Math.sin(player.yaw);
  const facingZ = Math.cos(player.yaw);
  const baseDamage = weaponDamage(state.hero.weapon);
  for (const enemy of enemies) {
    if (enemy.dead || enemy.w !== state.world || Math.abs(player.y - enemy.y) > 1.8) {
      continue;
    }

    const a = enemy.x - player.x;
    const b = enemy.z - player.z;
    const l = Math.hypot(a, b) || 1;
    const q = l - 0.45 * enemy.size;
    if (
      q > (withAxe ? 1.6 : 1.4) ||
      (l > 0.8 * enemy.size && (a * facingX + b * facingZ) / l < 0.15)
    ) {
      continue;
    }

    damageEnemy(enemy, baseDamage, a / l, b / l);
  }

  for (const orb of orbs) {
    if (orb.on && Math.hypot(orb.x - player.x, orb.z - player.z) < 1.9) {
      orb.on = false;
      burst(orb.x, orb.y, orb.z, '#a8fff0', 12);
    }
  }

  if (!barricade.off && Math.abs(player.x) < 1.9 && Math.abs(player.z + 94) < 1.9) {
    if (!withAxe) {
      showMessage('La madera resiste. Necesitas un hacha.');
    } else {
      state.barricadeHealth--;
      playTone(140, 60, 0.2, 0.14);
      burst(player.x, player.y + 1.2, -94 + 0.4, '#b5652f', 20, 4);
      if (state.barricadeHealth <= 0) {
        barricade.off = true;
        barricadeMesh.visible = false;
        occluders.find((o) => o[0] === barricadeMesh)[4] = -99;
        saveGame();
      }
    }
  }
}

/**
 * Daño al personaje. Devuelve true si el golpe entra (no hay esquiva ni invulnerabilidad).
 */
export function damagePlayer(damage, pushX, pushZ) {
  if (state.invulnerableFor > 0 || state.transition || player.roll > 0) {
    return false;
  }

  damage = damageTaken(damage * (0.9 + Math.random() * 0.2));
  state.health = Math.max(0, state.health - damage);
  floatText(player.x, player.y + 1.7, player.z, '-' + damage, '#ff7a5c');
  state.invulnerableFor = 0.75;
  state.cameraShake = Math.max(state.cameraShake, 0.35);
  const length = Math.hypot(pushX, pushZ) || 1;
  player.vx = (pushX / length) * 7;
  player.vz = (pushZ / length) * 7;
  player.vy = 3;
  player.on = null;
  playTone(220, 80, 0.25, 0.13);
  playNoise(0.14, 700, 0.12);
  refreshHud();
  if (state.health <= 0) {
    showMessage(
      boss.awake
        ? 'El Astado te ha vencido. Cambia de táctica y vuelve.'
        : 'Las sombras te han vencido. Vuelve a intentarlo.',
    );
    die();
  }

  return true;
}

export const swapWeapon = () => {
  if (state.hero.weapons.length > 1) {
    state.hero.weapon =
      state.hero.weapons[
        (state.hero.weapons.indexOf(state.hero.weapon) + 1) % state.hero.weapons.length
      ];
    refreshHud();
    playTone(500, 700, 0.08, 0.05);
  }
};
