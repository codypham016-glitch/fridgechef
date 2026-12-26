import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * What the games remember on this device: karts, best runs and whether sound is off. It says nothing
 * about a person, so unlike drafts it stays when someone signs out, and visitors keep it as well.
 */
const keyFor = (name: string) => `game:${name}`;

export async function readSave(name: string): Promise<unknown> {
  try {
    return JSON.parse((await AsyncStorage.getItem(keyFor(name))) ?? 'null');
  } catch {
    return null;
  }
}

/** A game goes on when this fails, only without remembering. */
export async function writeSave(name: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(keyFor(name), JSON.stringify(value));
  } catch {
    // Storage is full or blocked.
  }
}
