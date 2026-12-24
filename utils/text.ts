/** "1 ingredient", "3 ingredients". */
export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

/** Trims, drops blanks and removes case-insensitive duplicates, keeping the first spelling. */
export function uniqueTags(values: readonly string[]): string[] {
  const seen = new Map<string, string>();
  for (const value of values) {
    const tag = value.trim().replace(/\s+/g, ' ');
    if (tag && !seen.has(tag.toLowerCase())) seen.set(tag.toLowerCase(), tag);
  }
  return [...seen.values()];
}
