/**
 * Postura del personaje.
 */
import { clamp, lerp } from '../core/math.js';
import { player, state } from '../core/state.js';
import {
  arms,
  cape,
  elbL,
  elbR,
  eyes,
  hatTip,
  head,
  heroBody,
  heroMaterials,
  heroMesh,
  kneeL,
  kneeR,
  legs,
  slashMaterial,
  slashMesh,
  wings,
} from '../entities/hero-model.js';

export function animateHero(dt, speed) {
  heroMesh.position.set(player.x, player.y, player.z);
  heroMesh.rotation.y = player.yaw;
  state.stridePhase += speed * dt * 1.95;
  state.squash *= Math.exp(-dt * 11);
  heroBody.scale.set(1 + state.squash * 0.6, 1 - state.squash, 1 + state.squash * 0.6);
  const grounded = player.on || state.mode !== 'play';
  const stride = Math.min(1, speed / 4);
  legs[0].rotation.x = grounded ? Math.sin(state.stridePhase) * 0.8 * stride : 0.5;
  legs[1].rotation.x = grounded ? -Math.sin(state.stridePhase) * 0.8 * stride : -0.75;
  kneeL.rotation.x = grounded
    ? 0.08 + Math.max(0, Math.cos(state.stridePhase)) * 1.15 * stride
    : 0.7;
  kneeR.rotation.x = grounded
    ? 0.08 + Math.max(0, -Math.cos(state.stridePhase)) * 1.15 * stride
    : 1.1;
  elbL.rotation.x = -0.3 - 0.5 * stride;
  elbR.rotation.x = state.attack ? -0.12 : -0.35 - 0.5 * stride;
  arms[0].rotation.x = grounded ? -Math.sin(state.stridePhase) * 0.6 * stride : -1.3;
  arms[1].rotation.x = grounded ? -0.35 + Math.sin(state.stridePhase) * 0.25 * stride : -1;
  arms[0].rotation.z = grounded ? -0.12 : -0.3;
  arms[1].rotation.z = 0.2;
  heroBody.position.y = grounded ? Math.abs(Math.sin(state.stridePhase)) * 0.05 * stride : 0;
  hatTip.rotation.x =
    clamp(-player.vy * 0.07, -0.5, 0.8) + Math.sin(state.stridePhase) * 0.1 * stride;
  head.rotation.y = stride < 0.1 ? Math.sin(state.time * 0.6) * 0.22 : 0;
  heroBody.rotation.x = player.inWater
    ? heroBody.rotation.x
    : heroBody.rotation.x * 0.8 + 0.1 * stride * 0.2;
  /* ataque, capa, alas, trepar y nadar */
  if (state.attack) {
    const t = clamp(state.attack.t / state.attack.d, 0, 1);
    const s = t < 0.3 ? -t / 0.3 : lerp(-1, 1.15, (t - 0.3) / 0.7);
    arms[1].rotation.x = -1.5 - 0.15 * s;
    arms[1].rotation.z = 0;
    arms[1].rotation.y = s * 1.35;
    heroBody.rotation.y = s * 0.45;
    slashMaterial.opacity = t > 0.3 ? (1 - t) * 0.6 : 0;
    slashMesh.rotation.z = -Math.PI * 0.55 - s * 0.75;
    slashMesh.scale.setScalar(state.attack.ax ? 1.12 : 1);
  } else {
    arms[1].rotation.y = heroBody.rotation.y = 0;
    slashMaterial.opacity = 0;
  }

  if (player.climb > 0 && !player.on) {
    arms[0].rotation.x = -2.7 + Math.sin(state.time * 11) * 0.4;
    arms[1].rotation.x = -2.7 - Math.sin(state.time * 11) * 0.4;
    legs[0].rotation.x = -0.5 + Math.sin(state.time * 11) * 0.4;
    legs[1].rotation.x = -0.5 - Math.sin(state.time * 11) * 0.4;
  }

  heroBody.rotation.x +=
    ((player.inWater ? 0.95 : 0) - heroBody.rotation.x) * (1 - Math.exp(-dt * 8));
  if (player.inWater && !state.attack) {
    arms[0].rotation.x = -2.2 + Math.sin(state.time * 6) * 0.9;
    arms[1].rotation.x = -2.2 - Math.sin(state.time * 6) * 0.9;
    legs[0].rotation.x = Math.sin(state.time * 9) * 0.5;
    legs[1].rotation.x = -Math.sin(state.time * 9) * 0.5;
    heroBody.position.y = 0.25;
  }

  cape.rotation.x +=
    (clamp(speed * 0.13 - player.vy * 0.05, 0, 1.5) - cape.rotation.x) * (1 - Math.exp(-dt * 9));
  wings.forEach((w, i) => {
    w.visible = player.fly;
    w.rotation.y = (i ? -1 : 1) * (0.25 + Math.sin(state.time * 26) * 0.55);
  });
  const blink = (state.time + 1) % 3.6 < 0.11 ? 0.1 : 1;
  eyes[0].scale.y = eyes[1].scale.y = blink;
  heroMesh.visible = !(
    state.invulnerableFor > 0 &&
    state.mode === 'play' &&
    state.invisibleFor <= 0 &&
    Math.sin(state.time * 34) > 0.45
  );
  const opacity = state.invisibleFor > 0 ? 0.22 : 1;
  if (opacity !== heroMesh.userData.opacity) {
    heroMesh.userData.opacity = opacity;
    for (const m of heroMaterials) {
      m.transparent = opacity < 1;
      m.opacity = opacity;
      m.needsUpdate = true;
    }
  }

  if (player.roll > 0) {
    const t = 1 - player.roll / 0.36;
    heroBody.rotation.x = Math.sin(t * Math.PI) * 1.15;
    heroBody.position.y -= Math.sin(t * Math.PI) * 0.22;
  }

  if (state.attack && state.attack.bow) {
    arms[1].rotation.set(-1.5, 0, 0.12);
    arms[0].rotation.set(-1.45, state.attack.t < 0.24 ? 0.55 : 0.2, 0);
    elbL.rotation.x = state.attack.t < 0.24 ? -1.5 : -0.4;
    elbR.rotation.x = 0;
    slashMaterial.opacity = 0;
  }
}
