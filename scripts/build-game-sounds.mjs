// Makes the sounds of the games from plain waves, so nobody else's sounds are in the app.
// Run `node scripts/build-game-sounds.mjs` after changing one. It writes assets/sounds/game-*.wav.
import { writeFileSync } from 'node:fs';

const RATE = 22050;
const TAU = Math.PI * 2;

const sine = (phase) => Math.sin(TAU * phase);
/** A sine with some overtones: a wooden bar rather than a beep. */
const wood = (phase) => 0.75 * sine(phase) + 0.2 * sine(phase * 4) + 0.05 * sine(phase * 9);
const soft = (phase) => 0.8 * sine(phase) + 0.2 * sine(phase * 2);

let state = 1;
const noise = () => {
  state = (state * 1103515245 + 12345) % 2147483648;
  return state / 1073741824 - 1;
};

/** One note. `to` lets it glide, `fade` is how fast it dies away. */
const note = (
  from,
  { start = 0, long = 0.18, to = from, fade = 14, loud = 0.5, wave = wood } = {},
) => ({
  start,
  long,
  sample(time) {
    const part = time / long;
    const phase = from * time + ((to - from) * time * part) / 2;
    return wave(phase) * Math.exp(-fade * time) * loud;
  },
});

/** A puff of noise. `dark` takes the hiss out. */
const puff = ({ start = 0, long = 0.2, fade = 16, loud = 0.5, dark = 0.7, rise = 0 } = {}) => {
  let last = 0;
  return {
    start,
    long,
    sample(time) {
      last = last * dark + noise() * (1 - dark);
      const swell = rise ? Math.min(1, time / rise) : 1;
      return last * swell * Math.exp(-fade * Math.max(0, time - rise)) * loud * 2;
    },
  };
};

const C5 = 523.25;
const step = (semitones) => C5 * 2 ** (semitones / 12);

const sounds = {
  count: [note(step(-5), { long: 0.16 })],
  go: [note(step(7), { long: 0.4, fade: 8 }), note(step(12), { long: 0.4, fade: 8, loud: 0.3 })],
  'catch-1': [note(step(4), { long: 0.14, fade: 22 })],
  'catch-2': [note(step(9), { long: 0.14, fade: 22 })],
  'catch-3': [note(step(14), { long: 0.14, fade: 22 })],
  treat: [0, 4, 7, 12].map((by, index) =>
    note(step(by + 4), { start: index * 0.055, long: 0.22, loud: 0.38 }),
  ),
  power: [0, 5, 9, 12, 17].map((by, index) =>
    note(step(by), { start: index * 0.06, long: 0.3, fade: 9, loud: 0.34, wave: soft }),
  ),
  bad: [
    note(210, { to: 110, long: 0.32, fade: 8, loud: 0.5, wave: soft }),
    puff({ long: 0.12, dark: 0.85, loud: 0.4 }),
  ],
  boost: [
    puff({ long: 0.55, fade: 7, dark: 0.8, rise: 0.08, loud: 0.7 }),
    note(180, { to: 620, long: 0.45, fade: 5, loud: 0.25, wave: soft }),
  ],
  jump: [note(300, { to: 900, long: 0.24, fade: 8, loud: 0.42, wave: soft })],
  throw: [note(900, { to: 380, long: 0.16, fade: 12, loud: 0.35, wave: soft })],
  splat: [
    puff({ long: 0.2, fade: 20, dark: 0.6, loud: 0.7 }),
    note(320, { to: 90, long: 0.2, fade: 14, loud: 0.45, wave: soft }),
  ],
  rush: [0, 7, 0, 7, 12].map((by, index) =>
    note(step(by), { start: index * 0.09, long: 0.22, loud: 0.4 }),
  ),
  win: [0, 4, 7, 12, 7, 12, 16].map((by, index) =>
    note(step(by), { start: index * 0.11, long: 0.5, fade: 7, loud: 0.34 }),
  ),
  end: [7, 4, 0].map((by, index) =>
    note(step(by), { start: index * 0.14, long: 0.45, fade: 7, loud: 0.36 }),
  ),
};

for (const [name, parts] of Object.entries(sounds)) {
  const long = Math.max(...parts.map((part) => part.start + part.long));
  const samples = Array.from({ length: Math.ceil(long * RATE) }, () => 0);
  for (const { start, long: lasts, sample } of parts) {
    const first = Math.round(start * RATE);
    const count = Math.floor(lasts * RATE);
    for (let index = 0; index < count; index++) {
      const time = index / RATE;
      // In and out within milliseconds, so it never clicks.
      const edge = Math.min(1, time / 0.004, (lasts - time) / 0.02);
      samples[first + index] += sample(time) * edge;
    }
  }
  const data = Buffer.alloc(44 + samples.length * 2);
  data.write('RIFF', 0);
  data.writeUInt32LE(36 + samples.length * 2, 4);
  data.write('WAVEfmt ', 8);
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20);
  data.writeUInt16LE(1, 22);
  data.writeUInt32LE(RATE, 24);
  data.writeUInt32LE(RATE * 2, 28);
  data.writeUInt16LE(2, 32);
  data.writeUInt16LE(16, 34);
  data.write('data', 36);
  data.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((sample, index) =>
    data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, sample)) * 32000), 44 + index * 2),
  );
  writeFileSync(new URL(`../assets/sounds/game-${name}.wav`, import.meta.url), data);
}
