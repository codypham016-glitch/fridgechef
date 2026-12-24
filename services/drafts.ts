import AsyncStorage from '@react-native-async-storage/async-storage';

/** Unfinished input, kept on the device until it is saved or cancelled. Cleared by clearDevice. */
const keyFor = (name: string) => `draft:${name}`;

export async function readDraft(name: string): Promise<unknown> {
  try {
    return JSON.parse((await AsyncStorage.getItem(keyFor(name))) ?? 'null');
  } catch {
    return null;
  }
}

/** Failing to keep a draft never gets in the way of writing it. */
export async function writeDraft(name: string, value: unknown): Promise<void> {
  try {
    if (value === null) await AsyncStorage.removeItem(keyFor(name));
    else await AsyncStorage.setItem(keyFor(name), JSON.stringify(value));
  } catch {
    // Storage is full or blocked.
  }
}
