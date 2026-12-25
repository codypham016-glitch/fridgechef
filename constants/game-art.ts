/** Colors of the games and the chef's outfits. The same in both schemes, like the chef. */
export const gameColors = {
  wall: '#FFE09A',
  wallLine: '#F6CF7A',
  floor: '#D9945A',
  floorLine: '#BD7840',
  shelf: '#C98147',
  shelfFront: '#A9642F',
  frame: '#FFF6DF',
  sky: '#9CCDE9',
  hill: '#E4F3FB',
  snow: '#FFFFFF',
  pine: '#2F8A50',
  pineDark: '#1E5A3A',
  basket: '#E0A458',
  basketLine: '#A9642F',
  mold: '#8FAE3C',
  moldDark: '#56701F',
  crust: '#B98A52',
  crumb: '#D9C58E',
  gingerbread: '#C67A3C',
  icing: '#FFF6DF',
  cocoa: '#6B3F24',
  berry: '#D8453B',
  berryDark: '#B23229',
  frost: '#8CC7EA',
  frostDark: '#5FA6D0',
  antler: '#8A5A33',
  coal: '#34473E',
  gold: '#FFC93C',
  goldDark: '#D79A12',
  lampBlue: '#5FA6D0',
} as const;

/**
 * What the chef can wear. `chef` is the everyday hat and `knit` the outfit of winter: everyone has both.
 * The others are gifts, with the same ids in the table `game_gifts`.
 */
export const outfitIds = ['chef', 'knit', 'earmuffs', 'reindeer', 'snowman', 'golden_hat'] as const;
export type OutfitId = (typeof outfitIds)[number];

/** What can stand in the chef's kitchen, also with the ids of `game_gifts`. */
export const decorationIds = ['lights', 'gingerbread_house', 'tree', 'penguin'] as const;
export type DecorationId = (typeof decorationIds)[number];

export const isOutfit = (id: string | null | undefined): id is OutfitId =>
  outfitIds.some((known) => known === id);
export const isDecoration = (id: string): id is DecorationId =>
  decorationIds.some((known) => known === id);
