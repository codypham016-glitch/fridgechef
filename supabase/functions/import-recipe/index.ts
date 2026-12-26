import { z } from 'npm:zod@4.6.7';

import { createAdminClient, requireUser } from '../_shared/auth.ts';
import { HttpError, json, servePost } from '../_shared/http.ts';
import {
  emptyRecipe,
  isPrivateAddress,
  plain,
  readRecipePage,
  toPageUrl,
} from '../_shared/recipe-page.ts';

const TIMEOUT_MS = 10_000;
const MAX_BYTES = 3_000_000;
const MAX_REDIRECTS = 5;

const inputSchema = z.strictObject({ url: z.string().trim().min(8).max(2000) });
const captionSchema = z.object({ title: z.string() });

const unreadable = () =>
  new HttpError(422, 'unreadable', "We couldn't read a recipe from that page.");

/** Refuses names that lead into a private network, whatever they are called. */
async function requirePublic(url: URL) {
  const found = await Promise.all(
    (['A', 'AAAA'] as const).map((type) => Deno.resolveDns(url.hostname, type).catch(() => [])),
  );
  const addresses = found.flat();
  if (addresses.length === 0 || addresses.some(isPrivateAddress)) throw unreadable();
}

/** Follows redirects by hand, because each stop has to be checked. */
async function open(start: URL, signal: AbortSignal): Promise<{ response: Response; url: URL }> {
  let url = start;
  for (let count = 0; count <= MAX_REDIRECTS; count++) {
    await requirePublic(url);
    const response = await fetch(url, {
      signal,
      redirect: 'manual',
      headers: { Accept: 'text/html,application/json', 'User-Agent': 'RecipeImport/1.0' },
    });
    const next = response.headers.get('Location');
    if (response.status < 300 || response.status >= 400 || !next) return { response, url };
    await response.body?.cancel();
    const target = toPageUrl(new URL(next, url).href);
    if (!target) throw unreadable();
    url = target;
  }
  throw unreadable();
}

async function readText(response: Response): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) return '';
  const decoder = new TextDecoder();
  let text = '';
  let size = 0;
  while (size < MAX_BYTES) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.length;
    text += decoder.decode(value, { stream: true });
  }
  await reader.cancel();
  return text;
}

const isTikTokVideo = (url: URL) =>
  /(^|\.)tiktok\.com$/i.test(url.hostname) && /\/(video|photo)\/\d+/.test(url.pathname);

/** TikTok gives out captions of public videos for sharing, through its own address for that. */
async function readTikTok(url: URL, signal: AbortSignal) {
  const { response } = await open(
    new URL(`https://www.tiktok.com/oembed?url=${encodeURIComponent(url.href)}`),
    signal,
  );
  if (!response.ok) throw unreadable();
  const caption = captionSchema.safeParse(JSON.parse(await readText(response)));
  if (!caption.success || !caption.data.title.trim()) throw unreadable();
  const text = caption.data.title.slice(0, 10_000);
  return {
    recipe: { ...emptyRecipe, title: plain(text.split(/[\n#.!]/)[0], 100), text },
    url: url.href,
  };
}

// Reads the recipe on a page that someone found. Nothing about the person goes to that website, and
// nothing is stored here: the app shows what was read, and the person saves it.
servePost('import-recipe', async (request) => {
  await requireUser(request, createAdminClient());
  const input = inputSchema.safeParse(await request.json().catch(() => null));
  const url = input.success ? toPageUrl(input.data.url) : null;
  if (!url) throw new HttpError(400, 'invalid_link', 'That is not a link to a web page.');

  const signal = AbortSignal.timeout(TIMEOUT_MS);
  try {
    if (isTikTokVideo(url)) return json(await readTikTok(url, signal));
    const { response, url: page } = await open(url, signal);
    // Where a short link such as vm.tiktok.com leads.
    if (isTikTokVideo(page)) {
      await response.body?.cancel();
      return json(await readTikTok(page, signal));
    }
    if (!response.ok) throw unreadable();
    const recipe = readRecipePage(await readText(response));
    if (!recipe) throw unreadable();
    return json({ recipe, url: page.href });
  } catch (error) {
    if (error instanceof HttpError) throw error;
    // The other website is down, slow, or answered with something else.
    console.warn('import-recipe could not read a page', (error as Error).name);
    throw unreadable();
  }
});
