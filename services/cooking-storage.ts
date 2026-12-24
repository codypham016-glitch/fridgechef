import AsyncStorage from '@react-native-async-storage/async-storage';

/** Kept on the device, per account. Cooking has to work without a connection. */
const keyFor = (userId: string) => `cooking:${userId}`;

export async function readCooking(userId: string): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(keyFor(userId));
  } catch {
    return null;
  }
}

/** Failing to save only means that a restart forgets the step, so it never interrupts cooking. */
export async function writeCooking(userId: string, text: string | null): Promise<void> {
  try {
    if (text === null) await AsyncStorage.removeItem(keyFor(userId));
    else await AsyncStorage.setItem(keyFor(userId), text);
  } catch {
    // Storage is full or blocked.
  }
}
