/**
 * Texturas generadas en un canvas.
 */
import * as THREE from 'three';

export const glowTexture = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const q = c.getContext('2d');
  const g = q.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, '#fff');
  g.addColorStop(0.35, '#ffffffcc');
  g.addColorStop(1, '#fff0');
  q.fillStyle = g;
  q.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(c);
})();
