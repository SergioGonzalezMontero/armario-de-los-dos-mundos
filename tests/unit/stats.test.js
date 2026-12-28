import { beforeEach, describe, expect, it } from 'vitest';
import { createHero, state } from '../../src/core/state.js';
import {
  damageTaken,
  defense,
  heroName,
  maxHealth,
  sanityDuration,
  speedFactor,
  weaponDamage,
  xpToNextLevel,
} from '../../src/gameplay/stats.js';

beforeEach(() => {
  state.hero = createHero();
  state.profile = { name: '', girl: false, col: 0 };
});

describe('personaje recién creado', () => {
  it('tiene los valores base', () => {
    expect(maxHealth()).toBe(100);
    expect(defense()).toBe(0);
    expect(speedFactor()).toBe(1);
    expect(sanityDuration()).toBe(45);
    expect(xpToNextLevel()).toBe(28);
  });

  it('usa un nombre por defecto si no se escribe ninguno', () => {
    expect(heroName()).toBe('Elías');
    state.profile.name = '  Vera ';
    expect(heroName()).toBe('Vera');
  });
});

describe('mejoras y equipo', () => {
  it('el nivel y la vitalidad suben la vida', () => {
    state.hero.level = 3;
    state.hero.attributes.vit = 2;
    expect(maxHealth()).toBe(100 + 8 * 2 + 15 * 2);
  });

  it('el equipo suma defensa y bonificaciones', () => {
    state.hero.equipped = { botas: 'botas1', guantes: 'guantes1', casco: 'casco1' };
    expect(defense()).toBe(3 + 2 + 7);
    expect(speedFactor()).toBeCloseTo(1.05);
    expect(weaponDamage('espada')).toBe(12 + 2);
    expect(sanityDuration()).toBeGreaterThan(45);
  });

  it('ignora piezas que no existen', () => {
    state.hero.equipped = { botas: 'inventadas' };
    expect(defense()).toBe(0);
  });
});

describe('daño recibido', () => {
  it('sin defensa entra completo', () => {
    expect(damageTaken(20)).toBe(20);
  });

  it('con 50 de defensa entra la mitad', () => {
    state.hero.equipped = { cuerpo: 'cuerpo2', botas: 'botas2', guantes: 'guantes2' };
    state.hero.attributes.def = 5;
    expect(defense()).toBe(52);
    expect(damageTaken(102)).toBe(50);
  });

  it('nunca baja de 1', () => {
    state.hero.attributes.def = 5;
    expect(damageTaken(0.1)).toBe(1);
  });
});
