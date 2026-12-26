import { z } from 'npm:zod@4.6.7';

import { createAdminClient, requireUser } from '../_shared/auth.ts';
import { HttpError, json, servePost } from '../_shared/http.ts';
import { readSales, readStores, toSearchTerm, type KrogerStore } from '../_shared/kroger.ts';

const API = 'https://api.kroger.com/v1';
const TIMEOUT_MS = 12_000;
/** Steps outward: in the country the nearest store can be far. Kroger allows up to 100. */
const RADIUS_MILES = [15, 40, 100];
const PAGE = 50;

const inputSchema = z.strictObject({
  zip: z.string().regex(/^\d{5}$/),
  foods: z.array(z.string().trim().min(1).max(120)).min(1).max(12),
});

const unavailable = () =>
  new HttpError(502, 'kroger_unavailable', "Kroger's prices aren't available right now.");

/** One token serves everyone for half an hour. It opens the product list, no one's account. */
let token: { value: string; until: number } | null = null;

async function getToken(id: string, secret: string, signal: AbortSignal): Promise<string> {
  if (token && token.until > Date.now()) return token.value;
  const response = await fetch(`${API}/connect/oauth2/token`, {
    method: 'POST',
    signal,
    headers: {
      Authorization: `Basic ${btoa(`${id}:${secret}`)}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials&scope=product.compact',
  });
  if (!response.ok) {
    console.error('Kroger refused the sign-in', response.status);
    throw unavailable();
  }
  const answer = await response.json();
  token = {
    value: String(answer.access_token),
    until: Date.now() + (Number(answer.expires_in) - 60) * 1000,
  };
  return token.value;
}

// Asks Kroger what is on sale at its store nearest to a ZIP code, for the foods someone wants to buy.
// Kroger learns the ZIP code and the foods, not who asks. Nothing is stored or logged, as its rules say.
servePost('kroger-deals', async (request) => {
  await requireUser(request, createAdminClient());
  const input = inputSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) throw new HttpError(400, 'invalid_input', 'Enter a ZIP code and foods.');

  const id = Deno.env.get('KROGER_CLIENT_ID');
  const secret = Deno.env.get('KROGER_CLIENT_SECRET');
  // Before the keys are there, the app leaves this part out.
  if (!id || !secret) return json({ status: 'off' });

  const signal = AbortSignal.timeout(TIMEOUT_MS);
  try {
    const bearer = await getToken(id, secret, signal);
    const ask = async (path: string, query: Record<string, string>): Promise<unknown> => {
      const response = await fetch(`${API}${path}?${new URLSearchParams(query)}`, {
        signal,
        headers: { Accept: 'application/json', Authorization: `Bearer ${bearer}` },
      });
      if (!response.ok) {
        console.error('Kroger refused', path, response.status);
        throw unavailable();
      }
      return await response.json();
    };

    let store: KrogerStore | undefined;
    for (const miles of RADIUS_MILES) {
      [store] = readStores(
        await ask('/locations', {
          'filter.zipCode.near': input.data.zip,
          'filter.radiusInMiles': String(miles),
          'filter.limit': '10',
        }),
      );
      if (store) break;
    }
    if (!store) return json({ status: 'none_near' });

    const foods = await Promise.all(
      input.data.foods.map(async (food) => {
        const term = toSearchTerm(food);
        if (!term) return { food, items: [] };
        const answer = await ask('/products', {
          'filter.term': term,
          'filter.locationId': store.id,
          'filter.fulfillment': 'ais',
          'filter.limit': String(PAGE),
        });
        return { food, items: readSales(answer) };
      }),
    );
    const { name, address, place } = store;
    return json({
      status: 'ok',
      store: { name, address, place },
      foods: foods.filter(({ items }) => items.length > 0),
    });
  } catch (error) {
    if (error instanceof HttpError) throw error;
    console.warn('kroger-deals got no answer', (error as Error).name);
    throw unavailable();
  }
});
