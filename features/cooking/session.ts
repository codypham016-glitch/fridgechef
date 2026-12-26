import { z } from 'zod';

import type { Recipe } from '@/services/recipes';
import { recipeMeals } from '@/services/recipes';

/**
 * Cooking one recipe. It carries the recipe with it, so cooking goes on without a connection and
 * even when the recipe is replaced by newer ideas.
 */
const sessionSchema = z.object({
  id: z.uuid(),
  recipe: z.object({
    id: z.string(),
    title: z.string(),
    description: z.string(),
    meals: z.array(z.enum(recipeMeals)),
    prep_minutes: z.number(),
    cook_minutes: z.number(),
    difficulty: z.enum(['easy', 'medium', 'hard']),
    servings: z.number(),
    equipment: z.array(z.string()),
    source: z.enum(['ai', 'manual']),
    is_favorite: z.boolean(),
    // Sessions kept by an older version don't have it.
    source_url: z.string().nullable().default(null),
    created_at: z.string(),
    steps: z.array(z.object({ text: z.string(), timer_seconds: z.number().nullable() })).min(1),
    ingredients: z.array(
      z.object({
        id: z.string(),
        ingredient_name: z.string(),
        quantity: z.number().nullable(),
        unit: z.string().nullable(),
        is_essential: z.boolean(),
        swap: z.string().nullable(),
      }),
    ),
  }),
  servings: z.number(),
  mealId: z.string().nullable(),
  /** The step from 0. One past the last step means everything is cooked. */
  step: z.number().int().min(0),
  /** Ids of ingredients that are crossed off. */
  ticked: z.array(z.string()),
  timers: z.array(
    z.object({
      step: z.number(),
      /** When it rings, in milliseconds. Null while it is paused. */
      endsAt: z.number().nullable(),
      /** What was left when it was paused. */
      left: z.number(),
      ringing: z.boolean(),
    }),
  ),
  startedAt: z.number(),
});

export type CookingSession = z.infer<typeof sessionSchema>;
export type Timer = CookingSession['timers'][number];

const DAY_MS = 86_400_000;

/** Reads a saved session. Anything unreadable, or from yesterday's dinner, is dropped. */
export function readSession(text: string | null, now: number): CookingSession | null {
  if (!text) return null;
  try {
    const session = sessionSchema.parse(JSON.parse(text));
    return now - session.startedAt < DAY_MS ? session : null;
  } catch {
    return null;
  }
}

export const newSession = (input: {
  id: string;
  recipe: Recipe;
  servings: number;
  mealId: string | null;
  now: number;
}): CookingSession => ({
  id: input.id,
  recipe: input.recipe,
  servings: input.servings,
  mealId: input.mealId,
  step: 0,
  ticked: [],
  timers: [],
  startedAt: input.now,
});

export const goToStep = (session: CookingSession, step: number): CookingSession => ({
  ...session,
  step: Math.min(Math.max(step, 0), session.recipe.steps.length),
});

export const toggleTicked = (session: CookingSession, id: string): CookingSession => ({
  ...session,
  ticked: session.ticked.includes(id)
    ? session.ticked.filter((other) => other !== id)
    : [...session.ticked, id],
});

const setTimer = (
  session: CookingSession,
  step: number,
  change: (timer: Timer) => Timer,
): CookingSession => ({
  ...session,
  timers: session.timers.map((timer) => (timer.step === step ? change(timer) : timer)),
});

/** One timer per step. Starting a step's timer again starts it over. */
export function startTimer(session: CookingSession, step: number, now: number): CookingSession {
  const seconds = session.recipe.steps[step]?.timer_seconds;
  if (!seconds) return session;
  const timer = { step, endsAt: now + seconds * 1000, left: seconds * 1000, ringing: false };
  return {
    ...session,
    timers: [...session.timers.filter((other) => other.step !== step), timer].sort(
      (a, b) => a.step - b.step,
    ),
  };
}

export const timeLeft = (timer: Timer, now: number): number =>
  timer.endsAt === null ? timer.left : Math.max(0, timer.endsAt - now);

export const pauseTimer = (session: CookingSession, step: number, now: number) =>
  setTimer(session, step, (timer) =>
    timer.endsAt === null ? timer : { ...timer, left: timeLeft(timer, now), endsAt: null },
  );

export const resumeTimer = (session: CookingSession, step: number, now: number) =>
  setTimer(session, step, (timer) =>
    timer.endsAt === null ? { ...timer, endsAt: now + timer.left } : timer,
  );

/** A little longer, also when it has just rung. */
export const addMinute = (session: CookingSession, step: number, now: number) =>
  setTimer(session, step, (timer) => {
    const left = timeLeft(timer, now) + 60_000;
    return { ...timer, left, ringing: false, endsAt: timer.endsAt === null ? null : now + left };
  });

export const removeTimer = (session: CookingSession, step: number): CookingSession => ({
  ...session,
  timers: session.timers.filter((timer) => timer.step !== step),
});

/** Marks timers that ran out, also those that did while the app was closed. */
export const ringTimers = (session: CookingSession, now: number): CookingSession => ({
  ...session,
  timers: session.timers.map((timer) =>
    timer.endsAt !== null && timer.endsAt <= now ? { ...timer, ringing: true } : timer,
  ),
});

/** When the next timer rings. Null when none is running. */
export function nextRing(session: CookingSession): number | null {
  const ends = session.timers.flatMap((timer) =>
    timer.endsAt !== null && !timer.ringing ? [timer.endsAt] : [],
  );
  return ends.length > 0 ? Math.min(...ends) : null;
}

/** "4:05", "1:02:00". Rounds up, so it only says 0:00 when the time is up. */
export function formatClock(ms: number): string {
  const total = Math.ceil(ms / 1000);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = String(total % 60).padStart(2, '0');
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, '0')}:${seconds}`
    : `${minutes}:${seconds}`;
}
