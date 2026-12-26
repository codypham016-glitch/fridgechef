import { z } from 'zod';

import { callAi } from './ai';
import type { ShoppingItem } from './shopping';

const statusSchema = z.object({ status: z.enum(['off', 'ready']) });
const listSchema = z.object({ status: z.literal('ok'), url: z.url() });

/** False until the server has an Instacart key. Sends nothing from the list. */
export const fetchInstacartReady = async () =>
  statusSchema.parse(await callAi('instacart-list', {})).status === 'ready';

export type InstacartItem = { name: string; quantity: number | null; unit: string | null };

export const toInstacartItems = (list: readonly ShoppingItem[]): InstacartItem[] =>
  list
    .filter((item) => !item.is_purchased)
    .slice(0, 100)
    .map(({ ingredient_name, quantity, unit }) => ({ name: ingredient_name, quantity, unit }));

/** Makes a page on Instacart with these items, and returns its address. */
export const createInstacartList = async (items: readonly InstacartItem[]) =>
  listSchema.parse(await callAi('instacart-list', { items })).url;
