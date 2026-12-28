/**
 * Listas de lo que hay en el nivel y alta de cajas de colisión.
 */

export const occluders = [];
export const trees = [];
export const lawns = [];
export const solids = [];
export const movers = [];
export const closets = [];
export const fireflies = [];
export const drifters = [];

/**
 * Registra una caja de colisión. distance es lo avanzado en el nivel (z = -distance).
 */
export const addSolid = (x, y, distance, width, height, depth, worldId = null, extra = {}) => {
  const box = {
    x,
    y: y + height / 2,
    z: -distance,
    hx: width / 2,
    hy: height / 2,
    hz: depth / 2,
    w: worldId,
    off: false,
    ...extra,
  };
  solids.push(box);
  return box;
};
