/** Colors of the games and the chef's outfits. */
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

/** Produce Kart: the karts, the counter they race on and the wall behind it. */
export const kartColors = {
  wall: '#FFE09A',
  tile: '#F8D27C',
  counter: '#C98147',
  counterLight: '#D9945A',
  counterEdge: '#8F5228',
  lane: '#EBB987',
  cloth: '#FFF6DF',
  clothDark: '#D8453B',
  paper: '#FFF6DF',
  banana: '#FFD23F',
  bananaLine: '#D79A12',
  stem: '#8A5A33',
  eggplant: '#6D4A8C',
  eggplantShine: '#A585C2',
  leaf: '#2F8A50',
  loaf: '#E9B873',
  crust: '#C67A3C',
  loafCut: '#F6DCAF',
  rind: '#2F8A50',
  rindPale: '#D9F0C9',
  melon: '#F0605A',
  orange: '#F5962F',
  orangePale: '#FFC46B',
  dough: '#D9945A',
  icing: '#FF9FB0',
  sprinkle: '#FFF6DF',
  cookie: '#D79A5A',
  chocolate: '#6B3F24',
  onion: '#FFF1C9',
  chili: '#D8342B',
  soda: '#5FA6D0',
  lettuce: '#7CC05A',
  pretzel: '#B0682F',
  tomato: '#E8483A',
  pickle: '#8FAE3C',
  flame: '#F5962F',
  flameCore: '#FFE36B',
  flour: '#FFFDF6',
  flourEdge: '#E6D9BD',
  puddle: '#FFE794',
  butter: '#FFD45E',
  snow: '#FFFFFF',
  ice: '#C9ECFA',
  iceEdge: '#7FBFE0',
  berry: '#4B63B8',
  berryShine: '#8FA2E8',
  bag: '#D9B27C',
  bagFold: '#B98A52',
  board: '#E9B873',
  egg: '#FFF1DC',
  yolk: '#FFC02E',
  steel: '#C9D3D6',
  steelDark: '#8FA0A6',
  coil: '#4A4F55',
  hot: '#F0502E',
  hotCore: '#FFC46B',
  pepper: '#FFC02E',
  muffin: '#C98147',
  muffinTop: '#8A5A33',
  sky: '#9CCDE9',
  grass: '#8CC57A',
  sun: '#FFD23F',
} as const;

/** Where a track runs: the wall, the counter and what stands along it. */
export const trackColors = {
  breakfast: {
    wall: '#FFE09A',
    tile: '#F8D27C',
    counter: '#D9945A',
    edge: '#8F5228',
    lane: '#EBB987',
    shelf: '#C98147',
  },
  freezer: {
    wall: '#BFE3F5',
    tile: '#A5D3EC',
    counter: '#E8F5FB',
    edge: '#5FA6D0',
    lane: '#A9D5EA',
    shelf: '#8CC7EA',
  },
  stove: {
    wall: '#F2A07B',
    tile: '#E58C66',
    counter: '#7C8A90',
    edge: '#34473E',
    lane: '#A9B5B9',
    shelf: '#8A5A33',
  },
} as const;
