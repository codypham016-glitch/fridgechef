import type { FoodDrawing } from '@/constants/food-drawings';
import type { OutfitId } from '@/constants/game-art';
import type { DateKey } from '@/utils/dates';

/** Drawn for the game in components/games/pieces.tsx. The other foods are the app's own drawings. */
export type TreatId = 'gingerbread' | 'cocoa';
export type SeasonId = 'winter';

/**
 * What a season changes. To add one: list it here, draw its window in components/games/kitchen-scene.tsx
 * and its outfits in components/common/chef-outfit.tsx, and add its gifts to `game_gifts` with a migration.
 * The rules of the games stay the same.
 */
export type Season = {
  id: SeasonId;
  title: string;
  /** Months it runs, 1 to 12. */
  months: readonly number[];
  /** What the chef wears until someone picks something else. */
  outfit: OutfitId;
  outfitName: string;
  /** Fresh food that falls. Each needs a face in constants/food-faces.ts. */
  foods: readonly FoodDrawing[];
  /** Worth more, and rarer. */
  treats: readonly TreatId[];
  treatNames: string;
};

export const seasons: Record<SeasonId, Season> = {
  winter: {
    id: 'winter',
    title: 'Winter',
    months: [12, 1, 2],
    outfit: 'knit',
    outfitName: 'Winter knits',
    foods: ['carrot', 'potato', 'onion', 'mushroom', 'cabbage', 'orange', 'pear', 'milk'],
    treats: ['gingerbread', 'cocoa'],
    treatNames: 'Gingerbread and cocoa',
  },
};

/** The season of a day. A month without its own season keeps winter. */
export function seasonOf(day: DateKey): Season {
  const month = Number(day.slice(5, 7));
  return Object.values(seasons).find(({ months }) => months.includes(month)) ?? seasons.winter;
}
