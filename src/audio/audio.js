/**
 * Sonido sintetizado con Web Audio.
 */
import { settings } from '../core/settings.js';
import { state } from '../core/state.js';

let audioContext;
let ambientNodes;
let effectsOutput;
let ambientOutput;

export const applyVolume = () => {
  if (!effectsOutput) {
    return;
  }

  const now = audioContext.currentTime;
  effectsOutput.gain.setTargetAtTime((settings.fx / 80) ** 2, now, 0.03);
  ambientOutput.gain.setTargetAtTime((settings.am / 80) ** 2, now, 0.03);
};

export function wakeAudio() {
  try {
    if (!audioContext) {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
      effectsOutput = audioContext.createGain();
      ambientOutput = audioContext.createGain();
      effectsOutput.connect(audioContext.destination);
      ambientOutput.connect(audioContext.destination);
      applyVolume();
    }

    audioContext.resume()?.catch?.(() => {});
    updateDrone();
  } catch {}
}

/**
 * Tono corto que se desliza entre dos frecuencias. Todo el sonido se sintetiza, no hay archivos.
 */
export function playTone(fromHz, toHz, duration, volume) {
  if (!audioContext) {
    return;
  }

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const now = audioContext.currentTime;
  oscillator.type = 'triangle';
  oscillator.frequency.setValueAtTime(fromHz, now);
  oscillator.frequency.exponentialRampToValueAtTime(toHz, now + duration);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  oscillator.connect(gain).connect(effectsOutput);
  oscillator.start();
  oscillator.stop(now + duration);
}

let noiseBuffer;

const createNoise = () => {
  if (!noiseBuffer) {
    noiseBuffer = audioContext.createBuffer(
      1,
      audioContext.sampleRate * 2,
      audioContext.sampleRate,
    );
    const d = noiseBuffer.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      d[i] = Math.random() * 2 - 1;
    }
  }

  const source = audioContext.createBufferSource();
  source.buffer = noiseBuffer;
  source.loop = true;
  return source;
};

export function playNoise(duration, frequency, volume, sharpness = 1) {
  if (!audioContext) {
    return;
  }

  const source = createNoise();
  const filter = audioContext.createBiquadFilter();
  const gain = audioContext.createGain();
  const now = audioContext.currentTime;
  filter.type = 'bandpass';
  filter.frequency.value = frequency;
  filter.Q.value = sharpness;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.03, duration / 3));
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  source.connect(filter).connect(gain).connect(effectsOutput);
  source.start(now, Math.random());
  source.stop(now + duration + 0.05);
}

export function playGrowl(pitch, duration) {
  if (!audioContext) {
    return;
  }

  const now = audioContext.currentTime;
  const oscillator = audioContext.createOscillator();
  const wobble = audioContext.createOscillator();
  const wobbleGain = audioContext.createGain();
  const filter = audioContext.createBiquadFilter();
  const gain = audioContext.createGain();
  oscillator.type = 'sawtooth';
  oscillator.frequency.setValueAtTime(95 * pitch, now);
  oscillator.frequency.linearRampToValueAtTime(150 * pitch, now + duration * 0.3);
  oscillator.frequency.exponentialRampToValueAtTime(48 * pitch, now + duration);
  wobble.frequency.value = 27 * Math.sqrt(pitch);
  wobbleGain.gain.value = 38 * pitch;
  wobble.connect(wobbleGain).connect(oscillator.frequency);
  filter.type = 'lowpass';
  filter.frequency.value = 720 * pitch;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.1, now + 0.06);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  oscillator.connect(filter).connect(gain).connect(effectsOutput);
  oscillator.start();
  wobble.start();
  oscillator.stop(now + duration);
  wobble.stop(now + duration);
  playNoise(duration, 420 * pitch, 0.07);
}

/**
 * Fondo sonoro continuo, distinto en cada mundo.
 */
export function updateDrone() {
  if (!audioContext) {
    return;
  }

  if (!ambientNodes) {
    ambientNodes = {
      g: audioContext.createGain(),
      o: [0, 1].map(() => audioContext.createOscillator()),
      w: audioContext.createGain(),
      b: audioContext.createBiquadFilter(),
    };
    ambientNodes.g.gain.value = ambientNodes.w.gain.value = 0;
    ambientNodes.o.forEach((o) => {
      o.type = 'sine';
      o.connect(ambientNodes.g);
      o.start();
    });
    ambientNodes.g.connect(ambientOutput);
    const s = createNoise();
    ambientNodes.b.type = 'bandpass';
    ambientNodes.b.Q.value = 1.6;
    s.connect(ambientNodes.b).connect(ambientNodes.w).connect(ambientOutput);
    s.start();
    const l = audioContext.createOscillator();
    const lg = audioContext.createGain();
    l.frequency.value = 0.11;
    lg.gain.value = 120;
    l.connect(lg).connect(ambientNodes.b.frequency);
    l.start();
  }

  {
    const t = audioContext.currentTime;
    const on = state.mode === 'play';
    ambientNodes.w.gain.setTargetAtTime(on ? (state.world === 'a' ? 0.045 : 0.075) : 0, t, 0.5);
    ambientNodes.b.frequency.setTargetAtTime(state.world === 'a' ? 420 : 210, t, 0.5);
  }

  const frequencies = state.world === 'a' ? [98, 146.8] : [49, 51.9];
  const now = audioContext.currentTime;
  ambientNodes.o.forEach((o, i) => o.frequency.setTargetAtTime(frequencies[i], now, 0.2));
  ambientNodes.g.gain.setTargetAtTime(
    state.mode === 'play' ? (state.world === 'a' ? 0.008 : 0.05) : 0,
    now,
    0.4,
  );
}

export const audioReady = () => !!audioContext;
