/**
 * Aleatoriedad reproducible para construir el nivel.
 */

let seed = 7;

/**
 * Generador pseudoaleatorio con semilla (Lehmer): el nivel sale idéntico en cada partida.
 */
export const random = (a = 0, b = 1) => {
  seed = (seed * 16807) % 2147483647;
  return a + ((b - a) * seed) / 2147483647;
};
