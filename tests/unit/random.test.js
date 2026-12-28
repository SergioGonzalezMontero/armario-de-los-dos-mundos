import { beforeEach, expect, it, vi } from 'vitest';

beforeEach(() => vi.resetModules());

const sample = async () => {
  const { random } = await import('../../src/core/random.js');
  return Array.from({ length: 50 }, () => random(-2, 3));
};

it('repite la misma secuencia en cada carga', async () => {
  const first = await sample();
  vi.resetModules();
  expect(await sample()).toEqual(first);
});

it('se mantiene dentro del intervalo pedido', async () => {
  for (const value of await sample()) {
    expect(value).toBeGreaterThanOrEqual(-2);
    expect(value).toBeLessThanOrEqual(3);
  }
});
