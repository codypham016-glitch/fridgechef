import { useKeepAwake } from 'expo-keep-awake';
import { useIsFocused, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useEffectEvent, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorState } from '@/components/common/feedback';
import { LoadingRows } from '@/components/common/list';
import { Appear } from '@/components/common/motion';
import { Screen } from '@/components/common/screen';
import { useToast } from '@/components/common/toast';
import { Touchable } from '@/components/common/touchable';
import { CookingIngredients } from '@/components/cooking/cooking-ingredients';
import { FinishCooking } from '@/components/cooking/finish-cooking';
import { OtherTimers, StepTimer } from '@/components/cooking/timers';
import { colors, isWeb, layout, radius, rooms, spacing, typography } from '@/constants/theme';
import { useCooking } from '@/features/cooking/cooking-provider';
import { ingredientsByStep, usedFood, type StepIngredient } from '@/features/cooking/food';
import { goToStep, type CookingSession } from '@/features/cooking/session';
import { formatMinutes, totalMinutes } from '@/features/recipes/browse';
import { useAccount } from '@/features/auth/use-account';
import { matchRecipe } from '@/features/recipes/match';
import { useRecipe } from '@/features/recipes/queries';
import { formatAmount } from '@/features/recipes/units';
import { useStock } from '@/features/shopping/queries';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useClose } from '@/hooks/use-close';
import { useNow } from '@/hooks/use-now';
import { requestErrorMessage } from '@/utils/errors';
import { pluralize } from '@/utils/text';

/** Cooking Mode. Shows the recipe that is cooking, or offers to start it. */
export default function CookingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session, ready } = useCooking();
  if (!ready) {
    return (
      <Screen>
        <LoadingRows count={4} />
      </Screen>
    );
  }
  return session?.recipe.id === id ? <Cooking session={session} /> : <StartCooking id={id} />;
}

/** For a link that was opened directly, or when something else is still cooking. */
function StartCooking({ id }: { id: string }) {
  const params = useLocalSearchParams<{ servings?: string; meal?: string }>();
  const { session, start } = useCooking();
  const recipe = useRecipe(id);
  const close = useClose('/recipes');
  const servings = Math.round(Number(params.servings));

  if (recipe.isPending) {
    return (
      <Screen>
        <LoadingRows count={4} />
      </Screen>
    );
  }
  const data = recipe.data;
  return (
    <Screen
      title={data?.title ?? (recipe.data === null ? 'This recipe is gone' : undefined)}
      onBack={close}
    >
      {data ? (
        <View style={styles.begin}>
          <AppText>
            {pluralize(data.steps.length, 'step')}, {formatMinutes(totalMinutes(data))}
          </AppText>
          {session && (
            <AppText>
              You&apos;re still cooking {session.recipe.title}. Starting this ends it, timers
              included.
            </AppText>
          )}
          <View style={styles.row}>
            <Button
              label="Start cooking"
              onPress={() =>
                start(
                  data,
                  servings >= 1 && servings <= 20 ? servings : data.servings,
                  params.meal ?? null,
                )
              }
            />
            {session && (
              <Button
                variant="secondary"
                label={`Go to ${session.recipe.title}`}
                href={{ pathname: '/cooking/[id]', params: { id: session.recipe.id } }}
                replace
              />
            )}
          </View>
        </View>
      ) : recipe.isLoadingError ? (
        <ErrorState
          message={requestErrorMessage('load this recipe')()}
          onRetry={() => recipe.refetch()}
          retrying={recipe.isFetching}
        />
      ) : (
        <Button label="Go to Recipes" href="/recipes" replace />
      )}
    </Screen>
  );
}

function Cooking({ session }: { session: CookingSession }) {
  useKeepAwake(undefined, { suppressDeactivateWarnings: true });
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const { update } = useCooking();
  const { today } = useNow();
  const toast = useToast();
  const close = useClose('/');
  const wide = useBreakpoint() !== 'mobile';
  const [listing, setListing] = useState(false);
  // Without a connection the steps still work. Only the comparison with the kitchen waits.
  const stock = useStock().data ?? [];
  const { always_home } = useAccount().preferences;

  const { recipe, step, servings } = session;
  const { ingredients } = matchRecipe(recipe, stock, today, servings, always_home);
  const count = recipe.steps.length;
  const done = step >= count;
  const go = (to: number) => {
    setListing(false);
    update((current) => goToStep(current, to));
  };

  // Hands full of dough can still reach the arrow keys.
  const move = useEffectEvent((by: number) => {
    const to = step + by;
    if (focused && !done && to >= 0) go(to);
  });
  useEffect(() => {
    if (!isWeb) return;
    const onKey = ({ key, target, altKey, ctrlKey, metaKey }: KeyboardEvent) => {
      if (altKey || ctrlKey || metaKey) return;
      if (target instanceof Element && target.closest('input, textarea, select')) return;
      if (key === 'ArrowRight') move(1);
      if (key === 'ArrowLeft') move(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  function pause() {
    const timers = session.timers.some((timer) => timer.endsAt !== null);
    toast(timers ? 'Your place is kept, and timers go on' : 'Your place is kept');
    close();
  }

  return (
    <View style={styles.page}>
      {focused && <StatusBar style="light" />}
      <View role="banner" style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <View style={styles.column}>
          <View style={styles.bar}>
            <Button variant="text" onDark label="Pause" onPress={pause} />
            {!done && (
              <View style={styles.where}>
                <AppText variant="label" color="forestSoft" headingLevel={1} numberOfLines={1}>
                  {recipe.title}
                </AppText>
                <AppText variant="heading" color="white" aria-live="polite">
                  Step {step + 1} of {count}
                </AppText>
              </View>
            )}
            {!done && !wide ? (
              <Button
                variant="text"
                onDark
                label={listing ? 'Steps' : 'Ingredients'}
                onPress={() => setListing(!listing)}
              />
            ) : (
              <View style={styles.balance} />
            )}
          </View>
          <View
            role="progressbar"
            aria-label="Steps done"
            aria-valuemin={0}
            aria-valuemax={count}
            aria-valuenow={step}
            style={styles.progress}
          >
            {recipe.steps.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.segment,
                  index < step && styles.segmentDone,
                  index === step && styles.segmentNow,
                ]}
              />
            ))}
          </View>
        </View>
      </View>

      <ScrollView
        role="main"
        key={listing ? 'list' : step}
        style={styles.scroll}
        contentContainerStyle={[
          styles.column,
          styles.content,
          done && { maxWidth: layout.form, paddingBottom: insets.bottom + spacing.xxxl },
        ]}
      >
        {done ? (
          <FinishCooking session={session} food={usedFood(ingredients, stock, today)} />
        ) : (
          <View style={wide && styles.columns}>
            <View style={wide && styles.main}>
              {listing && !wide ? (
                <>
                  <AppText variant="title" headingLevel={1} style={styles.listTitle}>
                    Ingredients
                  </AppText>
                  <CookingIngredients session={session} ingredients={ingredients} />
                </>
              ) : (
                <Step
                  session={session}
                  named={ingredientsByStep(recipe.steps, ingredients)[step] ?? []}
                  onGo={go}
                />
              )}
            </View>
            {wide && (
              <View role="region" aria-label="All ingredients" style={styles.side}>
                <CookingIngredients session={session} ingredients={ingredients} />
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {!done && (
        <View
          role="region"
          aria-label="Move through the steps"
          style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}
        >
          <View style={[styles.column, styles.controls]}>
            <OtherTimers session={session} />
            <View style={styles.moves}>
              <Button
                variant="secondary"
                label="Previous"
                disabled={step === 0}
                onPress={() => go(step - 1)}
                style={styles.previous}
              />
              <Button
                label={step === count - 1 ? 'Finish' : 'Next step'}
                onPress={() => go(step + 1)}
                style={styles.next}
              />
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

function Step(props: {
  session: CookingSession;
  named: readonly StepIngredient[];
  onGo: (step: number) => void;
}) {
  const { session, named, onGo } = props;
  const { recipe, step, servings } = session;
  const { stop, restore } = useCooking();
  const toast = useToast();
  const close = useClose('/');
  const next = recipe.steps[step + 1];

  function end() {
    const ended = stop();
    toast(`Stopped cooking ${recipe.title}`, {
      action: { label: 'Undo', onPress: () => ended && restore(ended) },
    });
    close();
  }

  return (
    <Appear from="side" style={styles.step}>
      <AppText aria-live="polite" style={styles.instruction}>
        {recipe.steps[step]!.text}
      </AppText>
      <StepTimer session={session} />
      {named.length > 0 && (
        <View role="list" aria-label="For this step" style={styles.named}>
          {named.map((item) => {
            const amount = formatAmount(item.needed, item.unit);
            return (
              <View key={item.id} role="listitem" style={styles.chip}>
                <AppText>
                  {amount && (
                    <AppText variant="strong">
                      {amount}
                      {item.shared ? ' in all' : ''}{' '}
                    </AppText>
                  )}
                  {item.ingredient_name}
                </AppText>
              </View>
            );
          })}
        </View>
      )}
      {next && (
        <Touchable
          accessibilityRole="button"
          onPress={() => onGo(step + 1)}
          baseStyle={styles.upNext}
          hoverStyle={styles.active}
          pressedStyle={styles.active}
        >
          <AppText variant="label">Up next</AppText>
          <AppText color="inkSoft">{next.text}</AppText>
        </Touchable>
      )}
      <View style={styles.row}>
        <Button
          variant="secondary"
          label="Ask a question"
          href={{
            pathname: '/cooking/ask',
            params: { recipe: recipe.id, step: String(step + 1), servings: String(servings) },
          }}
        />
        <Button variant="text" label="Stop cooking" onPress={end} />
      </View>
    </Appear>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: rooms.recipes.floor },
  where: { flexShrink: 1, alignItems: 'center' },
  begin: { marginTop: spacing.sm, gap: spacing.md },
  row: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg, rowGap: spacing.sm },
  header: { backgroundColor: colors.forest, paddingBottom: spacing.lg },
  column: {
    width: '100%',
    maxWidth: layout.page,
    marginHorizontal: 'auto',
    paddingHorizontal: spacing.lg,
  },
  bar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: spacing.md,
  },
  balance: { width: 44 },
  progress: { flexDirection: 'row', gap: spacing.xs, marginTop: spacing.xs },
  segment: { flex: 1, height: 6, borderRadius: radius.pill, backgroundColor: colors.forestLift },
  segmentDone: { backgroundColor: colors.forestSoft },
  segmentNow: { backgroundColor: colors.orange },
  scroll: { flex: 1 },
  content: { paddingTop: spacing.xl, paddingBottom: spacing.xxl },
  columns: { flexDirection: 'row', gap: spacing.xxl },
  main: { flex: 3, minWidth: 0 },
  side: { flex: 2, minWidth: 0 },
  listTitle: { marginBottom: spacing.lg },
  step: { gap: spacing.xl },
  /** Large enough to read from the other side of the counter. */
  instruction: { ...typography.title, fontSize: 34, lineHeight: 44 },
  named: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.control,
    backgroundColor: colors.forestTint,
  },
  upNext: { gap: 2, minHeight: 44 },
  active: { opacity: 0.8 },
  footer: {
    paddingTop: spacing.md,
    backgroundColor: colors.raised,
    borderTopWidth: 1,
    borderTopColor: colors.rule,
  },
  controls: { gap: spacing.md },
  moves: { flexDirection: 'row', gap: spacing.md },
  previous: { flex: 1, minHeight: 60 },
  next: { flex: 2, minHeight: 60 },
});
