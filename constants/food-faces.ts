import type { FoodDrawing } from './food-drawings';

/**
 * Where a face fits on a drawing, on its 48 by 48 grid: between the eyes. `clear` is the food's own
 * color, painted first where seeds, holes or veins would run through the face. A food that isn't
 * listed has no room for one and is drawn plain.
 */
export const foodFaces: Partial<Record<FoodDrawing, { x: number; y: number; clear?: string }>> = {
  apple: { x: 24, y: 27 },
  avocado: { x: 24, y: 29, clear: '#A5CF4C' },
  'bell pepper': { x: 24, y: 28 },
  cabbage: { x: 24, y: 32 },
  carrot: { x: 21, y: 26.5, clear: '#F7862B' },
  cheddar: { x: 24, y: 30, clear: '#FFE08A' },
  'cherry tomato': { x: 24, y: 27 },
  chicken: { x: 18.5, y: 18 },
  cream: { x: 24, y: 35 },
  egg: { x: 33, y: 31 },
  garlic: { x: 24, y: 30 },
  grapefruit: { x: 24, y: 27, clear: '#F7862B' },
  'greek yogurt': { x: 24, y: 37 },
  honey: { x: 17, y: 34 },
  kiwi: { x: 34, y: 24 },
  lemon: { x: 18, y: 23 },
  lettuce: { x: 24, y: 24, clear: '#4FAE4B' },
  mango: { x: 24, y: 24 },
  milk: { x: 22.5, y: 33 },
  mushroom: { x: 26, y: 17 },
  onion: { x: 24, y: 29 },
  orange: { x: 25, y: 28 },
  pear: { x: 25, y: 31 },
  plum: { x: 24, y: 27 },
  potato: { x: 24, y: 26, clear: '#EBC48C' },
  pumpkin: { x: 24, y: 28 },
  'red onion': { x: 24, y: 28 },
  rice: { x: 24, y: 30 },
  spinach: { x: 24, y: 23, clear: '#4FAE4B' },
  strawberry: { x: 24, y: 26, clear: '#F0452F' },
  tofu: { x: 21, y: 31 },
  tomato: { x: 24, y: 28 },
};
