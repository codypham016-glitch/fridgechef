import { Asset } from 'expo-asset';

import { gameSounds, type GameSound } from '@/constants/game-sounds';

/**
 * In browsers the games use Web Audio: it plays at the moment of the catch, where an audio element is
 * late, and one tap allows every sound after it.
 */
let context: AudioContext | null = null;
const buffers = new Map<GameSound, AudioBuffer>();

const wake = () => {
  if (context?.state === 'suspended') context.resume().catch(() => {});
};

export function prepareGameSounds(): () => void {
  if (typeof AudioContext === 'undefined') return () => {};
  if (!context) {
    const made = new AudioContext();
    context = made;
    for (const name of Object.keys(gameSounds) as GameSound[]) {
      fetch(Asset.fromModule(gameSounds[name]).uri)
        .then((answer) => answer.arrayBuffer())
        .then((data) => made.decodeAudioData(data))
        .then((buffer) => buffers.set(name, buffer))
        .catch(() => {
          // A game without sound is still a game.
        });
    }
  }
  wake();
  // Browsers keep sound off until someone presses something.
  const moments = ['pointerdown', 'pointerup', 'keydown'] as const;
  for (const moment of moments) window.addEventListener(moment, wake);
  return () => {
    for (const moment of moments) window.removeEventListener(moment, wake);
    context?.suspend().catch(() => {});
  };
}

export function playGameSound(name: GameSound): void {
  const buffer = buffers.get(name);
  if (!context || !buffer || context.state !== 'running') return;
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.connect(context.destination);
  source.start();
}
