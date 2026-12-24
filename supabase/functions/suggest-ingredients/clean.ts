// Pure rules with no imports, so the app's unit tests can cover them.

export type Suggestion = {
  name: string;
  category: string;
  storage_location: string;
  quantity: number | null;
  unit: string | null;
  /** False when a photo doesn't show clearly what something is. */
  certain: boolean;
};

export const MAX_SUGGESTIONS = 60;
const MAX_NAME = 120;
const MAX_UNIT = 24;
const MAX_QUANTITY = 1e7;

const AMOUNT =
  /\d|[½¼¾⅓⅔]|\b(an?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|dozen|half|quarter|couple|pair)\b/i;
const VAGUE = /\b(few|some|several|many|little|bit)\b/i;
const tidy = (text: string) => text.replace(/\s+/g, ' ').trim();

/** True when the words really are in the text and name an amount, so an amount is never made up. */
export function isStatedAmount(words: string | null, text: string): boolean {
  if (!words) return false;
  const quote = tidy(words).toLowerCase();
  return AMOUNT.test(quote) && !VAGUE.test(quote) && tidy(text).toLowerCase().includes(quote);
}

/** Drops blanks, repeats and amounts the kitchen can't hold. */
export function cleanSuggestions(items: readonly Suggestion[]): Suggestion[] {
  const seen = new Set<string>();
  const cleaned: Suggestion[] = [];
  for (const item of items) {
    const name = tidy(item.name).slice(0, MAX_NAME).trim();
    const unit =
      tidy(item.unit ?? '')
        .slice(0, MAX_UNIT)
        .trim() || null;
    const rounded = item.quantity === null ? 0 : Math.round(item.quantity * 1000) / 1000;
    const quantity = rounded > 0 && rounded < MAX_QUANTITY ? rounded : null;
    // The same food in another amount, such as a big and a small bag, is not a repeat.
    const key = [name.toLowerCase(), quantity, unit?.toLowerCase()].join('|');
    if (!name || seen.has(key)) continue;
    seen.add(key);
    cleaned.push({ ...item, name, quantity, unit: quantity === null ? null : unit });
  }
  return cleaned.slice(0, MAX_SUGGESTIONS);
}
