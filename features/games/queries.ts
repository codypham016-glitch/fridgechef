import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { isDecoration, isOutfit, type DecorationId, type OutfitId } from '@/constants/game-art';
import {
  changeNickname,
  fetchGameHome,
  openGift,
  showOnBoard,
  wearOutfit,
  type GameHome,
  type GameId,
} from '@/services/games';

import { useNow } from '@/hooks/use-now';

import { seasonOf, type Season } from './seasons';

export const gamesKey = ['games'] as const;
const homeKey = (game: GameId) => [...gamesKey, game] as const;

export const useGameHome = (game: GameId = 'fridge_catch') =>
  useQuery({ queryKey: homeKey(game), queryFn: () => fetchGameHome(game) });

/** What someone picked, or the outfit of the season. Also when a newer app knows more outfits. */
export const outfitFor = (picked: string | null | undefined, season: Season): OutfitId =>
  isOutfit(picked) ? picked : season.outfit;

/** What stands in the chef's kitchen: all the decorations it has. */
export const ownedDecorations = (home: GameHome | undefined): DecorationId[] =>
  (home?.gifts ?? []).flatMap(({ id, owned }) => (owned && isDecoration(id) ? [id] : []));

/** What the chef wears around the app. The outfit of the season until the server has answered. */
export function useChefOutfit(): OutfitId {
  const { today } = useNow();
  return outfitFor(useGameHome().data?.outfit, seasonOf(today));
}

function useGameMutation<Input>(
  save: (input: Input) => Promise<void>,
  expect?: (home: GameHome, input: Input) => GameHome,
) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: save,
    onMutate: async (input: Input) => {
      if (!expect) return;
      await client.cancelQueries({ queryKey: gamesKey });
      client.setQueriesData<GameHome>(
        { queryKey: gamesKey },
        (home) => home && expect(home, input),
      );
    },
    onSettled: () => client.invalidateQueries({ queryKey: gamesKey }),
  });
}

export const useOpenGift = () => useGameMutation(openGift);
export const useWearOutfit = () =>
  useGameMutation(wearOutfit, (home, outfit) => ({ ...home, outfit }));
export const useShowOnBoard = () =>
  useGameMutation(showOnBoard, (home, on_board) => ({ ...home, on_board }));
export const useChangeNickname = () => useGameMutation<void>(changeNickname);
