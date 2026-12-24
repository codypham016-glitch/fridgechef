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

/** A SQL LIKE pattern matching text anywhere in a name, treating %, _ and \ as ordinary characters. */
export function toSearchPattern(search: string): string {
  const text = search.trim().toLowerCase().replace(/\s+/g, ' ');
  return `%${text.replace(/[\\%_]/g, '\\$&')}%`;
}
