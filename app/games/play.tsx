import { useCallback, useState } from 'react';

import { PlayRound } from '@/components/games/play-round';
import { useClose } from '@/hooks/use-close';

/** Fridge Catch itself. Every round starts with a fresh kitchen. */
export default function PlayScreen() {
  const [round, setRound] = useState(1);
  const again = useCallback(() => setRound((count) => count + 1), []);
  return <PlayRound key={round} onAgain={again} onClose={useClose('/games')} />;
}
