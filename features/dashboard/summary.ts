import { ATTENTION_DAYS } from '@/features/inventory/freshness';
import type { KitchenOverview } from '@/services/dashboard';
import { pluralize } from '@/utils/text';

/** The one sentence under the greeting: what today's kitchen needs. */
export function summarizeKitchen(
  overview: Pick<KitchenOverview, 'tracked_ingredients' | 'needs_attention'>,
): string {
  if (overview.tracked_ingredients === 0) {
    return "Add what's in your kitchen and you'll see what to use first.";
  }
  if (overview.needs_attention === 0) {
    return `Nothing on your shelves is dated within the next ${ATTENTION_DAYS} days.`;
  }
  const verb = overview.needs_attention === 1 ? 'needs' : 'need';
  return `${pluralize(overview.needs_attention, 'ingredient')} ${verb} your attention.`;
}
