/**
 * Ajustes del jugador, guardados en el navegador.
 */

export const settings = {
  fx: 80,
  am: 80,
  se: 100,
  iy: false,
};

try {
  Object.assign(settings, JSON.parse(localStorage.getItem('armario-ajustes')) || {});
} catch {}

export function saveOptions() {
  try {
    localStorage.setItem('armario-ajustes', JSON.stringify(settings));
  } catch {}
}
