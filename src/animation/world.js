/**
 * Animación del escenario y de las luces.
 */
import { prefersCalm } from '../core/device.js';
import { byId } from '../core/dom.js';
import { clamp, lerp } from '../core/math.js';
import { player, state } from '../core/state.js';
import { cameraFocus } from '../render/camera.js';
import { lanternLight, lanternPower, setBlend, skyDome, sunLight } from '../render/environment.js';
import { clockUniform } from '../render/materials.js';
import { camera, darkGroup, lightGroup } from '../render/scene.js';
import { dust, watchers } from '../world/atmosphere.js';
import {
  beaconLight,
  crate,
  crateMesh,
  gateMesh,
  key,
  watcherBeam,
  watcherEye,
  watcherIris,
} from '../world/level.js';
import { altars, brazierLight, braziers, chests, pickups } from '../world/props.js';
import { closets, drifters, fireflies, lawns, movers } from '../world/registry.js';

export function animateWorld(dt) {
  clockUniform.value = state.time;
  lanternLight.position.set(
    player.x + Math.sin(player.yaw) * 0.6,
    player.y + 1.2,
    player.z + Math.cos(player.yaw) * 0.6,
  );
  for (const platform of movers) {
    platform.mesh.position.set(platform.x, platform.y + platform.hy, platform.z);
  }

  crateMesh.position.set(crate.x, crate.y, crate.z);
  lanternLight.intensity =
    lanternPower *
    (prefersCalm
      ? 1
      : 0.86 +
        0.1 * Math.sin(state.time * 9.3) +
        0.07 * Math.sin(state.time * 23.1) +
        (state.sanity < 30 && Math.sin(state.time * 5) * Math.sin(state.time * 17) > 0.55
          ? -0.5
          : 0));
  animateBraziers();
  for (const watcher of watchers) {
    const d = Math.hypot(watcher.g.position.x - player.x, watcher.g.position.z - player.z);
    watcher.g.visible =
      d > 7.5 &&
      d < 34 &&
      (state.time + watcher.o) % 9 > 0.16 &&
      Math.sin(state.time * 0.23 + watcher.o) > -0.35;
    watcher.g.lookAt(camera.position);
  }

  state.hiddenPlatformRise +=
    ((state.hero.targets.includes('piedra') ? 1 : 0) - state.hiddenPlatformRise) *
    (1 - Math.exp(-dt * 1.2));
  altars.forEach((altar) => {
    altar.o.rotation.y = state.time;
    altar.o.position.y = altar.h.position.y =
      1.25 + (prefersCalm ? 0 : Math.sin(state.time * 1.8) * 0.08);
  });
  for (const pickup of pickups) {
    pickup.w.rotation.y = state.time * 1.2;
  }

  watcherEye.rotation.y = prefersCalm ? 0 : Math.sin(state.time * 0.8) * 0.35;
  watcherEye.rotation.x = 0.35;
  watcherIris.scale.set(
    0.5 + state.detection * 0.2,
    state.watcherBlindFor > 0 ? 0.04 : 0.5 + state.detection * 0.2,
    0.45,
  );
  watcherBeam.opacity =
    state.watcherBlindFor > 0
      ? 0
      : 0.15 + state.detection * 0.4 + (prefersCalm ? 0 : Math.sin(state.time * 3) * 0.03);
  for (const [m, a, b] of lawns) {
    m.visible = player.z < a + 36 && player.z > b - 36;
  }

  for (const chest of chests) {
    chest.l.rotation.x +=
      ((state.hero.inventory.includes(chest.id) ? -1.9 : 0) - chest.l.rotation.x) *
      (1 - Math.exp(-dt * 6));
  }

  for (const closet of closets) {
    closet.open += ((closet.want ? 1 : 0) - closet.open) * (1 - Math.exp(-dt * 7));
    closet.doors[0].rotation.y = -closet.open * 1.9;
    closet.doors[1].rotation.y = closet.open * 1.9;
  }

  fireflies.forEach((firefly, i) => {
    firefly.g.position.y = firefly.y + (prefersCalm ? 0 : Math.sin(state.time * 2 + i) * 0.12);
  });
  key.rotation.y = state.time * 1.6;
  gateMesh.position.y +=
    ((state.gateOpen ? -3.4 : 0) - gateMesh.position.y) * (1 - Math.exp(-dt * 3));
  for (const drifter of drifters) {
    if (prefersCalm) {
      break;
    }

    if (drifter.r) {
      drifter.o.rotation.y += drifter.r * dt;
    } else {
      drifter.o.position.x = drifter.x + Math.sin(state.time * drifter.v + drifter.x) * 1.5;
    }
  }
}

function animateBraziers() {
  {
    let n = null;
    let bd = 1e9;
    for (const brazier of braziers) {
      const d = Math.hypot(brazier.x - player.x, brazier.z - player.z);
      if (d < bd) {
        bd = d;
        n = brazier;
      }

      const k = brazier.out ? 0 : 0.5 + 0.5 * brazier.q;
      brazier.f.forEach((s, i) => {
        s.visible = k > 0;
        s.scale.set(
          (0.62 - i * 0.13) * k * (1 + Math.sin(state.time * (13 + i * 4) + brazier.x) * 0.13),
          (0.85 - i * 0.12) * k * (1 + Math.sin(state.time * (11 + i * 5) + i) * 0.18),
          1,
        );
      });
    }

    if (n) {
      brazierLight.position.set(n.x, n.y + 1.5, n.z);
      brazierLight.intensity =
        state.world === 'b' && !n.out ? 3.6 * (0.85 + 0.12 * Math.sin(state.time * 14)) : 0;
    }
  }
}

export function followCamera() {
  skyDome.position.copy(camera.position);
  {
    const a = cameraFocus.x - Math.sin(state.cameraYaw) * 5;
    const b = cameraFocus.z - Math.cos(state.cameraYaw) * 5;
    sunLight.target.position.set(a, cameraFocus.y, b);
    sunLight.position.set(a - 17, cameraFocus.y + 12.5, b + 8);
  }

  dust.position.set(cameraFocus.x, cameraFocus.y, cameraFocus.z);
  dust.rotation.y = prefersCalm ? 0 : Math.sin(state.time * 0.1) * 0.2;
  dust.position.y += prefersCalm ? 0 : Math.sin(state.time * 0.3) * 0.5;
}

export function animateEnding() {
  if (state.mode === 'won') {
    const t = clamp((state.time - state.wonAt) / 2.6, 0, 1);
    beaconLight.intensity = Math.sin((t * Math.PI) / 2) * lerp(4, 1, t);
    byId('where').textContent = 'La luz';
    if (state.world === 'b') {
      setBlend(1 - t);
      if (t > 0.6 && !lightGroup.visible) {
        lightGroup.visible = true;
        darkGroup.visible = false;
      }
    }
  }
}
