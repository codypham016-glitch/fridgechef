/** Made by scripts/build-game-sounds.mjs. */
export const gameSounds = {
  count: require('@/assets/sounds/game-count.wav') as number,
  go: require('@/assets/sounds/game-go.wav') as number,
  'catch-1': require('@/assets/sounds/game-catch-1.wav') as number,
  'catch-2': require('@/assets/sounds/game-catch-2.wav') as number,
  'catch-3': require('@/assets/sounds/game-catch-3.wav') as number,
  treat: require('@/assets/sounds/game-treat.wav') as number,
  power: require('@/assets/sounds/game-power.wav') as number,
  bad: require('@/assets/sounds/game-bad.wav') as number,
  boost: require('@/assets/sounds/game-boost.wav') as number,
  jump: require('@/assets/sounds/game-jump.wav') as number,
  throw: require('@/assets/sounds/game-throw.wav') as number,
  splat: require('@/assets/sounds/game-splat.wav') as number,
  rush: require('@/assets/sounds/game-rush.wav') as number,
  win: require('@/assets/sounds/game-win.wav') as number,
  end: require('@/assets/sounds/game-end.wav') as number,
} as const;
export type GameSound = keyof typeof gameSounds;
