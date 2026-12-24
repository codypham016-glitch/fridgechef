// Pure rules with no npm imports, so the app's unit tests can cover them.

export type Slot = { date: string; meal: string };
/** Where a dish comes from: a recipe they already have, or one of the new ones by position. */
export type Dish = { recipe_id: string } | { new: number };

/**
 * Turns the model's plan into meals. Ignores slots nobody asked for, a second dish for the same slot
 * and dishes that don't exist or were thrown out. Those slots stay empty instead of being guessed.
 */
export function fillSlots(
  meals: readonly { slot: number; dish: string }[],
  slots: readonly Slot[],
  dishes: ReadonlyMap<string, Dish>,
): (Slot & Dish)[] {
  const filled = new Map<number, Slot & Dish>();
  for (const { slot, dish } of meals) {
    const place = slots[slot - 1];
    const found = dishes.get(dish);
    if (place && found && !filled.has(slot)) filled.set(slot, { ...place, ...found });
  }
  return [...filled.values()];
}
