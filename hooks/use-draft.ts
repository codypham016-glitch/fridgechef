import { useCallback, useEffect, useRef, useState } from 'react';

import { readDraft, writeDraft } from '@/services/drafts';

const WAIT_MS = 400;

/**
 * Keeps unfinished input on the device, so closing the app or losing the page doesn't lose it.
 * `restore` gets what was kept, once, unless something new was written first. Call `forget` when it
 * is saved or thrown away. Without a name nothing is kept.
 */
export function useDraft<V>(
  name: string | null,
  value: V,
  options: { isEmpty: (value: V) => boolean; restore: (kept: unknown) => boolean },
) {
  const [restored, setRestored] = useState(false);
  const latest = useRef({ value, ...options });
  const state = useRef<'reading' | 'open' | 'closed'>(name ? 'reading' : 'closed');
  useEffect(() => {
    latest.current = { value, ...options };
  });

  useEffect(() => {
    if (!name) return;
    let current = true;
    readDraft(name).then((kept) => {
      if (!current || state.current !== 'reading') return;
      state.current = 'open';
      const { isEmpty, restore, value: now } = latest.current;
      if (kept !== null && isEmpty(now)) setRestored(restore(kept));
    });
    return () => {
      current = false;
    };
  }, [name]);

  const text = JSON.stringify(value);
  useEffect(() => {
    if (!name || state.current === 'closed') return;
    const timer = setTimeout(() => {
      if (state.current !== 'open') return;
      const { isEmpty, value: now } = latest.current;
      writeDraft(name, isEmpty(now) ? null : now);
    }, WAIT_MS);
    return () => clearTimeout(timer);
  }, [name, text]);

  const forget = useCallback(() => {
    state.current = 'closed';
    if (name) writeDraft(name, null);
  }, [name]);

  return { restored, forget };
}
