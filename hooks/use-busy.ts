import { useState } from 'react';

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
