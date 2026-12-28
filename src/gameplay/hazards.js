/**
 * Movimiento y efecto de los peligros activos.
 */
import { playNoise, playTone } from '../audio/audio.js';
import { clamp, wrapAngle } from '../core/math.js';
import { player, state } from '../core/state.js';
import { damagePlayer } from './combat.js';
import { orbs, rings, zones } from './hazard-pool.js';
import { burst } from '../render/particles.js';
import { floatText } from '../ui/floating-text.js';

export function updateHazards(dt) {
  updateZones(dt);
  updateRings(dt);
  updateOrbs(dt);
}

function updateZones(dt) {
  for (const zone of zones) {
    if (!zone.on) {
      zone.g.visible = false;
      continue;
    }

    zone.t += dt;
    zone.g.visible = true;
    zone.g.position.set(zone.x, zone.y + 0.05, zone.z);
    zone.g.scale.setScalar(zone.r);
    zone.a.scale.setScalar(clamp(zone.t / zone.T, 0.02, 1));
    zone.a.material.opacity = 0.15 + (0.35 * zone.t) / zone.T;
    if (zone.t >= zone.T) {
      zone.on = false;
      state.cameraShake = Math.max(state.cameraShake, 0.45);
      burst(zone.x, zone.y + 0.2, zone.z, '#6b5a4c', 26, 6);
      playTone(95, 32, 0.4, 0.2);
      playNoise(0.3, 260, 0.16);
      if (
        Math.hypot(player.x - zone.x, player.z - zone.z) < zone.r &&
        Math.abs(player.y - zone.y) < 1.3
      ) {
        damagePlayer(zone.d, player.x - zone.x, player.z - zone.z);
      }
    }
  }
}

function updateRings(dt) {
  for (const ring of rings) {
    if (!ring.on) {
      ring.g.visible = false;
      continue;
    }

    ring.t += dt;
    if (ring.t < 0) {
      continue;
    }

    const R0 = 0.6 + ring.t * 6.6;
    ring.g.visible = true;
    ring.g.position.set(ring.x, ring.y + 0.17, ring.z);
    ring.g.scale.set(R0, 1, R0);
    ring.m.opacity = 0.9 * (1 - R0 / 12);
    if (R0 > 11.5) {
      ring.on = false;
    }

    const l = Math.hypot(player.x - ring.x, player.z - ring.z);
    if (!ring.hit && Math.abs(l - R0) < 0.4 && player.y < ring.y + 0.5 && player.y > ring.y - 1) {
      if (player.roll > 0) {
        ring.hit = true;
      } else if (state.invulnerableFor <= 0) {
        ring.hit = true;
        damagePlayer(ring.d, player.x - ring.x, player.z - ring.z);
      }
    }
  }
}

function updateOrbs(dt) {
  for (const orb of orbs) {
    if (!orb.on) {
      orb.g.visible = false;
      continue;
    }

    orb.t += dt;
    if (orb.homing && orb.t < 2.6 && state.invisibleFor <= 0) {
      const a = Math.atan2(player.x - orb.x, player.z - orb.z);
      const b = Math.atan2(orb.vx, orb.vz);
      const c = b + clamp(wrapAngle(a - b), -orb.homing * dt, orb.homing * dt);
      orb.vx = Math.sin(c) * orb.s;
      orb.vz = Math.cos(c) * orb.s;
    }

    orb.x += orb.vx * dt;
    orb.z += orb.vz * dt;
    orb.y += (player.y + 1 - orb.y) * dt * 1.4;
    orb.g.visible = true;
    orb.g.position.set(orb.x, orb.y, orb.z);
    if (orb.t > 5.5) {
      orb.on = false;
    }

    if (
      Math.hypot(orb.x - player.x, orb.z - player.z) < 0.5 &&
      Math.abs(orb.y - player.y - 0.9) < 1 &&
      player.roll <= 0 &&
      state.invulnerableFor <= 0
    ) {
      orb.on = false;
      burst(orb.x, orb.y, orb.z, '#a8fff0', 14);
      state.sanity = Math.max(0, state.sanity - 12);
      floatText(player.x, player.y + 2.1, player.z, '-12 cordura', '#7fe0d6');
      damagePlayer(orb.d, orb.vx, orb.vz);
    }
  }
}
