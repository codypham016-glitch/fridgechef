export type Dictation = {
  listening: boolean;
  error: string | null;
  start: () => void;
  stop: () => void;
};

/** Phones have a microphone key on the keyboard, so the app needs no button or permission. */
export function useDictation(_onWords: (words: string) => void): Dictation | null {
  return null;
}
