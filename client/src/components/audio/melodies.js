const tau = 2 * Math.PI;
const hertz = (note) => 440 * 2 ** ((note - 69) / 12);

export const MELODY_SECONDS = 32;

const VOICE = [1, 0.46, 0.24, 0.07, 0.05];
const PAD = [1, 0.3, 0.1];
const STRING = [1, 0.5, 0.28, 0.14];

const SIREN_LEAD = [
  [0, 69, 4.6], [4, 70, 2], [5.6, 69, 2.2], [7.4, 67, 1.8], [8.8, 69, 6],
  [16, 74, 4], [19.4, 72, 2], [21, 70, 2], [22.6, 69, 3.4], [25.6, 65, 2.2], [27.4, 63, 2], [29, 62, 4],
];
const SIREN_ANSWER = [
  [2, 62, 6], [9.5, 65, 4.6], [13.4, 63, 3.6], [17, 65, 5], [22.4, 62, 5], [27, 57, 5],
];
const SIREN_ECHO = [[12, 74, 3], [14.4, 75, 2.4], [30, 74, 3]];
const DRIFT = [[45, 57, 64, 71], [41, 57, 60, 67], [48, 55, 64, 71], [43, 55, 59, 66]];
const BLOSSOM = [
  [0, 74], [1.5, 77], [2, 79], [4, 81], [6.5, 79], [7, 77], [8, 74], [10, 69], [11.5, 72], [12, 74],
  [16, 81], [17.5, 84], [18, 86], [20, 81], [22, 79], [23, 81], [24, 77], [26, 74], [27.5, 72], [28, 69], [30, 72],
];
const BLOSSOM_BASS = [[0, 50], [4, 57], [8, 46], [12, 53], [16, 50], [20, 57], [24, 43], [28, 45]];

function addNote(samples, rate, { start, seconds, note, gain, partials, attack, release, vibrato = 0, pluck = 0 }) {
  const count = Math.round(seconds * rate);
  const from = Math.round(start * rate);
  const step = (tau * hertz(note)) / rate;
  let phase = 0;
  for (let i = 0; i < count; i++) {
    const t = i / rate;
    const wobble = vibrato ? 1 + vibrato * Math.min(1, t / 1.2) * Math.sin(tau * 5.1 * t) : 1;
    phase += step * wobble;
    const fadeIn = Math.min(1, t / attack);
    const fadeOut = Math.min(1, (seconds - t) / release);
    const envelope = fadeIn * fadeIn * (3 - 2 * fadeIn) * fadeOut * fadeOut * (pluck ? Math.exp(-t * pluck) : 1);
    let value = 0;
    for (let k = 0; k < partials.length; k++) value += partials[k] * Math.sin(phase * (k + 1));
    samples[(from + i) % samples.length] += value * envelope * gain;
  }
}

function addEcho(samples, rate, taps) {
  const dry = samples.slice();
  for (const [seconds, gain] of taps) {
    const delay = Math.round(seconds * rate);
    for (let i = 0; i < samples.length; i++) {
      samples[i] += dry[(i - delay + samples.length) % samples.length] * gain;
    }
  }
}

function sirenSong(samples, rate) {
  const sing = (notes, gain) => notes.forEach(([start, note, seconds]) => addNote(samples, rate, {
    start, note, seconds, gain, partials: VOICE, attack: 0.9, release: 1.3, vibrato: 0.006,
  }));
  sing(SIREN_LEAD, 0.15);
  sing(SIREN_ANSWER, 0.1);
  sing(SIREN_ECHO, 0.05);
  for (const start of [0, 8, 16, 24]) {
    for (const [note, gain] of [[38, 0.11], [45, 0.07], [50, 0.04]]) {
      addNote(samples, rate, { start, note, seconds: 11, gain, partials: PAD, attack: 3, release: 3 });
    }
  }
  addEcho(samples, rate, [[0.29, 0.3], [0.53, 0.24], [0.97, 0.18], [1.61, 0.12]]);
}

function northernDrift(samples, rate) {
  DRIFT.forEach((chord, bar) => chord.forEach((note, voice) => addNote(samples, rate, {
    start: bar * 8 + voice * 0.5, note, seconds: 11.5, gain: voice ? 0.075 : 0.13,
    partials: PAD, attack: 3.6, release: 4, vibrato: 0.0015,
  })));
  addEcho(samples, rate, [[0.41, 0.25], [0.83, 0.2]]);
}

function blossomKeys(samples, rate) {
  const pluck = (notes, gain, seconds, decay) => notes.forEach(([start, note]) => addNote(samples, rate, {
    start, note, seconds, gain, partials: STRING, attack: 0.006, release: 0.6, pluck: decay,
  }));
  pluck(BLOSSOM, 0.17, 3.2, 1.6);
  pluck(BLOSSOM_BASS, 0.2, 5.5, 0.7);
  addEcho(samples, rate, [[0.33, 0.26], [0.75, 0.16]]);
}

export const MELODIES = { sirenSong, northernDrift, blossomKeys };
