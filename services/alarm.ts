import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { Platform, Vibration } from 'react-native';

const EVERY_MS = 3000;
/** Long enough to notice, short enough not to drive the neighbors mad. */
const MAX_RINGS = 20;

let player: AudioPlayer | null = null;

/**
 * Gets the sound ready. Call it when someone starts a timer: browsers only allow sound later if it
 * was first played during a tap.
 */
export function prepareAlarm(): void {
  if (player) return;
  try {
    player = createAudioPlayer(require('@/assets/sounds/timer.wav'));
    if (Platform.OS === 'web') {
      // Stopped before it makes a sound. Safari doesn't count this when the player is muted.
      player.play();
      player.pause();
    } else {
      // A kitchen timer should ring even when the phone is on silent.
      setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'duckOthers' }).catch(
        () => {},
      );
    }
  } catch {
    // Without sound the timer still shows and vibrates.
    player = null;
  }
}

/** Rings until the returned function is called, or for a minute. */
export function ringAlarm(): () => void {
  prepareAlarm();
  let rings = 0;
  function ring() {
    rings += 1;
    if (rings > MAX_RINGS) return stop();
    if (Platform.OS !== 'web') Vibration.vibrate(600);
    player?.seekTo(0).catch(() => {});
    player?.play();
  }
  const timer = setInterval(ring, EVERY_MS);
  function stop() {
    clearInterval(timer);
    player?.pause();
  }
  ring();
  return stop;
}
