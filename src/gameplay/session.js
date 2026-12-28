/**
 * Empezar de cero.
 */
import { createHero, state } from '../core/state.js';
import { enemies } from '../enemies/models.js';
import { respawn } from './lifecycle.js';
import { refreshHud } from '../ui/hud.js';
import {
  barricade,
  barricadeMesh,
  beaconLight,
  bulbMaterial,
  crate,
  gate,
  key,
} from '../world/level.js';
import { targets } from '../world/props.js';
import { fireflies, occluders } from '../world/registry.js';
import { switchWorld } from '../world/switch-world.js';

/**
 * Devuelve el mundo y el personaje a su estado inicial.
 */
export function clearProgress() {
  state.checkpoint = 0;
  state.checkpointWorld = 'a';
  state.hasKey = state.gateOpen = gate.off = barricade.off = false;
  state.barricadeHealth = 2;
  barricadeMesh.visible = key.visible = true;
  occluders.find((o) => o[0] === barricadeMesh)[4] = 6.8;
  state.firefliesFound = 0;
  for (const firefly of fireflies) {
    firefly.got = false;
    firefly.g.visible = true;
  }

  for (const enemy of enemies) {
    enemy.dead = enemy.summoned;
    enemy.g.visible = !enemy.summoned;
    enemy.hp = enemy.max;
    enemy.phase = 1;
    enemy.awake = false;
    enemy.stage = enemy.name = '';
  }

  state.hiddenPlatformRise = 0;
  for (const target of targets) {
    target.on = false;
    target.c.material.color.set('#ff7a30');
  }

  crate.x = 2;
  crate.z = -45.5;
  bulbMaterial.color.set('#31484c');
  beaconLight.intensity = 0;
  state.hero = createHero();
  state.health = 100;
  state.sanity = 100;
  switchWorld('a');
}

export function startNewGame() {
  clearProgress();
  respawn();
  refreshHud();
}
