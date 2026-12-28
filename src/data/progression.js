/**
 * Puntos seguros, habilidades y atributos.
 */

export const CHECKPOINTS = [
  [0, 0, -3],
  [0, 0, 11],
  [0, 0, 22],
  [0, 0, 39],
  [0, 2.7, 54],
  [0, 3, 73],
  [0, 3.6, 88],
  [0, 3.6, 96],
  [0, 3.6, 122.3],
  [0, 9, 132.6],
  [0, 9, 151.4],
  [0, 9, 167.4],
];

/* Habilidades: cada una guarda su nivel (0 = por descubrir) */
export const SKILLS = {
  salto: ['Saltar', 'Espacio para saltar.', ['Salto normal', 'Saltas más alto', 'Doble salto']],
  nadar: [
    'Nadar',
    'Ya puedes entrar en el agua. Salta para salir.',
    ['Nadas despacio', 'Nadas más rápido', 'Nadas como un pez'],
  ],
  escalar: [
    'Escalar',
    'Camina hacia la hiedra para trepar.',
    ['Trepas un muro corto', 'Aguantas más y subes antes', 'Trepas casi sin cansarte'],
  ],
  invisible: [
    'Hacerte invisible',
    'Pulsa R para que nadie te vea.',
    ['Dura 4 segundos', 'Dura 6,5 segundos', 'Dura 9 segundos'],
  ],
  volar: [
    'Volar',
    'Mantén pulsado el salto en el aire.',
    ['Vuelo corto', 'Vuelo medio', 'Vuelo largo'],
  ],
};

export const ATTRIBUTES = {
  vit: ['Vitalidad', '+15 de vida máxima'],
  fue: ['Fuerza', '+4 de daño'],
  def: ['Defensa', '+4 de defensa'],
  vol: ['Voluntad', 'La cordura baja más despacio'],
};
