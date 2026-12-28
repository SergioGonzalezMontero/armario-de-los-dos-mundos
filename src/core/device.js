/**
 * Preferencias y capacidades del dispositivo.
 */

export const prefersCalm = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const isTouch = matchMedia('(pointer:coarse)').matches;
