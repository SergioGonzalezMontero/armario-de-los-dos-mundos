/**
 * Colisiones del personaje contra cajas alineadas a los ejes.
 */
import { segmentBoxHit } from '../core/math.js';
import { player, state } from '../core/state.js';
import { crate } from '../world/level.js';
import { solids } from '../world/registry.js';
import { WATER } from '../world/water.js';

/**
 * Una caja solo cuenta si existe en el mundo actual.
 */
export const isSolidActive = (solid) => !solid.off && (!solid.w || solid.w === state.world);

export const PLAYER_RADIUS = 0.32;
export const PLAYER_HEIGHT = 1.3;
export const overlapsPlayer = (solid, margin = 0) =>
  Math.abs(player.x - solid.x) < PLAYER_RADIUS + solid.hx - margin &&
  Math.abs(player.z - solid.z) < PLAYER_RADIUS + solid.hz - margin &&
  player.y < solid.y + solid.hy - 0.02 &&
  player.y + PLAYER_HEIGHT > solid.y - solid.hy + 0.02;
export const isInWater = () =>
  state.world === 'a' &&
  player.x > WATER.x0 &&
  player.x < WATER.x1 &&
  player.z > WATER.z0 &&
  player.z < WATER.z1 &&
  player.y < WATER.y - 0.3;

/**
 * Intenta empujar la caja. Solo se mueve en la luz y si no choca con nada.
 */
function pushCrate(axisName, amount) {
  if (state.world !== 'a' || !player.on || Math.abs(amount) < 1e-5) {
    return false;
  }

  const box = crate;
  const otherAxis = axisName === 'x' ? 'z' : 'x';
  if (Math.abs(player[otherAxis] - box[otherAxis]) > 0.8) {
    return false;
  }

  const next = {
    x: box.x,
    z: box.z,
  };
  next[axisName] += amount;
  if (Math.abs(next.x) > 4.7 || next.z > -42 || next.z < -50.22) {
    return false;
  }

  for (const solid of solids) {
    if (
      solid !== box &&
      isSolidActive(solid) &&
      Math.abs(next.x - solid.x) < box.hx + solid.hx - 0.01 &&
      Math.abs(next.z - solid.z) < box.hz + solid.hz - 0.01 &&
      Math.abs(box.y - solid.y) < box.hy + solid.hy - 0.03
    ) {
      return false;
    }
  }

  box.x = next.x;
  box.z = next.z;
  return true;
}

/**
 * Mueve al personaje en un solo eje y resuelve los choques de ese eje.
 * Separar los ejes permite deslizarse por las paredes en vez de quedarse pegado.
 */
export function moveAlongAxis(axisName, velocity, dt) {
  const halfSize = axisName === 'x' ? 'hx' : 'hz';
  player[axisName] += velocity * dt;
  for (const solid of solids) {
    if (isSolidActive(solid) && overlapsPlayer(solid)) {
      const top = solid.y + solid.hy;
      if (top - player.y < 0.22 && player.vy <= 0) {
        player.y = top;
        continue;
      }

      if (solid.crate && pushCrate(axisName, velocity * dt * 0.5)) {
        player[axisName] =
          solid[axisName] - Math.sign(velocity) * (solid[halfSize] + PLAYER_RADIUS + 0.001);
        continue;
      }

      if (
        solid.climb &&
        axisName === 'z' &&
        velocity < 0 &&
        state.world === 'a' &&
        Math.abs(player.x) < 1.7 &&
        state.hero.skills.escalar &&
        state.stamina > 0
      ) {
        player.climb = 0.08;
      }

      const q = velocity ? Math.sign(velocity) : Math.sign(solid[axisName] - player[axisName]);
      player[axisName] = solid[axisName] - q * (solid[halfSize] + PLAYER_RADIUS + 0.001);
      player['v' + axisName] = 0;
    }
  }
}

/**
 * Fracción del segmento hasta la primera caja sólida (1 = camino libre).
 */
export const firstSolidHit = (from, to, min = 0) => {
  let nearest = 1;
  for (const solid of solids) {
    if (isSolidActive(solid) && !solid.barrier) {
      const q = segmentBoxHit(
        from,
        to,
        solid.x - solid.hx,
        solid.x + solid.hx,
        solid.y - solid.hy,
        solid.y + solid.hy,
        solid.z - solid.hz,
        solid.z + solid.hz,
      );
      if (q > min && q < nearest) {
        nearest = q;
      }
    }
  }

  return nearest;
};
