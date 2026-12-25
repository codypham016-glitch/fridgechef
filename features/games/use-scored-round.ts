import { useMutation, useQueryClient } from '@tanstack/react-query';
import { randomUUID } from 'expo-crypto';
import { useEffect, useState } from 'react';

import { finishGame, startGame, type GameId } from '@/services/games';

import { gamesKey } from './queries';

/** - `offline`: the server never heard that the round started, so it can't count. */
export type Saving = 'playing' | 'saving' | 'saved' | 'failed' | 'offline';

/**
 * Tells the server when a round starts and what it scored. A round without a connection can still be
 * played, only for fun.
 */
export function useScoredRound(game: GameId) {
  const client = useQueryClient();
  const [id] = useState(randomUUID);
  const start = useMutation({ mutationFn: () => startGame(id, game), retry: 3 });
  const finish = useMutation({
    mutationFn: (score: number) => finishGame(id, score),
    retry: 2,
    onSettled: () => client.invalidateQueries({ queryKey: gamesKey }),
  });
  const { mutate: begin } = start;
  useEffect(() => begin(), [begin]);

  const [score, setScore] = useState<number | null>(null);
  const { mutate: send } = finish;
  // A short hiccup at the start is no reason to lose the score, so it waits for the start to arrive.
  const ready = start.isSuccess;
  useEffect(() => {
    if (ready && score !== null) send(score);
  }, [ready, score, send]);

  const saving: Saving =
    score === null
      ? 'playing'
      : start.isError
        ? 'offline'
        : finish.isError
          ? 'failed'
          : finish.isSuccess
            ? 'saved'
            : 'saving';
  return { saving, save: setScore, retry: () => score !== null && send(score) };
}
