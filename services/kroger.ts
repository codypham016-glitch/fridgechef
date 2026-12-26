import { z } from 'zod';

import { callAi } from './ai';

const answerSchema = z.discriminatedUnion('status', [
  /** The server has no Kroger key yet. */
  z.object({ status: z.literal('off') }),
  z.object({ status: z.literal('none_near') }),
  z.object({
    status: z.literal('ok'),
    store: z.object({
      name: z.string(),
      address: z.string(),
      place: z.object({ latitude: z.number(), longitude: z.number() }).nullish(),
    }),
    foods: z.array(
      z.object({
        food: z.string(),
        items: z.array(
          z.object({
            id: z.string(),
            name: z.string(),
            size: z.string().nullable(),
            regular: z.number().positive(),
            promo: z.number().positive(),
            url: z.url().nullable(),
          }),
        ),
      }),
    ),
  }),
]);

export type KrogerSales = z.infer<typeof answerSchema>;
export type SaleItem = Extract<KrogerSales, { status: 'ok' }>['foods'][number]['items'][number];

/** What Kroger's nearest store has on sale today, straight from Kroger. */
export const fetchKrogerSales = async (zip: string, foods: readonly string[]) =>
  answerSchema.parse(await callAi('kroger-deals', { zip, foods }));
