import { z } from 'zod';

import { getSupabase } from './supabase/client';

export type GameId = 'fridge_catch';

/** What get_game_home answers. Ids of gifts are the ones in constants/game-art.ts. */
const homeSchema = z.object({
  nickname: z.string(),
  on_board: z.boolean(),
  outfit: z.string().nullable(),
  /** Today, where this person is. */
  day: z.string(),
  week_ends_at: z.string(),
  best: z.number().nullable(),
  best_this_week: z.number().nullable(),
  daily_gift: z.string().nullable(),
  gifts: z.array(
    z.object({
      id: z.string(),
      kind: z.enum(['outfit', 'decoration']),
      season: z.string(),
      /** Meals cooked and food rescued. Null for a daily gift. */
      deeds: z.number().nullable(),
      done: z.number().nullable(),
      owned: z.boolean(),
    }),
  ),
  board: z.array(
    z.object({
      rank: z.number(),
      nickname: z.string(),
      outfit: z.string().nullable(),
      score: z.number(),
      you: z.boolean(),
    }),
  ),
});

export type GameHome = z.infer<typeof homeSchema>;
export type Gift = GameHome['gifts'][number];

/** Decides when someone's day starts. The database takes UTC when it doesn't know the zone. */
const timeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'UTC';

export async function fetchGameHome(game: GameId): Promise<GameHome> {
  const { data, error } = await getSupabase().rpc('get_game_home', {
    p_game: game,
    p_zone: timeZone(),
  });
  if (error) throw error;
  return homeSchema.parse(data);
}

export async function startGame(id: string, game: GameId): Promise<void> {
  const { error } = await getSupabase().rpc('start_game', { p_id: id, p_game: game });
  if (error) throw error;
}

/** Sending the same round again changes nothing, so this can be tried again after a lost answer. */
export async function finishGame(id: string, score: number): Promise<void> {
  const { error } = await getSupabase().rpc('finish_game', { p_id: id, p_score: score });
  if (error) throw error;
}

export async function openGift(id: string): Promise<void> {
  const { error } = await getSupabase().rpc('open_game_gift', { p_gift: id, p_zone: timeZone() });
  if (error) throw error;
}

/** Null is the outfit of the season. */
export async function wearOutfit(id: string | null): Promise<void> {
  const { error } = await getSupabase().rpc('wear_game_outfit', { p_outfit: id as string });
  if (error) throw error;
}

export async function showOnBoard(shown: boolean): Promise<void> {
  const { error } = await getSupabase().rpc('show_on_game_board', { p_shown: shown });
  if (error) throw error;
}

export async function changeNickname(): Promise<void> {
  const { error } = await getSupabase().rpc('change_game_nickname');
  if (error) throw error;
}
