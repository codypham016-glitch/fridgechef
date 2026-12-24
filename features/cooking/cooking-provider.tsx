import { randomUUID } from 'expo-crypto';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import { useAuth } from '@/features/auth/auth-provider';
import { prepareAlarm, ringAlarm } from '@/services/alarm';
import { readCooking, writeCooking } from '@/services/cooking-storage';
import {
  askNoticePermission,
  canNotify,
  getNoticePermission,
  setNotices,
} from '@/services/notifications';
import type { Recipe } from '@/services/recipes';

import {
  newSession,
  nextRing,
  readSession,
  ringTimers,
  startTimer,
  type CookingSession,
} from './session';

type Cooking = {
  /** Null when nothing is being cooked. */
  session: CookingSession | null;
  /** False until the device has been asked whether something was cooking. */
  ready: boolean;
  start: (recipe: Recipe, servings: number, mealId: string | null) => void;
  update: (change: (session: CookingSession) => CookingSession) => void;
  startTimer: (step: number) => void;
  /** Ends cooking and forgets the place. Returns what was cooking, for Undo. */
  stop: () => CookingSession | null;
  restore: (session: CookingSession) => void;
};

const CookingContext = createContext<Cooking | null>(null);

/**
 * One recipe is cooked at a time. It lives above the screens, so timers ring wherever someone is in
 * the app, and on the device, so closing the app doesn't lose the place.
 */
export function CookingProvider({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const userId = auth.status === 'signedIn' ? auth.session.user.id : null;
  const [stored, setStored] = useState<{
    userId: string | null;
    session: CookingSession | null;
  }>({ userId: null, session: null });
  const ready = userId !== null && stored.userId === userId;
  // Never shows one account what another was cooking.
  const session = ready ? stored.session : null;

  useEffect(() => {
    if (!userId) return;
    let current = true;
    readCooking(userId).then((text) => {
      if (current) setStored({ userId, session: readSession(text, Date.now()) });
    });
    return () => {
      current = false;
    };
  }, [userId]);

  useEffect(() => {
    if (stored.userId) {
      writeCooking(stored.userId, stored.session && JSON.stringify(stored.session));
    }
  }, [stored]);

  const signedOut = auth.status === 'signedOut';
  const lastUserId = stored.userId;
  useEffect(() => {
    // Others may use this device next.
    if (signedOut && lastUserId) writeCooking(lastUserId, null);
  }, [signedOut, lastUserId]);

  const set = (next: CookingSession | null) => setStored({ userId, session: next });
  const update: Cooking['update'] = (change) =>
    setStored((previous) =>
      previous.session ? { ...previous, session: change(previous.session) } : previous,
    );

  const rings = session && nextRing(session);
  useEffect(() => {
    if (rings === null) return;
    const timer = setTimeout(
      () => update((current) => ringTimers(current, Date.now())),
      Math.max(0, rings - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [rings]);

  // The phone rings for timers that end while the app is in the background.
  const [asked, setAsked] = useState(0);
  const settled = ready || signedOut;
  const timers = session?.timers;
  const recipe = session?.recipe;
  useEffect(() => {
    if (!settled) return;
    const running = (timers ?? []).flatMap((timer) =>
      recipe && timer.endsAt !== null && timer.endsAt > Date.now()
        ? [
            {
              id: String(timer.step),
              at: new Date(timer.endsAt),
              title: "Time's up",
              body: `Step ${timer.step + 1} of ${recipe.title}`,
              href: `/cooking/${recipe.id}`,
            },
          ]
        : [],
    );
    setNotices('timer', running).catch(() => {});
  }, [settled, timers, recipe, asked]);

  async function askForNotices() {
    if (!canNotify || (await getNoticePermission()) !== 'undetermined') return;
    await askNoticePermission();
    setAsked((count) => count + 1);
  }

  const ringing = session?.timers.some((timer) => timer.ringing) ?? false;
  useEffect(() => (ringing ? ringAlarm() : undefined), [ringing]);

  return (
    <CookingContext
      value={{
        session,
        ready,
        start: (recipe, servings, mealId) =>
          set(newSession({ id: randomUUID(), recipe, servings, mealId, now: Date.now() })),
        update,
        startTimer: (step) => {
          prepareAlarm();
          askForNotices().catch(() => {});
          update((current) => startTimer(current, step, Date.now()));
        },
        stop: () => {
          set(null);
          return session;
        },
        restore: set,
      }}
    >
      {children}
    </CookingContext>
  );
}

export function useCooking(): Cooking {
  const cooking = use(CookingContext);
  if (!cooking) throw new Error('useCooking must be used inside CookingProvider');
  return cooking;
}
