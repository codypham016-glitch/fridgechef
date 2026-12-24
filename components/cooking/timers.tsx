import BellRing from 'lucide-react-native/icons/bell-ring';
import TimerIcon from 'lucide-react-native/icons/timer';
import { usePathname, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { useToast } from '@/components/common/toast';
import { Touchable } from '@/components/common/touchable';
import { colors, fonts, MIN_TOUCH_TARGET, radius, spacing } from '@/constants/theme';
import { useCooking } from '@/features/cooking/cooking-provider';
import {
  addMinute,
  formatClock,
  goToStep,
  pauseTimer,
  removeTimer,
  resumeTimer,
  timeLeft,
  type CookingSession,
  type Timer,
} from '@/features/cooking/session';
import { formatMinutes } from '@/features/recipes/browse';
import { useClock } from '@/hooks/use-clock';

const isRunning = (timer: Timer) => timer.endsAt !== null && !timer.ringing;

/** The timer of the step on screen: ready to start, counting, paused or ringing. */
export function StepTimer({ session }: { session: CookingSession }) {
  const { startTimer, update } = useCooking();
  const step = session.step;
  const timer = session.timers.find((other) => other.step === step);
  const now = useClock(timer !== undefined && isRunning(timer));
  const seconds = session.recipe.steps[step]?.timer_seconds;
  if (!seconds) return null;

  if (!timer) {
    return (
      <Button
        variant="secondary"
        label={`Start timer, ${formatMinutes(Math.max(1, Math.round(seconds / 60)))}`}
        onPress={() => startTimer(step)}
        style={styles.start}
      />
    );
  }
  const minute = (
    <Button
      variant="secondary"
      label="1 more minute"
      onPress={() => update((current) => addMinute(current, step, Date.now()))}
    />
  );
  return (
    <View role="group" aria-label="Timer" style={[styles.timer, timer.ringing && styles.ringing]}>
      <View style={styles.clock}>
        {timer.ringing ? (
          <BellRing size={28} color={colors.night} aria-hidden />
        ) : (
          <TimerIcon size={28} color={colors.leaf} aria-hidden />
        )}
        <AppText
          role={timer.ringing ? 'alert' : 'timer'}
          color={timer.ringing ? 'night' : 'ink'}
          style={styles.time}
        >
          {timer.ringing ? "Time's up" : formatClock(timeLeft(timer, now))}
        </AppText>
      </View>
      <View style={styles.actions}>
        {timer.ringing ? (
          <>
            <Button
              variant="secondary"
              label="Stop timer"
              onPress={() => update((current) => removeTimer(current, step))}
            />
            {minute}
          </>
        ) : (
          <>
            <Button
              variant="secondary"
              label={timer.endsAt === null ? 'Resume timer' : 'Pause timer'}
              onPress={() =>
                update((current) =>
                  (timer.endsAt === null ? resumeTimer : pauseTimer)(current, step, Date.now()),
                )
              }
            />
            {minute}
            <Button
              variant="text"
              label="Cancel timer"
              onPress={() => update((current) => removeTimer(current, step))}
            />
          </>
        )}
      </View>
    </View>
  );
}

/** Timers of other steps, always in sight. Pressing one goes to its step. */
export function OtherTimers({ session }: { session: CookingSession }) {
  const { update } = useCooking();
  const others = session.timers.filter((timer) => timer.step !== session.step);
  const now = useClock(others.some(isRunning));
  if (others.length === 0) return null;
  return (
    <View role="group" aria-label="Other timers" style={styles.others}>
      {others.map((timer) => {
        const text = timer.ringing ? "Time's up" : formatClock(timeLeft(timer, now));
        return (
          <Touchable
            key={timer.step}
            accessibilityRole="button"
            onPress={() => update((current) => goToStep(current, timer.step))}
            baseStyle={[styles.other, timer.ringing && styles.ringing]}
            hoverStyle={styles.active}
            pressedStyle={styles.active}
          >
            <AppText variant="label" color={timer.ringing ? 'night' : 'ink'}>
              Step {timer.step + 1}
            </AppText>
            <AppText
              variant="strong"
              color={timer.ringing ? 'night' : 'ink'}
              style={styles.tabular}
            >
              {text}
            </AppText>
          </Touchable>
        );
      })}
    </View>
  );
}

/** Tells people elsewhere in the app that a timer rang. The cooking screen shows it itself. */
export function TimerAlert() {
  const { session } = useCooking();
  const toast = useToast();
  const router = useRouter();
  const path = usePathname();
  const recipeId = session?.recipe.id;
  const ringing = session?.timers.find((timer) => timer.ringing)?.step;
  const away = recipeId !== undefined && path !== `/cooking/${recipeId}`;

  useEffect(() => {
    // On the web each screen is downloaded when it opens. These have to open without a connection.
    if (!recipeId) return;
    import('@/app/cooking/[id]').catch(() => {});
    import('@/app/cooking/ask').catch(() => {});
  }, [recipeId]);

  useEffect(() => {
    if (ringing === undefined || !away) return;
    toast(`Time's up for step ${ringing + 1}`, {
      action: {
        label: 'Open',
        onPress: () => router.navigate({ pathname: '/cooking/[id]', params: { id: recipeId } }),
      },
    });
  }, [ringing, away, recipeId, router, toast]);
  return null;
}

const styles = StyleSheet.create({
  start: { alignSelf: 'flex-start' },
  timer: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.card,
    backgroundColor: colors.raised,
  },
  ringing: { backgroundColor: colors.orange },
  clock: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  time: {
    fontFamily: fonts.bold,
    fontSize: 40,
    lineHeight: 48,
    letterSpacing: -0.8,
    fontVariant: ['tabular-nums'],
  },
  actions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.md, rowGap: spacing.sm },
  others: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  other: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.forestTint,
  },
  active: { opacity: 0.85 },
  tabular: { fontVariant: ['tabular-nums'] },
});
