// Pure rules with no npm imports, so the app's unit tests can cover them.
import { findConflicts, findDisliked } from './food-rules.ts';

export type Swap = {
  instead_of: string;
  use: string;
  amount: string;
  difference: string;
  fit: 'good' | 'changes_dish' | 'not_recommended';
};

const MAX_SWAPS = 3;
const BEST_FIRST: readonly Swap['fit'][] = ['good', 'changes_dish', 'not_recommended'];
const MAX_ANSWER = 1200;

/**
 * Drops swaps that break a limit and names limited foods that the text mentions. Mentioning one can
 * be right, as in "this has no milk in it", so the text stays and the app adds a warning.
 */
export function cleanHelp(
  raw: { answer: string; swaps: readonly Swap[] },
  limits: { restricted: readonly string[]; dislikes: readonly string[] },
) {
  const answer = raw.answer.trim().slice(0, MAX_ANSWER);
  if (!answer) return null;
  const swaps = raw.swaps
    .map((swap) => ({
      instead_of: swap.instead_of.trim().slice(0, 100),
      use: swap.use.trim().slice(0, 100),
      amount: swap.amount.trim().slice(0, 100),
      difference: swap.difference.trim().slice(0, 300),
      fit: swap.fit,
    }))
    .filter((swap) => {
      if (!swap.use) return false;
      const checked = {
        title: '',
        ingredients: [{ name: swap.use, swap: null }],
        steps: [swap.amount],
      };
      return (
        findConflicts(checked, limits.restricted).length === 0 &&
        findDisliked(checked, limits.dislikes).length === 0
      );
    })
    .sort((a, b) => BEST_FIRST.indexOf(a.fit) - BEST_FIRST.indexOf(b.fit));
  return {
    answer,
    swaps: swaps.slice(0, MAX_SWAPS),
    /** True when every swap was thrown out, so the text may still talk about them. */
    dropped: raw.swaps.length > 0 && swaps.length === 0,
    mentions: findConflicts({ title: '', ingredients: [], steps: [answer] }, limits.restricted),
  };
}
