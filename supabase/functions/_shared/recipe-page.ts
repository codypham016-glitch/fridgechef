// Reads a recipe out of a web page. Most recipe sites describe theirs for search engines in a block of
// JSON (schema.org/Recipe), so nothing has to be guessed and no AI is needed. Pure rules with no
// imports, so the app's tests can run them.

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
