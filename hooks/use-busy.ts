import { randomUUID } from 'expo-crypto';
import { useRef, useState } from 'react';

/** Runs one task at a time. A second tap is ignored, even before the button can redraw. */
export function useBusy() {
  const [busy, setBusy] = useState(false);
  async function run(task: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    try {
      await task();
    } finally {
      setBusy(false);
    }
  }
  return { busy, run };
}

/**
 * Names a request, so the server can tell a second try from a second wish. The same input keeps its
 * id until `done`, because after a lost reply nobody knows whether the first try was saved.
 */
export function useRequestId() {
  const pending = useRef(new Map<string, string>());
  return {
    idFor(input: string) {
      const id = pending.current.get(input) ?? randomUUID();
      pending.current.set(input, id);
      return id;
    },
    done: (input: string) => pending.current.delete(input),
  };
}
