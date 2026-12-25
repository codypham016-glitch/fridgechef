import type { DecorationId, OutfitId } from '@/constants/game-art';
import type { Gift } from '@/services/games';
import { formatDate, toDateKey } from '@/utils/dates';

export const outfitNames: Record<OutfitId, string> = {
  chef: 'Chef hat',
  knit: 'Winter knits',
  earmuffs: 'Earmuffs',
  reindeer: 'Reindeer',
  snowman: 'Snowman',
  golden_hat: 'Golden hat',
};

export const decorationNames: Record<DecorationId, string> = {
  lights: 'String lights',
  gingerbread_house: 'Gingerbread house',
  tree: 'Little tree',
  penguin: 'Penguin',
};

export const giftName = (id: string): string =>
  ({ ...outfitNames, ...decorationNames })[id as OutfitId | DecorationId] ?? 'Something new';

/** How to get a gift the chef doesn't have yet. */
export function howToGet(gift: Pick<Gift, 'deeds' | 'done'>): string {
  if (gift.deeds === null) return 'Daily gift';
  return `${gift.done ?? 0} of ${gift.deeds}`;
}

/** Earned by cooking and rescuing food, and still wrapped. */
export const earnedGifts = (gifts: readonly Gift[]) =>
  gifts.filter((gift) => !gift.owned && gift.deeds !== null && (gift.done ?? 0) >= gift.deeds);

/** The day and hour the board starts over, on this person's own clock: "Sunday at 7 PM". */
export function boardEnds(weekEndsAt: string): string {
  const end = new Date(weekEndsAt);
  const hour = new Intl.DateTimeFormat('en-US', { hour: 'numeric' }).format(end);
  return `${formatDate(toDateKey(end), { weekday: 'long' })} at ${hour}`;
}
