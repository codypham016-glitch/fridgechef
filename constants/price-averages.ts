/**
 * What food cost on average in US cities, from the Bureau of Labor Statistics. The only prices the app
 * has that nobody wrote down: an estimate, never what a store asks. To update, copy the newest month
 * from the source and change AVERAGES_MONTH with it. Leave out a food whose series has stopped.
 */
export const AVERAGES_MONTH = 'November 2026';
export const AVERAGES_SOURCE = {
  name: 'US Bureau of Labor Statistics',
  url: 'https://www.bls.gov/charts/consumer-price-index/consumer-price-index-average-price-data.htm',
} as const;

export type AveragePrice = {
  /** What was priced, as the source says it. */
  what: string;
  /** What recipes and lists call it. */
  names: readonly string[];
  price: number;
  quantity: number;
  unit: string | null;
};

export const averagePrices: readonly AveragePrice[] = [
  { what: 'white bread', names: ['Bread', 'White bread'], price: 1.88, quantity: 1, unit: 'lb' },
  { what: 'butter', names: ['Butter'], price: 3.73, quantity: 1, unit: 'lb' },
  { what: 'cheddar', names: ['Cheddar'], price: 5.78, quantity: 1, unit: 'lb' },
  { what: 'American cheese', names: ['American cheese'], price: 4.78, quantity: 1, unit: 'lb' },
  { what: 'ice cream', names: ['Ice cream'], price: 5.74, quantity: 0.5, unit: 'gal' },
  { what: 'whole milk', names: ['Milk', 'Whole milk'], price: 4.19, quantity: 1, unit: 'gal' },
  { what: 'large eggs', names: ['Eggs'], price: 2.3, quantity: 12, unit: null },
  { what: 'bananas', names: ['Bananas'], price: 0.65, quantity: 1, unit: 'lb' },
  { what: 'lemons', names: ['Lemons'], price: 2.14, quantity: 1, unit: 'lb' },
  { what: 'strawberries', names: ['Strawberries'], price: 3.53, quantity: 12, unit: 'oz' },
  { what: 'potatoes', names: ['Potatoes'], price: 0.96, quantity: 1, unit: 'lb' },
  { what: 'tomatoes', names: ['Tomatoes'], price: 2.53, quantity: 1, unit: 'lb' },
  { what: 'white flour', names: ['Flour'], price: 0.53, quantity: 1, unit: 'lb' },
  {
    what: 'spaghetti and macaroni',
    names: ['Pasta', 'Spaghetti', 'Macaroni'],
    price: 1.4,
    quantity: 1,
    unit: 'lb',
  },
  { what: 'white rice', names: ['Rice', 'White rice'], price: 1.12, quantity: 1, unit: 'lb' },
  { what: 'sugar', names: ['Sugar'], price: 0.93, quantity: 1, unit: 'lb' },
  { what: 'dried beans', names: ['Dried beans'], price: 1.62, quantity: 1, unit: 'lb' },
  { what: 'ground coffee', names: ['Ground coffee'], price: 9.33, quantity: 1, unit: 'lb' },
  { what: 'bacon', names: ['Bacon'], price: 6.36, quantity: 1, unit: 'lb' },
  { what: 'pork chops', names: ['Pork chops'], price: 4.63, quantity: 1, unit: 'lb' },
  { what: 'ham', names: ['Ham'], price: 5.12, quantity: 1, unit: 'lb' },
  { what: 'ground beef', names: ['Ground beef'], price: 6.76, quantity: 1, unit: 'lb' },
  { what: 'chuck roast', names: ['Chuck roast'], price: 9.51, quantity: 1, unit: 'lb' },
  { what: 'sirloin steak', names: ['Sirloin steak'], price: 13.93, quantity: 1, unit: 'lb' },
  { what: 'stew beef', names: ['Stew beef'], price: 8.79, quantity: 1, unit: 'lb' },
  {
    what: 'boneless chicken breast',
    names: ['Chicken', 'Chicken breast'],
    price: 4.02,
    quantity: 1,
    unit: 'lb',
  },
  { what: 'chicken legs', names: ['Chicken legs'], price: 1.7, quantity: 1, unit: 'lb' },
  { what: 'whole chicken', names: ['Whole chicken'], price: 2.01, quantity: 1, unit: 'lb' },
];
