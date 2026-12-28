/**
 * Estado compartido de la partida. Es la única fuente de verdad: las reglas lo cambian
 * y la imagen y la interfaz solo lo leen.
 */

export const createHero = () => ({
  skills: {
    salto: 0,
    nadar: 0,
    escalar: 0,
    invisible: 0,
    volar: 0,
  },
  attributes: {
    vit: 0,
    fue: 0,
    def: 0,
    vol: 0,
  },
  equipped: {},
  inventory: [],
  points: 0,
  xp: 0,
  level: 1,
  weapon: null,
  weapons: [],
  flasks: 3,
  targets: [],
});

export const player = {
  x: 0,
  y: 0,
  z: 3,
  vx: 0,
  vy: 0,
  vz: 0,
  on: null,
  airTime: 0,
  jumpBuffer: 0,
  yaw: 0,
  climb: 0,
  hop: 0,
  roll: 0,
  rollCooldown: 0,
  rx: 0,
  rz: 0,
  usedDoubleJump: false,
  fly: false,
  inWater: false,
};

export const input = {
  x: 0,
  z: 0,
  jump: false,
  attack: false,
  hide: false,
  roll: false,
  drink: false,
};

export const keysDown = new Set();

export const state = {
  /** 0 = luz, 1 = tinieblas; interpola colores y luces */
  worldBlend: 0,
  /** 0..1: cuánto ha subido la plataforma que despierta la diana */
  hiddenPlatformRise: 0,
  /** 'a' = luz, 'b' = tinieblas */
  world: 'a',
  hero: createHero(),
  profile: {
    name: '',
    girl: false,
    col: 0,
  },
  /** Personaje */
  health: 100,
  sanity: 100,
  madnessTimer: 0,
  invulnerableFor: 0,
  stamina: 1,
  invisibleFor: 0,
  invisibleCooldown: 0,
  /** ataque en curso, o null */
  attack: null,
  /** 0..1: cuánto te ha visto el vigilante */
  detection: 0,
  /** 'menu' | 'play' | 'skills' | 'pause' | 'won' */
  mode: 'menu',
  /** Progreso en el nivel */
  checkpoint: 0,
  checkpointWorld: 'a',
  hasKey: false,
  gateOpen: false,
  /** reloj de la simulación, en segundos */
  time: 0,
  /** Cámara */
  cameraYaw: 0,
  /** cambio de mundo o reaparición en curso, o null */
  transition: null,
  closetArmed: true,
  stridePhase: 0,
  firefliesFound: 0,
  wonAt: 0,
  squash: 0,
  lockedEnemy: null,
  /** apuntando con el arco */
  aiming: false,
  aimBlend: 0,
  cameraShake: 0,
  watcherBlindFor: 0,
  levelUpNoticeUntil: 0,
  firstPerson: false,
  lastLookAt: -9,
  cameraPitch: 0.36,
  firstPersonBlend: 0,
  /** Mensajes en pantalla */
  message: '',
  messageUntil: 0,
  bannerUntil: 0,
  shownHint: '',
  /** partida leída de localStorage, si la hay */
  savedGame: null,
  lastFrameAt: 0,
  barricadeHealth: 2,
  diedFalling: 0,
};
