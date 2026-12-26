import { useCallback, useEffect, useRef, useState } from 'react';

import type { GameSound } from '@/constants/game-sounds';
import { readSave, writeSave } from '@/services/game-saves';
import { playGameSound, prepareGameSounds } from '@/services/game-sounds';

const KEPT_AS = 'sounds-off';

/** The sounds of a game while it is on the screen, and whether someone wants to hear them. */
export function useGameSounds() {
  const [on, setOn] = useState(true);
  const audible = useRef(true);

  useEffect(() => {
    let current = true;
    void readSave(KEPT_AS).then((off) => {
      if (!current || off !== true) return;
      audible.current = false;
      setOn(false);
    });
    const letGo = prepareGameSounds();
    return () => {
      current = false;
      letGo();
    };
  }, []);

  const play = useCallback((name: GameSound) => {
    if (audible.current) playGameSound(name);
  }, []);
  const toggle = useCallback(() => {
    audible.current = !audible.current;
    setOn(audible.current);
    void writeSave(KEPT_AS, !audible.current);
  }, []);
  return { on, play, toggle };
}
