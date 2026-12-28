/**
 * Equipo: [ranura, nombre, defensa, bonificaciones, descripción].
 */

export const GEAR = {
  botas1: [
    'botas',
    'Botas de cuero',
    3,
    {
      v: 0.05,
    },
    'Andas un 5 % más rápido',
  ],
  botas2: ['botas', 'Botas de hierro', 8, {}, ''],
  guantes1: [
    'guantes',
    'Guantes de cuero',
    2,
    {
      f: 2,
    },
    '+2 de daño',
  ],
  guantes2: [
    'guantes',
    'Guanteletes de hierro',
    6,
    {
      f: 6,
    },
    '+6 de daño',
  ],
  cuerpo1: ['cuerpo', 'Coraza de cuero', 8, {}, ''],
  cuerpo2: ['cuerpo', 'Armadura de hierro', 18, {}, ''],
  casco1: [
    'casco',
    'Casco de hierro',
    7,
    {
      c: 0.15,
    },
    'La cordura baja un 15 % más despacio',
  ],
};

export const SLOTS = {
  casco: 'Casco',
  cuerpo: 'Cuerpo',
  guantes: 'Guantes',
  botas: 'Botas',
};
