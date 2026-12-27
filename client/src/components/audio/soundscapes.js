import { MELODIES, MELODY_SECONDS } from './melodies.js';

const FULL_RATE = 24000;
const MELODY_RATE = 12000;
const tau = 2 * Math.PI;
const chords = [
  [50, 57, 60, 64], [50, 57, 62, 65], [46, 53, 57, 62], [46, 53, 60, 64],
  [48, 55, 59, 62], [48, 55, 57, 64], [45, 52, 55, 60], [45, 52, 59, 62],
].map((chord) => chord.map((note) => tau * 440 * 2 ** ((note - 69) / 12)));

function keys(t, white) {
  const bar = Math.floor(t / 4) % chords.length;
  const phase = t % 4;
  const beat = t % 1;
  const envelope = (1 - Math.exp(-phase * 24)) * Math.exp(-phase * 0.55) * Math.min(1, (4 - phase) * 5);
  let pad = 0;
  for (const frequency of chords[bar]) {
    pad += Math.sin(frequency * phase) + 0.24 * Math.sin(2 * frequency * phase);
  }
  const bass = Math.sin(chords[bar][0] * phase / 2);
  const kick = Math.sin(tau * (75 - beat * 40) * beat) * Math.exp(-beat * 13);
  const brush = t % 2 >= 1 ? white * Math.exp(-beat * 16) : 0;
  return (pad * 0.065 + bass * 0.12) * envelope + kick * 0.17 + brush * 0.055 + white * 0.004;
}

function deepFocus(t, channel) {
  const carrier = Math.sin(tau * (channel ? 182 : 176) * t);
  const swell = Math.sin(tau * t / 16);
  const pad = Math.sin(tau * 88 * t) + Math.sin(tau * 132 * t) + Math.sin(tau * 220 * t);
  return 0.13 * carrier + (0.065 + 0.02 * swell) * pad;
}

const LONG_LOOPS = new Set(['lofiBeats', 'oceanWaves', 'campfire']);

export function createSoundscape(context, id) {
  const melody = MELODIES[id];
  const rate = melody ? MELODY_RATE : FULL_RATE;
  const seconds = melody ? MELODY_SECONDS : LONG_LOOPS.has(id) ? 32 : 16;
  const length = seconds * rate;
  const buffer = context.createBuffer(id === 'deepFocus' ? 2 : 1, length, rate);
  const overlap = rate / 4;
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const samples = buffer.getChannelData(channel);
    let low = 0;
    let drop = 0;
    let crackle = 0;
    for (let i = 0; i < length + overlap; i++) {
      const t = i / rate;
      const white = Math.random() * 2 - 1;
      let value;
      if (id === 'lofiBeats') value = keys(t, white);
      else if (id === 'deepFocus') value = deepFocus(t, channel);
      else if (id === 'brownNoise') {
        low = low * 0.993 + white * 0.028;
        value = low;
      } else if (id === 'oceanWaves') {
        const swell = (0.5 - 0.5 * Math.cos(tau * t / 8)) ** 2;
        const wash = (0.5 - 0.5 * Math.cos(tau * (t / 32 * 3 + 0.3))) ** 2;
        low = low * 0.965 + white * 0.035;
        value = low * (0.5 + 1.5 * swell + 0.7 * wash) + white * 0.045 * swell * swell;
      } else if (id === 'campfire') {
        low = low * 0.985 + white * 0.022;
        if (Math.random() < 0.0004) crackle = 0.12 + Math.random() ** 3 * 0.5;
        else crackle *= 0.988;
        value = low * (0.85 + 0.15 * Math.sin(tau * t / 4)) + white * (0.006 + crackle);
      } else if (melody) {
        low = low * 0.97 + white * 0.03;
        value = low * 0.09;
      } else {
        low = low * 0.9 + white * 0.1;
        drop = Math.random() < 0.0018 ? 0.2 : drop * 0.996;
        value = (low * 0.55 + white * (0.045 + drop)) * (0.84 + 0.16 * Math.cos(tau * t / 8));
      }
      if (i < length) samples[i] = value;
      else {
        const j = i - length;
        const mix = j / overlap;
        samples[j] = value * (1 - mix) + samples[j] * mix;
      }
    }
    melody?.(samples, rate);
  }
  return buffer;
}

function ramp(param, level, now, seconds) {
  if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(now);
  else {
    const current = param.value;
    param.cancelScheduledValues(now);
    param.setValueAtTime(current, now);
  }
  param.linearRampToValueAtTime(level, now + seconds);
}

export function createMixer(context) {
  const master = context.createGain();
  master.gain.value = 0;
  master.connect(context.destination);
  const buffers = new Map();
  const layers = new Map();
  const offsets = new Map();

  function pause(id) {
    const layer = layers.get(id);
    if (!layer) return;
    const { source, gain, started } = layer;
    const now = context.currentTime;
    offsets.set(id, (now - started) % source.buffer.duration);
    ramp(gain.gain, 0, now, 0.22);
    source.stop(now + 0.23);
    layers.delete(id);
  }

  function update(ids, volumes, level) {
    for (const id of layers.keys()) {
      if (!ids.includes(id)) pause(id);
    }
    for (const id of ids) {
      if (!layers.has(id)) {
        if (!buffers.has(id)) buffers.set(id, createSoundscape(context, id));
        const source = context.createBufferSource();
        source.buffer = buffers.get(id);
        source.loop = true;
        const gain = context.createGain();
        gain.gain.value = 0;
        source.connect(gain).connect(master);
        source.onended = () => {
          source.disconnect();
          gain.disconnect();
        };
        const offset = offsets.get(id) || 0;
        source.start(0, offset);
        layers.set(id, { source, gain, started: context.currentTime - offset });
      }
      ramp(layers.get(id).gain.gain, volumes[id], context.currentTime, 0.12);
    }
    ramp(master.gain, level, context.currentTime, 0.55);
  }

  return {
    update,
    close() {
      master.disconnect();
      for (const { source } of layers.values()) source.stop();
      layers.clear();
      buffers.clear();
      context.close().catch(() => {});
    },
  };
}
