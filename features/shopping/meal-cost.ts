import { averagePrices, type AveragePrice } from '@/constants/price-averages';
import { findFood, gramsOf } from '@/features/nutrition/foods';
import { matchKey, matchKeys } from '@/features/recipes/match';
import { toBase } from '@/features/recipes/units';
import type { PriceNote } from '@/services/prices';

import { pricesFor, rankPrices, storeKey } from './prices';

/** Something to buy. Without an amount, nobody said how much. */
export type Need = { name: string; quantity: number | null; unit: string | null };

type Sized = { price: number; quantity: number | null; unit: string | null };

/**
 * What one thing would cost. `yours` is a price this person wrote down in that store, for whole
 * packages. `average` is an estimate from US averages for just the amount. `unknown` adds nothing to
 * the total and is always named.
 */
export type CostLine = { need: Need } & (
  | { kind: 'yours'; note: PriceNote; cost: number; packages: number; exact: boolean }
  | { kind: 'average'; average: AveragePrice; cost: number }
  | { kind: 'unknown'; average: AveragePrice | null }
);

export type StoreCost = {
  /** Null for no store in particular. */
  store: string | null;
  lines: CostLine[];
  total: number;
  /** How many lines come from each source. */
  yours: number;
  averages: number;
  unknown: Need[];
};

/** How many packages the need is: 0.5 for a pound out of two. Null when that can't be worked out. */
export function packagesFor(need: Need, pack: Sized): number | null {
  if (need.quantity === null || pack.quantity === null) return null;
  const wanted = toBase(need.quantity, need.unit);
  const size = toBase(pack.quantity, pack.unit);
  if (wanted.kind === size.kind) return wanted.amount / size.amount;
  // "2 bananas" against a pound goes by what the USDA says a banana weighs.
  const food = findFood(need.name, need.unit);
  if (!food) return null;
  const grams = [
    gramsOf(need.quantity, need.unit, food),
    gramsOf(pack.quantity, pack.unit, food),
  ] as const;
  return grams[0] === null || grams[1] === null ? null : grams[0] / grams[1];
}

export function averageFor(name: string): AveragePrice | null {
  const keys = matchKeys(name);
  return (
    averagePrices.find((one) => one.names.some((known) => keys[0] === matchKey(known))) ??
    averagePrices.find((one) => one.names.some((known) => keys.includes(matchKey(known)))) ??
    null
  );
}

function costLine(need: Need, note: PriceNote | undefined): CostLine {
  if (note) {
    const share = packagesFor(need, note);
    // A hair over one package is rounding, not a second package.
    const packages = share === null ? 1 : Math.max(1, Math.ceil(share - 0.03));
    return {
      need,
      kind: 'yours',
      note,
      packages,
      cost: note.price * packages,
      exact: share !== null,
    };
  }
  const average = averageFor(need.name);
  const share = average && packagesFor(need, average);
  if (!average || share === null) return { need, kind: 'unknown', average };
  return { need, kind: 'average', average, cost: average.price * share };
}

/** What everything would cost in one store: its own prices first, then US averages. */
export function costAt(
  store: string | null,
  needs: readonly Need[],
  notes: readonly PriceNote[],
): StoreCost {
  const lines = needs.map((need) =>
    costLine(
      need,
      store === null
        ? undefined
        : pricesFor(need.name, notes).find((note) => storeKey(note.store) === storeKey(store)),
    ),
  );
  return {
    store,
    lines,
    total: lines.reduce((sum, line) => sum + (line.kind === 'unknown' ? 0 : line.cost), 0),
    yours: lines.filter((line) => line.kind === 'yours').length,
    averages: lines.filter((line) => line.kind === 'average').length,
    unknown: lines.filter((line) => line.kind === 'unknown').map((line) => line.need),
  };
}

export type Comparison = {
  /** Stores this person has prices for, the best first. */
  stores: StoreCost[];
  /** The same things at US average prices, without a store. */
  anywhere: StoreCost;
  /** The lowest for the same amount of the same things, or null when that would be a guess. */
  cheapest: { store: string; things: string[]; among: number } | null;
};

/**
 * Compares stores for a set of things. Only things with a price in every store that is compared decide
 * which is cheapest, and only by the price of the same amount, so a store never wins by having fewer
 * prices written down or a smaller package.
 */
export function compareStores(needs: readonly Need[], notes: readonly PriceNote[]): Comparison {
  const names = new Map<string, string>();
  for (const need of needs) {
    for (const note of pricesFor(need.name, notes)) {
      if (!names.has(storeKey(note.store))) names.set(storeKey(note.store), note.store);
    }
  }
  const stores = [...names.values()]
    .map((store) => costAt(store, needs, notes))
    .sort((a, b) => b.yours - a.yours || a.total - b.total);

  const cheapest = findCheapest(needs, notes, stores);
  const isCheapest = ({ store }: StoreCost) => store === cheapest?.store;
  return {
    stores: [...stores.filter(isCheapest), ...stores.filter((one) => !isCheapest(one))],
    anywhere: costAt(null, needs, notes),
    cheapest,
  };
}

function findCheapest(
  needs: readonly Need[],
  notes: readonly PriceNote[],
  stores: readonly StoreCost[],
): Comparison['cheapest'] {
  // From all stores down to two, until they have something in common.
  for (let among = stores.length; among >= 2; among--) {
    const compared = stores.slice(0, among).map(({ store }) => store!);
    const shared = needs.flatMap((need) => {
      const prices = compared.map((store) =>
        pricesFor(need.name, notes).find((note) => storeKey(note.store) === storeKey(store)),
      );
      const known = prices.filter((note) => note !== undefined);
      const sized = known.every((note) => note.quantity !== null);
      if (known.length < among || !sized || !rankPrices(known).comparable) return [];
      const share = packagesFor(need, known[0]!);
      const first = toBase(known[0]!.quantity!, known[0]!.unit).amount;
      return [
        {
          name: need.name,
          // The same amount everywhere: what is needed, or else the first store's package.
          costs: known.map(
            (note) =>
              (note.price * first * (share ?? 1)) / toBase(note.quantity!, note.unit).amount,
          ),
        },
      ];
    });
    if (shared.length === 0) continue;
    const totals = compared.map((_, index) =>
      shared.reduce((sum, { costs }) => sum + costs[index]!, 0),
    );
    const lowest = Math.min(...totals);
    // A tie has no winner.
    if (totals.filter((total) => total < lowest + 0.005).length > 1) return null;
    return {
      store: compared[totals.indexOf(lowest)]!,
      things: shared.map(({ name }) => name),
      among,
    };
  }
  return null;
}

export const money = (amount: number) => `$${amount.toFixed(2)}`;

/** "$5.78 per lb for cheddar", "$2.30 per 12 for large eggs". */
export function averageLabel({ what, price, quantity, unit }: AveragePrice): string {
  const size = [quantity === 1 ? null : quantity, unit].filter(Boolean).join(' ');
  return `${money(price)} per ${size} for ${what}`;
}
