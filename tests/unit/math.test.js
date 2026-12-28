import { describe, expect, it } from 'vitest';
import { clamp, segmentBoxHit, segmentSphereHit, vec3, wrapAngle } from '../../src/core/math.js';

const unitBox = [-1, 1, -1, 1, -1, 1];

describe('segmentBoxHit', () => {
  it('devuelve la fracción del recorrido hasta la caja', () => {
    expect(segmentBoxHit(vec3(-5, 0, 0), vec3(5, 0, 0), ...unitBox)).toBeCloseTo(0.4);
  });

  it('devuelve 1 si el segmento pasa de largo', () => {
    expect(segmentBoxHit(vec3(-5, 3, 0), vec3(5, 3, 0), ...unitBox)).toBe(1);
  });

  it('devuelve 1 si el segmento se queda corto', () => {
    expect(segmentBoxHit(vec3(-5, 0, 0), vec3(-2, 0, 0), ...unitBox)).toBe(1);
  });

  it('devuelve 0 si empieza dentro', () => {
    expect(segmentBoxHit(vec3(0, 0, 0), vec3(5, 0, 0), ...unitBox)).toBe(0);
  });
});

describe('segmentSphereHit', () => {
  it('detecta una flecha rápida que atraviesa la esfera en un solo paso', () => {
    expect(segmentSphereHit(vec3(-50, 0, 0), vec3(50, 0, 0), vec3(0, 0, 0), 0.5)).toBeCloseTo(0.5);
  });

  it('devuelve 2 si no la toca', () => {
    expect(segmentSphereHit(vec3(-5, 2, 0), vec3(5, 2, 0), vec3(0, 0, 0), 0.5)).toBe(2);
  });
});

describe('ángulos y límites', () => {
  it('wrapAngle da el giro equivalente más corto', () => {
    expect(wrapAngle(3 * Math.PI + 0.1)).toBeCloseTo(-Math.PI + 0.1);
    expect(wrapAngle(0.5)).toBeCloseTo(0.5);
  });

  it('clamp respeta los límites', () => {
    expect([clamp(-1, 0, 1), clamp(0.5, 0, 1), clamp(2, 0, 1)]).toEqual([0, 0.5, 1]);
  });
});
