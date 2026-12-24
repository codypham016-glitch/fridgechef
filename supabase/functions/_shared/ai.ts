import Anthropic from 'npm:@anthropic-ai/sdk@1.25.0';
import { betaZodOutputFormat } from 'npm:@anthropic-ai/sdk@1.25.0/helpers/beta/zod';
import type { z } from 'npm:zod@4.6.7';

import type { SupabaseClient } from './auth.ts';
import { HttpError } from './http.ts';

export type Content = Anthropic.Beta.BetaContentBlockParam[];

const TIMEOUT_MS = 45_000;
/** Edge Functions stop after 150 seconds, so a long request gets one try. */
const LONG_TIMEOUT_MS = 125_000;
const MAX_TOKENS = 8_000;
const LONG_MAX_TOKENS = 20_000;
/** Stops a stuck button or a script. Daily limits are settings, this is not. */
const USER_MINUTE_LIMIT = 6;

const unavailable = () =>
  new HttpError(503, 'ai_unavailable', 'This is not available right now. Please try again later.');
const noAnswer = () => new HttpError(422, 'ai_no_answer', 'No usable answer came back.');

/** A daily limit from the function's settings. Anything but a whole number stops AI requests. */
function limitSetting(name: string, fallback: number): number {
  const value = Deno.env.get(name);
  if (!value) return fallback;
  if (/^\d{1,9}$/.test(value)) return Number(value);
  console.error(`${name} must be a whole number`);
  throw unavailable();
}

/**
 * Asks the AI provider for an answer in the shape of `schema`. Every AI feature goes through here,
 * so all of them are limited, logged and checked in the same way. Call only after requireUser.
 */
export async function askForData<T>(
  admin: SupabaseClient,
  request: {
    userId: string;
    /** A value of the ai_feature enum. */
    feature: string;
    instructions: string;
    content: Content;
    schema: z.ZodType<T>;
    effort: 'low' | 'medium';
    /** For answers of several pages. */
    long?: boolean;
  },
): Promise<T> {
  const apiKey = Deno.env.get('AI_PROVIDER_API_KEY');
  const model = Deno.env.get('AI_MODEL');
  if (!apiKey || !model) {
    console.error('AI is off: set AI_PROVIDER_API_KEY and AI_MODEL');
    throw unavailable();
  }

  // The app asks first, but an old or changed app might not.
  const { data: permission, error: permissionError } = await admin
    .from('user_preferences')
    .select('ai_allowed_at')
    .eq('user_id', request.userId)
    .single();
  if (permissionError) throw permissionError;
  if (!permission.ai_allowed_at) {
    throw new HttpError(403, 'ai_not_allowed', 'Allow AI features first.');
  }

  const { data: started, error } = await admin
    .rpc('start_ai_request', {
      p_user_id: request.userId,
      p_feature: request.feature,
      p_model: model,
      p_user_daily_limit: limitSetting('AI_USER_DAILY_LIMIT', 30),
      p_total_daily_limit: limitSetting('AI_TOTAL_DAILY_LIMIT', 500),
      p_user_minute_limit: USER_MINUTE_LIMIT,
    })
    .single<{ request_id: string | null; blocked_by: string | null }>();
  if (error) throw error;
  if (started.blocked_by === 'user_minute') {
    throw new HttpError(429, 'ai_too_fast', 'Too many requests. Wait a minute and try again.');
  }
  if (started.blocked_by === 'user_day') {
    throw new HttpError(429, 'ai_daily_limit', 'You have reached the limit for today.');
  }
  if (!started.request_id) {
    console.error('The total daily AI limit has been reached');
    throw unavailable();
  }

  const finish = async (
    status: 'succeeded' | 'refused' | 'unusable' | 'failed',
    usage?: Anthropic.Beta.BetaUsage,
  ) => {
    const { error: logError } = await admin
      .from('ai_requests')
      .update({
        status,
        input_tokens: usage?.input_tokens,
        output_tokens: usage?.output_tokens,
        finished_at: new Date().toISOString(),
      })
      .eq('id', started.request_id);
    // The person's answer matters more than the log entry.
    if (logError) console.error('Could not finish an AI log entry', logError.message);
  };

  let message: Anthropic.Beta.BetaMessage;
  try {
    const client = new Anthropic({
      apiKey,
      timeout: request.long ? LONG_TIMEOUT_MS : TIMEOUT_MS,
      maxRetries: request.long ? 0 : 1,
    });
    message = await client.beta.messages.create({
      model,
      max_tokens: request.long ? LONG_MAX_TOKENS : MAX_TOKENS,
      system: request.instructions,
      messages: [{ role: 'user', content: request.content }],
      output_config: { effort: request.effort, format: betaZodOutputFormat(request.schema) },
      // If a safety check declines by mistake, another model tries before the person sees a failure.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
    });
  } catch (error) {
    await finish('failed');
    if (!(error instanceof Anthropic.AnthropicError)) throw error;
    // The provider's message can quote the request, so only its status is logged.
    const status = error instanceof Anthropic.APIError ? error.status : undefined;
    console.error('AI provider error', error.constructor.name, status ?? 'no response');
    throw unavailable();
  }

  if (message.stop_reason === 'refusal') {
    await finish('refused', message.usage);
    throw noAnswer();
  }
  const text = message.content.findLast((block) => block.type === 'text')?.text;
  const answer =
    message.stop_reason === 'end_turn' && text ? parseAnswer(request.schema, text) : null;
  if (!answer) {
    await finish('unusable', message.usage);
    console.error('Unusable AI answer', request.feature, message.stop_reason);
    throw noAnswer();
  }
  await finish('succeeded', message.usage);
  return answer.data;
}

function parseAnswer<T>(schema: z.ZodType<T>, text: string): { data: T } | null {
  try {
    return { data: schema.parse(JSON.parse(text)) };
  } catch {
    return null;
  }
}
