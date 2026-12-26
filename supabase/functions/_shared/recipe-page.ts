// Reads a recipe out of a web page. Most recipe sites describe theirs for search engines in a block of
// JSON (schema.org/Recipe). On the others, the lists under "Ingredients" and "Instructions" are read. No
// AI is needed. Pure rules with no imports, so the app's tests can run them.

export type PageRecipe = {
  title: string;
  description: string;
  ingredients: string[];
  steps: string[];
  servings: number | null;
  prep_minutes: number | null;
  cook_minutes: number | null;
  /** What the page says about itself when it has no recipe block, such as a video's caption. */
  text: string | null;
};

const MAX_ITEMS = 60;
const MAX_LINE = 1000;
const MAX_TEXT = 10_000;

const ENTITIES: Readonly<Record<string, string>> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ndash: '-',
  mdash: ', ',
  rsquo: "'",
  lsquo: "'",
  ldquo: '"',
  rdquo: '"',
  hellip: '...',
  deg: '°',
  frac12: '½',
  frac14: '¼',
  frac34: '¾',
  eacute: 'é',
  egrave: 'è',
  ntilde: 'ñ',
};

function decode(text: string): string {
  return text.replace(/&(#x[\da-f]{1,6}|#\d{1,7}|[a-z]+\d*);/gi, (whole, code: string) => {
    if (!code.startsWith('#')) return ENTITIES[code.toLowerCase()] ?? whole;
    const point = /^#x/i.test(code) ? parseInt(code.slice(2), 16) : Number(code.slice(1));
    return point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : '';
  });
}

/** Plain words on one line. Twice, because some sites escape what is escaped already. */
export function plain(value: unknown, max = MAX_LINE): string {
  if (typeof value !== 'string' && typeof value !== 'number') return '';
  return decode(decode(String(value).slice(0, max * 4)))
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

/** The same, with its line breaks. */
function plainLines(value: string): string {
  return value
    .slice(0, MAX_TEXT * 2)
    .split(/\r?\n|<br\s*\/?>|<\/p>|<\/li>/i)
    .map((line) => plain(line))
    .filter(Boolean)
    .join('\n')
    .slice(0, MAX_TEXT);
}

type Node = Record<string, unknown>;
const isNode = (value: unknown): value is Node =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const asList = (value: unknown): unknown[] =>
  Array.isArray(value) ? value : value === undefined || value === null ? [] : [value];

const isRecipe = (node: Node) =>
  asList(node['@type']).some((type) => typeof type === 'string' && /(^|\/)Recipe$/i.test(type));

/** Looks through lists, "@graph" and nested pages, but not forever. */
function findNode(value: unknown, depth = 0): Node | null {
  if (depth > 6) return null;
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findNode(item, depth + 1);
      if (found) return found;
    }
    return null;
  }
  if (!isNode(value)) return null;
  if (isRecipe(value)) return value;
  for (const key of ['@graph', 'mainEntity', 'mainEntityOfPage', 'itemListElement', 'item']) {
    const found = findNode(value[key], depth + 1);
    if (found) return found;
  }
  return null;
}

/** "PT1H30M" is 90. */
export function minutesOf(value: unknown): number | null {
  if (typeof value !== 'string') return null;
  const match = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:[\d.]+S)?)?$/i.exec(value.trim());
  if (!match) return null;
  const [days, hours, minutes] = [match[1], match[2], match[3]].map((part) => Number(part ?? 0));
  const total = days! * 1440 + hours! * 60 + minutes!;
  return total > 0 && total <= 2880 ? total : null;
}

function servingsOf(value: unknown): number | null {
  for (const item of asList(value)) {
    const number = /\d+/.exec(plain(item))?.[0];
    if (number && Number(number) >= 1 && Number(number) <= 50) return Number(number);
  }
  return null;
}

function stepsOf(value: unknown, depth = 0): string[] {
  if (depth > 4) return [];
  if (typeof value === 'string') {
    return plainLines(value)
      .split('\n')
      .map((line) => line.replace(/^(step\s*)?\d+[.):]\s*/i, ''))
      .filter(Boolean);
  }
  if (Array.isArray(value)) return value.flatMap((item) => stepsOf(item, depth + 1));
  if (!isNode(value)) return [];
  if (value.itemListElement) return stepsOf(value.itemListElement, depth + 1);
  return stepsOf(value.text ?? value.name ?? '', depth + 1);
}

function attribute(tag: string, name: string): string | null {
  const match = new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i').exec(tag);
  return match ? (match[2] ?? match[3] ?? '') : null;
}

function meta(html: string, names: readonly string[]): string | null {
  for (const [tag] of html.matchAll(/<meta\b[^>]{0,20000}>/gi)) {
    const name = attribute(tag, 'property') ?? attribute(tag, 'name');
    const content = attribute(tag, 'content');
    if (name && content && names.includes(name.toLowerCase())) return content;
  }
  return null;
}

/** A line that a reader of the page sees. Level 1 to 6 is a heading, 7 is ordinary text. */
type Line = { text: string; level: number; list: 'ol' | 'ul' | null };

const HIDDEN = new Set(
  'script style noscript template svg nav footer button select textarea iframe figcaption'.split(
    ' ',
  ),
);
const INLINE = new Set(
  'a abbr b bdi cite code em font i img input ins kbd label mark q s small span strong sub sup time u wbr'.split(
    ' ',
  ),
);

/** The page as lines of text. One item of a list is one line, also when it holds paragraphs. */
function linesOf(html: string): Line[] {
  const lines: Line[] = [];
  const lists: ('ol' | 'ul')[] = [];
  let hidden: { tag: string; depth: number } | null = null;
  let inItem = false;
  let level = 7;
  let words = '';
  const flush = () => {
    const text = plain(words);
    if (text) lines.push({ text, level, list: inItem ? (lists.at(-1) ?? 'ul') : null });
    words = '';
  };
  const visible = html
    .split('<!--')
    .map((part, index) => {
      if (index === 0) return part;
      const end = part.indexOf('-->');
      return end < 0 ? '' : part.slice(end + 3);
    })
    .join('');

  let from = 0;
  for (const match of visible.matchAll(/<(\/?)([a-z][a-z\d]*)\b[^<>]{0,5000}>/gi)) {
    if (!hidden) words += visible.slice(from, match.index);
    from = match.index + match[0].length;
    const closes = match[1] === '/';
    const tag = match[2]!.toLowerCase();
    if (hidden) {
      if (tag === hidden.tag) hidden.depth += closes ? -1 : 1;
      if (hidden.depth === 0) hidden = null;
      continue;
    }
    if (HIDDEN.has(tag)) {
      if (!closes && !match[0].endsWith('/>')) hidden = { tag, depth: 1 };
      continue;
    }
    if (INLINE.has(tag)) continue;
    const isList = tag === 'ol' || tag === 'ul';
    if (tag === 'td' || tag === 'th' || (inItem && !isList && tag !== 'li')) {
      words += ' ';
      continue;
    }
    flush();
    if (isList) {
      if (closes) lists.pop();
      else lists.push(tag);
      inItem = false;
    } else if (tag === 'li') inItem = !closes;
    else if (/^h[1-6]$/.test(tag)) level = closes ? 7 : Number(tag[1]);
  }
  if (!hidden) words += visible.slice(from);
  flush();
  return lines;
}

const INGREDIENTS_HEADING =
  /^(the |recipe )?ingredients?( list)?( \([^)]*\))?:?$|^what you('|’)?(ll)? need:?$|^you('|’)ll need:?$/i;
const STEPS_HEADING =
  /^(the |recipe |cooking |step[ -]by[ -]step )?(instructions?|directions?|method|preparation|steps)( \([^)]*\))?:?$|^how to (make|prepare|cook)\b.{0,60}$/i;
const AFTER_RECIPE =
  /^(recipe |chef('|’)s |cook('|’)s )?(notes?|tips?|nutrition|equipment|storage|categor(y|ies)|tags?|filed under|share|print|related|comments?|reviews?|leave a|you (may|might)|more recipes|subscribe|sign up|posted|previous|next)\b.{0,60}$/i;
const PART_OF_RECIPE = /^(for|to make) (the )?\S/i;
const HAS_AMOUNT = /\d|[½⅓⅔¼¾⅛]/;

/** The lines under a heading, up to where that part of the page ends. */
function sectionAfter(lines: readonly Line[], start: number, isSteps: boolean): string[] {
  const { level } = lines[start]!;
  const section: Line[] = [];
  for (const line of lines.slice(start + 1, start + 400)) {
    const isOther = (isSteps ? INGREDIENTS_HEADING : STEPS_HEADING).test(line.text);
    if (!line.list) {
      if (isOther || AFTER_RECIPE.test(line.text)) break;
      if (line.level < 7 && line.level <= level && !PART_OF_RECIPE.test(line.text)) break;
    }
    section.push(line);
  }
  // Without a list, every line counts but the names of parts, such as "For the sauce".
  if (!section.some((line) => line.list)) {
    return section
      .filter((line) => line.level === 7 && !/:$/.test(line.text))
      .map((line) => line.text);
  }
  const items: string[] = [];
  let ended = false;
  for (const line of section) {
    if (!line.list) {
      // Words after the list may lead to another part of the recipe, or to the site's own lists.
      const isPart = line.level < 7 || PART_OF_RECIPE.test(line.text) || /:$/.test(line.text);
      if (items.length > 0) ended = !isPart;
    } else if (!ended || (isSteps && line.list === 'ol')) {
      ended = false;
      items.push(line.text);
    }
  }
  return items;
}

/**
 * "sugar (crust: 1/3 cup, filling: 2 cups)" is two amounts of sugar. On one line they would be lost,
 * because what is in brackets is not part of an ingredient's name.
 */
function splitAmounts(line: string): string[] {
  const [, name = '', inside = ''] = /^([^()\d]+?)\s*\(([^()]+)\)$/.exec(line) ?? [];
  const parts = inside
    .split(',')
    .map((part) => /^\s*([^\d:]+?):?\s+(\d[\d/. ]*\s*[a-z]+)\s*$/i.exec(part));
  if (parts.length < 2 || parts.some((part) => !part)) return [line];
  return parts.map((part) => `${part![2]} ${name} (${part![1]})`);
}

/** The recipe as it is written on the page, or null when there are no ingredients with amounts. */
function readWritten(html: string): Pick<PageRecipe, 'ingredients' | 'steps' | 'servings'> | null {
  const lines = linesOf(html);
  const headings = (pattern: RegExp) =>
    lines.flatMap((line, index) => (!line.list && pattern.test(line.text) ? [index] : []));
  // An article may talk about the ingredients before its recipe lists them.
  let best = { start: -1, amounts: 0, items: [] as string[] };
  for (const start of headings(INGREDIENTS_HEADING).slice(0, 20)) {
    const items = sectionAfter(lines, start, false);
    const amounts = items.filter((item) => HAS_AMOUNT.test(item)).length;
    if (amounts > best.amounts) best = { start, amounts, items };
  }
  if (best.start < 0) return null;
  const steps = headings(STEPS_HEADING)
    .filter((start) => start > best.start)
    .slice(0, 20)
    .map((start) => sectionAfter(lines, start, true))
    .find((items) => items.length > 0);
  // "Makes 16 pancakes" doesn't say how many people they are for.
  const servings = lines.find((line) =>
    /^(serves|servings)\W{0,3}\d|^\D{0,30}\d+ servings\b/i.test(line.text),
  );
  return {
    ingredients: best.items.flatMap(splitAmounts).slice(0, MAX_ITEMS),
    steps: stepsOf(steps ?? []).slice(0, MAX_ITEMS),
    servings: servingsOf(servings?.text),
  };
}

/** Null when the page says nothing that a recipe could be made of. */
export function readRecipePage(html: string): PageRecipe | null {
  const pageTitle = plain(
    meta(html, ['og:title', 'twitter:title']) ?? /<title[^>]*>([^<]*)/i.exec(html)?.[1] ?? '',
    200,
  );
  for (const [, body = ''] of html.matchAll(
    /<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi,
  )) {
    let data: unknown;
    try {
      // Some sites leave raw line breaks inside their texts, which JSON does not allow.
      data = JSON.parse(body.trim().replace(/[\u0000-\u001f]+/g, ' '));
    } catch {
      continue;
    }
    const node = findNode(data);
    if (!node) continue;
    const ingredients = asList(node.recipeIngredient ?? node.ingredients)
      .map((item) => plain(item))
      .filter(Boolean)
      .slice(0, MAX_ITEMS);
    const steps = stepsOf(node.recipeInstructions).slice(0, MAX_ITEMS);
    if (ingredients.length === 0 && steps.length === 0) continue;
    const prep = minutesOf(node.prepTime);
    const total = minutesOf(node.totalTime);
    return {
      title: plain(node.name, 200) || pageTitle,
      description: plain(node.description, 500),
      ingredients,
      steps,
      servings: servingsOf(node.recipeYield ?? node.yield),
      prep_minutes: prep,
      cook_minutes:
        minutesOf(node.cookTime) ?? (total !== null ? Math.max(total - (prep ?? 0), 0) : null),
      text: null,
    };
  }
  const written = readWritten(html);
  if (written) {
    // "Cheesecake | Name of the site"
    return { ...emptyRecipe, ...written, title: pageTitle.split(/\s+[|»]\s+/)[0]! };
  }
  const text = plainLines(
    meta(html, ['og:description', 'twitter:description', 'description']) ?? '',
  );
  return text ? { ...emptyRecipe, title: pageTitle, text } : null;
}

export const emptyRecipe: PageRecipe = {
  title: '',
  description: '',
  ingredients: [],
  steps: [],
  servings: null,
  prep_minutes: null,
  cook_minutes: null,
  text: null,
};

/** Addresses inside a network. The server must never fetch one for somebody. */
export function isPrivateAddress(address: string): boolean {
  const ip = address.toLowerCase().replace(/^\[|\]$/g, '');
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(ip)?.[1];
  const parts = (mapped ?? ip).split('.');
  if (parts.length === 4 && parts.every((part) => /^\d{1,3}$/.test(part))) {
    const [a, b] = parts.map(Number) as [number, number];
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      a >= 224 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && (b === 168 || b === 0)) ||
      (a === 198 && (b === 18 || b === 19))
    );
  }
  // Public IPv6 addresses start with 2 or 3. NAT64 and 6to4 can lead back inside.
  return !/^[23][\da-f]{0,3}:/.test(ip) || ip.startsWith('2002:') || ip.startsWith('2001:0:');
}

/** The address to fetch, or null when it isn't an ordinary web page. */
export function toPageUrl(value: string): URL | null {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol === 'http:') url.protocol = 'https:';
  const host = url.hostname;
  const isName = /^([a-z\d-]+\.)+[a-z][a-z\d-]*$/i.test(host);
  if (url.protocol !== 'https:' || url.port !== '' || !isName) return null;
  if (/\.(local|internal|localhost|test|example|invalid|home|lan)$/i.test(host)) return null;
  url.username = '';
  url.password = '';
  url.hash = '';
  return url;
}
