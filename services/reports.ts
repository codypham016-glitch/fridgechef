import type { Database } from '@/types/database';

import { getSupabase } from './supabase/client';

export type ReportReason = Database['public']['Enums']['report_reason'];

const MAX_CONTENT = 6000;

/** Tells the project owner about something the AI wrote. Sending the same id again changes nothing. */
export async function reportContent(input: {
  id: string;
  reason: ReportReason;
  content: string;
}): Promise<void> {
  const { error } = await getSupabase().rpc('report_content', {
    p_id: input.id,
    p_reason: input.reason,
    p_content: input.content.slice(0, MAX_CONTENT),
  });
  if (error) throw error;
}
