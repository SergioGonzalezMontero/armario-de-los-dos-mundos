/**
 * Cámara: sigue la espalda del personaje, esquiva paredes y tiene primera persona.
 */
import { isTouch, prefersCalm } from '../core/device.js';
import { byId } from '../core/dom.js';
import { clamp, lerp, segmentBoxHit, vec3, wrapAngle } from '../core/math.js';
import { settings } from '../core/settings.js';
import { player, state } from '../core/state.js';
import { heroMesh } from '../entities/hero-model.js';
import { isSolidActive } from '../gameplay/physics.js';
import { hasMouseLook } from '../input/pointer-lock.js';
import { camera } from './scene.js';
import { showMessage } from '../ui/messages.js';
import { solids, trees } from '../world/registry.js';

export const cameraFocus = vec3(0, 0, 0);
const DEFAULT_PITCH = 0.36;
let idleTime = 0;
export let cameraDistance = 7;

export function turnCamera(deltaX, deltaY) {
  if (state.mode !== 'play' || Math.abs(deltaX) + Math.abs(deltaY) < 0.002) {
    return;
  }

  state.cameraYaw = wrapAngle(state.cameraYaw - (deltaX * settings.se) / 100);
  state.cameraPitch = clamp(
    state.cameraPitch + ((deltaY * settings.se) / 100) * (settings.iy ? -1 : 1),
    state.firstPerson ? -1.25 : -0.12,
    state.firstPerson ? 1.3 : 1.2,
  );
  state.lastLookAt = state.time;
}

export function cameraBehindPlayer() {
  state.cameraYaw = wrapAngle(player.yaw + Math.PI);
  state.cameraPitch = DEFAULT_PITCH;
}

export function setFirstPerson(enabled) {
  if (state.mode !== 'play' || state.firstPerson === enabled) {
    return;
  }

  state.firstPerson = enabled;
  if (enabled) {
    state.cameraYaw = wrapAngle(player.yaw + Math.PI);
    state.cameraPitch = 0;
    showMessage(
      isTouch
        ? 'Arrastra para mirar. Toca el ojo para volver.'
        : 'Mueve el ratón para mirar. V para volver.',
      3.5,
    );
  } else {
    state.cameraPitch = DEFAULT_PITCH;
  }

  state.lastLookAt = state.time;
  byId('eye').setAttribute('aria-pressed', enabled);
}

const headPosition = vec3(0, 0, 0);
const desiredPosition = vec3(0, 0, 0);

/**
 * Cámara en tercera persona con seguimiento suave, choque con paredes, puntería y primera persona.
 */
export function updateCamera(dt, speed) {
  const aspect = camera.aspect;
  if (state.mode === 'menu') {
    const wide = innerWidth > 859;
    const q = wide ? 3.5 : aspect < 0.8 ? 5.8 : 5.2;
    const a = wide ? 0.72 : 0;
    cameraFocus.set(player.x, player.y, player.z);
    camera.position.set(player.x + a, player.y + 1.65, player.z + q);
    camera.lookAt(player.x + a, player.y + (wide ? 0.98 : aspect < 0.8 ? -0.5 : -0.05), player.z);
    camera.ready = false;
    for (const o of trees) {
      o[0].visible = true;
    }

    return;
  }

  /* giro automático: al andar hacia un lado la cámara acompaña; al pararse, vuelve a la espalda */
  const free = state.time - state.lastLookAt > 1.1 && state.mode === 'play' && !state.transition;
  const behindOffset = wrapAngle(player.yaw + Math.PI - state.cameraYaw);
  idleTime = speed > 0.4 ? 0 : idleTime + dt;
  if (state.lockedEnemy && !state.firstPerson) {
    const t = Math.atan2(-(state.lockedEnemy.x - player.x), -(state.lockedEnemy.z - player.z));
    state.cameraYaw = wrapAngle(
      state.cameraYaw + wrapAngle(t - state.cameraYaw) * (1 - Math.exp(-dt * 7)),
    );
    state.cameraPitch +=
      ((state.lockedEnemy.boss ? 0.2 : 0.32) - state.cameraPitch) * (1 - Math.exp(-dt * 4));
    state.lastLookAt = state.time;
  } else if (!state.firstPerson && free && !state.aiming) {
    if (speed > 0.8 && player.climb <= 0) {
      state.cameraYaw = wrapAngle(
        state.cameraYaw +
          Math.sin(behindOffset) * Math.min(1, speed / 5) * (player.on ? 1.5 : 0.5) * dt,
      );
    } else if (idleTime > 0.55 && !state.attack && !hasMouseLook()) {
      state.cameraYaw = wrapAngle(state.cameraYaw + behindOffset * (1 - Math.exp(-dt * 3)));
    }

    state.cameraPitch += (DEFAULT_PITCH - state.cameraPitch) * (1 - Math.exp(-dt * 0.9));
  }

  const follow = camera.ready ? 1 - Math.exp(-dt * 13) : 1;
  const targetY = Math.max(player.y, -4);
  cameraFocus.x += (player.x - cameraFocus.x) * follow;
  cameraFocus.z += (player.z - cameraFocus.z) * follow;
  cameraFocus.y += (targetY - cameraFocus.y) * (camera.ready ? 1 - Math.exp(-dt * 9) : 1);
  state.firstPersonBlend = state.firstPerson
    ? Math.min(1, state.firstPersonBlend + dt * 5)
    : Math.max(0, state.firstPersonBlend - dt * 5);
  const cosPitch = Math.cos(state.cameraPitch);
  const sinPitch = Math.sin(state.cameraPitch);
  const sinYaw = Math.sin(state.cameraYaw);
  const cosYaw = Math.cos(state.cameraYaw);
  headPosition.set(cameraFocus.x, cameraFocus.y + 1.45, cameraFocus.z);
  state.aimBlend +=
    ((state.aiming && state.hero.weapon === 'arco' && !state.firstPerson ? 1 : 0) -
      state.aimBlend) *
    (1 - Math.exp(-dt * 12));
  const maxDistance = lerp(aspect < 0.8 ? 8.2 : aspect < 1.3 ? 7 : 6.4, 2.7, state.aimBlend);
  headPosition.x += cosYaw * 0.55 * state.aimBlend;
  headPosition.z -= sinYaw * 0.55 * state.aimBlend;
  headPosition.y += 0.12 * state.aimBlend;
  desiredPosition.set(
    headPosition.x + sinYaw * cosPitch * maxDistance,
    headPosition.y + sinPitch * maxDistance,
    headPosition.z + cosYaw * cosPitch * maxDistance,
  );
  let clearFraction = 1;
  for (const solid of solids) {
    if (isSolidActive(solid) && !solid.barrier) {
      const q = segmentBoxHit(
        headPosition,
        desiredPosition,
        solid.x - solid.hx - 0.22,
        solid.x + solid.hx + 0.22,
        solid.y - solid.hy - 0.22,
        solid.y + solid.hy + 0.22,
        solid.z - solid.hz - 0.22,
        solid.z + solid.hz + 0.22,
      );
      if (q > 0 && q < clearFraction) {
        clearFraction = q;
      }
    }
  }

  const reach = Math.max(0.5, maxDistance * clearFraction);
  cameraDistance =
    !camera.ready || reach < cameraDistance
      ? reach
      : cameraDistance + (reach - cameraDistance) * (1 - Math.exp(-dt * 4));
  camera.ready = true;
  const distance =
    cameraDistance *
    (1 - state.firstPersonBlend * state.firstPersonBlend * (3 - 2 * state.firstPersonBlend));
  camera.position.set(
    headPosition.x + sinYaw * cosPitch * distance,
    headPosition.y +
      sinPitch * distance +
      (state.firstPerson ? Math.sin(state.stridePhase * 2) * 0.018 * Math.min(1, speed / 4) : 0),
    headPosition.z + cosYaw * cosPitch * distance,
  );
  state.cameraShake = Math.max(0, state.cameraShake - dt * 1.7);
  const shakeAmount = prefersCalm ? 0 : state.cameraShake * state.cameraShake * 0.05;
  camera.rotation.set(
    -state.cameraPitch +
      (1 - state.firstPersonBlend) * (1 - state.aimBlend) * 0.13 +
      Math.sin(state.time * 47) * shakeAmount,
    state.cameraYaw + Math.sin(state.time * 39 + 1) * shakeAmount,
    Math.sin(state.time * 43 + 2) * shakeAmount * 0.6,
    'YXZ',
  );
  const fieldOfView =
    lerp(
      innerWidth < innerHeight ? 62 : 54,
      innerWidth < innerHeight ? 72 : 64,
      state.firstPersonBlend,
    ) -
    state.aimBlend * 10;
  if (Math.abs(camera.fov - fieldOfView) > 0.05) {
    camera.fov = fieldOfView;
    camera.updateProjectionMatrix();
  }

  if (distance < 1) {
    heroMesh.visible = false;
  }

  if (state.firstPerson && speed < 0.3) {
    player.yaw = wrapAngle(state.cameraYaw + Math.PI);
  }

  for (const [o, a, b, z, y] of trees) {
    o.visible =
      distance < 1
        ? !(
            camera.position.x > a - 0.3 &&
            camera.position.x < b + 0.3 &&
            Math.abs(camera.position.z - z) < 1.3 &&
            camera.position.y < y &&
            camera.position.y > y - 4
          )
        : segmentBoxHit(headPosition, camera.position, a, b, y - 2.6, y, z - 0.9, z + 0.9) >= 1;
  }
}
