import { z } from 'npm:zod@4.6.7';

import { createAdminClient, requireUser } from '../_shared/auth.ts';
import { HttpError, json, servePost } from '../_shared/http.ts';
import { readListUrl, toLineItem } from '../_shared/instacart.ts';

const TIMEOUT_MS = 12_000;

const inputSchema = z.strictObject({
  /** Left out to ask only whether the button can be shown. */
  items: z
    .array(
      z.strictObject({
        name: z.string().trim().min(1).max(120),
        quantity: z.number().positive().max(100_000).nullable(),
        unit: z.string().trim().max(40).nullable(),
      }),
    )
    .min(1)
    .max(100)
    .optional(),
});

const unavailable = () =>
  new HttpError(502, 'instacart_unavailable', "Instacart isn't available right now.");

// Makes a page on Instacart from someone's shopping list, where they pick a store and see its prices.
// Instacart gets the foods and amounts, not who asks. Nothing is stored or logged here.
servePost('instacart-list', async (request) => {
  const user = await requireUser(request, createAdminClient());
  const input = inputSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) throw new HttpError(400, 'invalid_input', 'Send the items to buy.');

  const key = Deno.env.get('INSTACART_API_KEY');
  // While Instacart reviews the app, its test server is used and only this account sees the button.
  const tester = Deno.env.get('INSTACART_TEST_EMAIL')?.trim().toLowerCase();
  if (!key || (tester && tester !== user.email?.toLowerCase())) return json({ status: 'off' });
  if (!input.data.items) return json({ status: 'ready' });

  const server = tester ? 'https://connect.dev.instacart.tools' : 'https://connect.instacart.com';
  let response: Response;
  let answer: unknown;
  try {
    response = await fetch(`${server}/idp/v1/products/products_link`, {
      method: 'POST',
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: 'Shopping list',
        link_type: 'shopping_list',
        expires_in: 7,
        line_items: input.data.items.map(toLineItem),
      }),
    });
    answer = await response.json().catch(() => null);
  } catch (error) {
    console.warn('instacart-list got no answer', (error as Error).name);
    throw unavailable();
  }
  const url = response.ok ? readListUrl(answer) : null;
  if (!url) {
    console.error('Instacart refused the list', response.status);
    throw unavailable();
  }
  return json({ status: 'ok', url });
});
