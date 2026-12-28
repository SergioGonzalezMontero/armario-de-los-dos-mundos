/**
 * Números de daño que flotan sobre la escena.
 */
import { vec3 } from '../core/math.js';
import { camera } from '../render/scene.js';

/* números de daño */
export const floatingTexts = [];

export function floatText(x, y, z, text, color) {
  const element = document.createElement('div');
  element.className = 'fl';
  element.textContent = text;
  element.style.color = color;
  document.body.appendChild(element);
  floatingTexts.push({
    e: element,
    v: vec3(x, y, z),
    t: 0,
  });
  if (floatingTexts.length > 14) {
    floatingTexts.shift().e.remove();
  }
}

export function animateFloats(dt) {
  for (let i = floatingTexts.length; i--;) {
    const f = floatingTexts[i];
    f.t += dt;
    if (f.t > 0.95) {
      f.e.remove();
      floatingTexts.splice(i, 1);
      continue;
    }

    const q = f.v.clone();
    q.y += f.t * 0.9;
    q.project(camera);
    f.e.style.transform = `translate(${((q.x + 1) / 2) * innerWidth}px,${((1 - q.y) / 2) * innerHeight}px) translate(-50%,-50%) scale(${f.t < 0.12 ? 0.6 + f.t * 5 : 1.1 - f.t * 0.15})`;
    f.e.style.opacity = f.t > 0.6 ? (0.95 - f.t) / 0.35 : 1;
  }
}
