import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AiGate } from '@/components/ai/ai-permission';
import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ChoiceChips } from '@/components/common/choice-chips';
import { ErrorNote, ErrorState } from '@/components/common/feedback';
import { LoadingRows } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { Stepper } from '@/components/common/stepper';
import { useToast } from '@/components/common/toast';
import { AiNote, Limits } from '@/components/recipes/ai-limits';
import { spacing } from '@/constants/theme';
import { useAccount } from '@/features/auth/use-account';
import { usePlan, useRemoveMeals, useSuggestPlan } from '@/features/planner/queries';
import { dayLabel, emptySlots, mealTypes, weekFrom } from '@/features/planner/week';
import { minuteOptions, recipeErrorMessage, startingWishes } from '@/features/recipes/wishes';
import { useBusy } from '@/hooks/use-busy';
import { useClose } from '@/hooks/use-close';
import { useNow } from '@/hooks/use-now';
import type { MealType, PlannedMeal, PlanWishes } from '@/services/planner';
import { isDateKey, type DateKey } from '@/utils/dates';
import { requestErrorMessage } from '@/utils/errors';
import { pluralize } from '@/utils/text';

/** One request can only write so much. The server has the same limit. */
const MAX_MEALS = 14;

const yesNo = [
  { value: 'no', label: 'No' },
  { value: 'yes', label: 'Yes' },
] as const;

const shoppingOptions = [
  { value: 'little', label: 'As little as possible' },
  { value: 'any', label: 'What the week needs' },
] as const;

/** Fills the empty meals of a week. Whatever is planned already stays. */
export default function PlanForMeScreen() {
  const params = useLocalSearchParams<{ start?: string }>();
  const { today } = useNow();
  const start = params.start && isDateKey(params.start) ? params.start : today;
  const plan = usePlan(start);
  const close = useClose({ pathname: '/recipes', params: { section: 'week' } });
  const days = weekFrom(start).filter((date) => date >= today);

  return (
    <Screen onBack={close}>
      <AppText variant="title" headingLevel={1} style={styles.title}>
        Plan for me
      </AppText>
      {days.length === 0 ? (
        <View style={styles.form}>
          <AppText>That week is over.</AppText>
          <Button label="Go back" onPress={close} style={styles.start} />
        </View>
      ) : plan.data ? (
        <AiGate onDecline={close}>
          <PlanForm start={start} today={today} days={days} planned={plan.data} onCancel={close} />
        </AiGate>
      ) : plan.isLoadingError ? (
        <ErrorState
          message={requestErrorMessage('load your week')()}
          onRetry={() => plan.refetch()}
          retrying={plan.isFetching}
        />
      ) : (
        <LoadingRows count={5} />
      )}
    </Screen>
  );
}

function PlanForm(props: {
  start: DateKey;
  today: DateKey;
  days: DateKey[];
  planned: readonly PlannedMeal[];
  onCancel: () => void;
}) {
  const { today, planned } = props;
  const router = useRouter();
  const toast = useToast();
  const usual = startingWishes(useAccount(), []);
  const suggest = useSuggestPlan();
  const remove = useRemoveMeals();
  // Each request costs money, so a double tap must not send two.
  const { busy, run } = useBusy();
  const [days, setDays] = useState(props.days);
  const [meals, setMeals] = useState<MealType[]>(['dinner']);
  const [minutes, setMinutes] = useState(usual.minutes);
  const [servings, setServings] = useState(usual.servings);
  const [easyOnly, setEasyOnly] = useState(usual.easyOnly);
  const [shopping, setShopping] = useState<PlanWishes['shopping']>('any');
  const slots = emptySlots(planned, [...days].sort(), meals);
  const problem =
    days.length === 0 || meals.length === 0
      ? 'Choose at least one day and one meal.'
      : slots.length === 0
        ? 'Those meals are planned already.'
        : slots.length > MAX_MEALS
          ? `That is ${slots.length} meals. Choose ${MAX_MEALS} or fewer at a time.`
          : null;

  async function fill() {
    let ids: string[];
    try {
      ids = await suggest.mutateAsync({
        today,
        slots,
        servings,
        max_minutes: minutes === 'any' ? null : Number(minutes),
        easy_only: easyOnly === 'yes',
        shopping,
      });
    } catch {
      return;
    }
    const open = slots.length - ids.length;
    toast(
      ids.length === 0
        ? 'Nothing suitable for the open meals. Try again.'
        : `${pluralize(ids.length, 'meal')} planned${open > 0 ? `, ${open} left open` : ''}`,
      ids.length > 0
        ? {
            action: {
              label: 'Undo',
              onPress: () =>
                remove.mutate(ids, {
                  onError: () =>
                    toast(requestErrorMessage('remove these meals')(), { tone: 'error' }),
                }),
            },
          }
        : undefined,
    );
    router.dismissTo({
      pathname: '/recipes',
      params: { section: 'week', ...(props.start !== today && { start: props.start }) },
    });
  }

  return (
    <View style={styles.form}>
      <ChoiceChips
        multiple
        label="Days"
        options={props.days.map((date) => ({ value: date, label: dayLabel(date, today) }))}
        value={days}
        onChange={setDays}
      />
      <ChoiceChips multiple label="Meals" options={mealTypes} value={meals} onChange={setMeals} />
      <ChoiceChips
        label="Most time per meal"
        options={minuteOptions}
        value={minutes}
        onChange={setMinutes}
      />
      <ChoiceChips
        label="Shopping"
        options={shoppingOptions}
        value={shopping}
        onChange={setShopping}
      />
      <ChoiceChips
        label="Only easy recipes"
        options={yesNo}
        value={easyOnly}
        onChange={setEasyOnly}
      />
      <Stepper
        label="Servings"
        value={servings}
        min={1}
        max={20}
        format={(value) => pluralize(value, 'serving')}
        onChange={setServings}
      />
      <Limits />
      {suggest.isError && !busy && (
        <ErrorNote>{recipeErrorMessage(suggest.error, 'plan your meals')}</ErrorNote>
      )}
      {problem && <AppText role="status">{problem}</AppText>}
      <View style={styles.actions}>
        <Button
          label={problem ? 'Plan meals' : `Plan ${pluralize(slots.length, 'meal')}`}
          disabled={problem !== null}
          loading={busy}
          loadingLabel="Planning"
          onPress={() => run(fill)}
        />
        <Button variant="text" label="Cancel" onPress={props.onCancel} />
      </View>
      {busy && <AppText role="status">This can take a minute or two. Keep this page open.</AppText>}
      <AiNote />
    </View>
  );
}

const styles = StyleSheet.create({
  title: { marginBottom: spacing.lg },
  form: { gap: spacing.xl },
  start: { alignSelf: 'flex-start' },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: spacing.lg,
    rowGap: spacing.sm,
  },
});
