/**
 * Bucle principal y ajuste de tamaño.
 */
// El orden de creación del nivel es parte del resultado: comparte un generador con semilla.
import './world/level.js';
import './world/atmosphere.js';
import { animateFrame } from './animation/pose.js';
import { state } from './core/state.js';
import { stepSimulation } from './gameplay/step.js';
import { pollKeyboard } from './input/keyboard.js';
import { lowerQuality, quality, renderFrame, resizeRenderer } from './render/postprocess.js';
import { mergeStaticMeshes } from './render/primitives.js';
import { camera, darkGroup, lightGroup, sharedGroup } from './render/scene.js';
import { drawHint } from './ui/hints.js';
import { boot } from './ui/start-menu.js';
import { pollMouse } from './input/mouse.js';
import './input/touch.js';
import './ui/pause-menu.js';

for (const g of [lightGroup, darkGroup, sharedGroup]) {
  mergeStaticMeshes(g);
}

let accumulator = 0;

/**
 * Paso fijo con acumulador: la física no depende de los fotogramas por segundo.
 */
function advanceFrame(dt) {
  if (state.mode !== 'skills' && state.mode !== 'pause') {
    accumulator += dt;
    while (accumulator >= 1 / 120) {
      stepSimulation(1 / 120);
      accumulator -= 1 / 120;
    }

    animateFrame(dt);
  }

  drawHint();
}

let averageFrameTime = 0;
let framesSeen = 0;

/**
 * Bucle principal. Si el equipo va lento, baja la calidad gráfica por escalones.
 */
function loop(now) {
  const elapsed = state.lastFrameAt ? (now - state.lastFrameAt) / 1000 : 0.016;
  const dt = Math.min(0.05, elapsed);
  if (state.lastFrameAt && elapsed < 0.5 && ++framesSeen > 60) {
    averageFrameTime = averageFrameTime * 0.97 + elapsed * 0.03;
    if (framesSeen > 170 && averageFrameTime > 0.027 && quality > 0) {
      lowerQuality();
      framesSeen = 0;
      averageFrameTime = 0;
      resize();
    }
  }

  state.lastFrameAt = now;
  pollKeyboard();
  pollMouse(dt);
  advanceFrame(dt);
  renderFrame();
  requestAnimationFrame(loop);
}

function resize() {
  camera.ready = false;
  const width = innerWidth;
  const height = innerHeight;
  if (!width || !height) {
    return;
  }

  resizeRenderer(width, height);
  camera.aspect = width / height;
  camera.fov = width < height ? 56 : 46;
  camera.updateProjectionMatrix();
}

addEventListener('resize', resize);
boot();
resize();
requestAnimationFrame(loop);
