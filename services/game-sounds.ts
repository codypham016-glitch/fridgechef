import { createAudioPlayer, type AudioPlayer } from 'expo-audio';

import { gameSounds, type GameSound } from '@/constants/game-sounds';

/** Two of each, so quick catches don't cut each other off. */
const COPIES = 2;
const players = new Map<GameSound, { all: AudioPlayer[]; next: number }>();

/** Loads the sounds. They respect the phone's silent switch. The returned function lets go of them. */
export function prepareGameSounds(): () => void {
  try {
    for (const name of Object.keys(gameSounds) as GameSound[]) {
      if (players.has(name)) continue;
      const all = Array.from({ length: COPIES }, () => createAudioPlayer(gameSounds[name]));
      players.set(name, { all, next: 0 });
    }
  } catch {
    // A game without sound is still a game.
  }
  return () => {
    for (const { all } of players.values()) for (const player of all) player.remove();
    players.clear();
  };
}

export function playGameSound(name: GameSound): void {
  const sound = players.get(name);
  if (!sound) return;
  const player = sound.all[sound.next]!;
  sound.next = (sound.next + 1) % sound.all.length;
  player.seekTo(0).catch(() => {});
  player.play();
}
