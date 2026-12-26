import type { DateKey } from '@/utils/dates';

import { getSupabase } from './supabase/client';

/** A lesson from constants/lessons.ts that someone finished. */
export type LessonDone = { lesson: string; done_on: DateKey };

export async function fetchLessonsDone(): Promise<LessonDone[]> {
  const { data, error } = await getSupabase()
    .from('lessons_done')
    .select('lesson, done_on')
    .order('done_on')
    .order('lesson');
  if (error) throw error;
  return data;
}

/** Doing one again keeps the first day. */
export async function finishLesson(done: LessonDone): Promise<void> {
  const { error } = await getSupabase()
    .from('lessons_done')
    .upsert(done, { ignoreDuplicates: true });
  if (error) throw error;
}
