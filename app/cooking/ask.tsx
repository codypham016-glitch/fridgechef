import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AiGate } from '@/components/ai/ai-permission';
import { ReportAnswer } from '@/components/ai/report-answer';
import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorNote, ErrorState } from '@/components/common/feedback';
import { LoadingRows } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { TextField } from '@/components/common/text-field';
import { Touchable } from '@/components/common/touchable';
import { colors, MIN_TOUCH_TARGET, radius, spacing } from '@/constants/theme';
import { useAccount } from '@/features/auth/use-account';
import { helpErrorMessage, useAskHelp } from '@/features/cooking/queries';
import { matchKey, matchKeys, matchRecipe } from '@/features/recipes/match';
import { useRecipe } from '@/features/recipes/queries';
import { useStock } from '@/features/shopping/queries';
import { useBusy } from '@/hooks/use-busy';
import { useClose } from '@/hooks/use-close';
import { useNow } from '@/hooks/use-now';
import type { CookingHelp } from '@/services/cooking';
import type { Recipe } from '@/services/recipes';
import type { StockItem } from '@/services/shopping';
import { requestErrorMessage } from '@/utils/errors';

const MAX_QUESTION = 300;
/** How much of the conversation goes along with the next question. */
const REMEMBERED = 3;

const fits: Record<CookingHelp['swaps'][number]['fit'], string> = {
  good: 'Works well here',
  changes_dish: 'Changes the dish a little',
  not_recommended: 'Only if you must',
};

/** Questions about one recipe, from its page or while cooking. */
export default function AskScreen() {
  const params = useLocalSearchParams<{ recipe: string; step?: string; servings?: string }>();
  const recipe = useRecipe(params.recipe);
  const stock = useStock();
  const close = useClose({ pathname: '/recipes/[id]', params: { id: params.recipe } });
  const failed = recipe.isError && !recipe.data;

  return (
    <Screen onBack={close}>
      <AppText variant="title" headingLevel={1} style={styles.title}>
        Ask a question
      </AppText>
      {recipe.data ? (
        <AiGate onDecline={close}>
          <Conversation
            recipe={recipe.data}
            stock={stock.data ?? []}
            step={Number(params.step) || null}
            servings={Number(params.servings) || recipe.data.servings}
          />
        </AiGate>
      ) : failed ? (
        <ErrorState
          message={requestErrorMessage('load this recipe')()}
          onRetry={() => recipe.refetch()}
          retrying={recipe.isFetching}
        />
      ) : recipe.data === null ? (
        <AppText>This recipe is gone. Ideas make room for new ones unless you save them.</AppText>
      ) : (
        <LoadingRows count={3} />
      )}
    </Screen>
  );
}

function Conversation(props: {
  recipe: Recipe;
  stock: readonly StockItem[];
  step: number | null;
  servings: number;
}) {
  const { recipe, stock, step, servings } = props;
  const { today } = useNow();
  const ask = useAskHelp();
  const { always_home } = useAccount().preferences;
  // Each question costs money, so a double tap must not send two.
  const { busy, run } = useBusy();
  const [text, setText] = useState('');
  const [answers, setAnswers] = useState<(CookingHelp & { question: string })[]>([]);

  const { missing } = matchRecipe(recipe, stock, today, servings, always_home);
  const ideas = [
    ...missing.slice(0, 2).map((item) => `What can I use instead of ${item.ingredient_name}?`),
    step ? 'What does this step mean?' : 'Can I make this ahead?',
    "How do I know when it's cooked?",
  ].filter((idea) => !answers.some((answer) => answer.question === idea));

  async function send(asked: string) {
    const question = asked.trim();
    if (!question) return;
    try {
      const help = await ask.mutateAsync({
        today,
        recipe_id: recipe.id,
        servings,
        step,
        question,
        earlier: answers
          .slice(-REMEMBERED)
          .map((earlier) => ({ question: earlier.question, answer: earlier.answer })),
      });
      setAnswers((previous) => [...previous, { ...help, question }]);
      setText('');
    } catch {
      setText(question);
    }
  }

  return (
    <View style={styles.page}>
      <AppText>About {recipe.title}</AppText>
      {answers.length > 0 && (
        <View role="log" aria-label="Answers" aria-live="polite" style={styles.answers}>
          {answers.map((answer, index) => (
            <Answer key={index} answer={answer} stock={stock} />
          ))}
        </View>
      )}
      <View style={styles.ask}>
        <TextField
          label="Your question"
          value={text}
          onChangeText={setText}
          maxLength={MAX_QUESTION}
          multiline
          editable={!busy}
        />
        {ask.isError && !busy && <ErrorNote>{helpErrorMessage(ask.error)}</ErrorNote>}
        <Button
          label="Ask"
          disabled={text.trim() === ''}
          loading={busy}
          loadingLabel="Thinking"
          onPress={() => run(() => send(text))}
          style={styles.start}
        />
      </View>
      {!busy && ideas.length > 0 && (
        <View role="group" aria-label="Common questions" style={styles.ideas}>
          {ideas.map((idea) => (
            <Touchable
              key={idea}
              accessibilityRole="button"
              onPress={() => run(() => send(idea))}
              baseStyle={styles.idea}
              hoverStyle={styles.active}
              pressedStyle={styles.active}
            >
              <AppText>{idea}</AppText>
            </Touchable>
          ))}
        </View>
      )}
      <AppText variant="fine">
        Answers come from Claude, an AI service from Anthropic, and can be wrong. Your question,
        this recipe, the food in your kitchen, your allergies and diet, and what you wrote about
        your kitchen are sent. Your name isn&apos;t. Check labels, and use a thermometer for meat.
      </AppText>
    </View>
  );
}

function Answer(props: {
  answer: CookingHelp & { question: string };
  stock: readonly StockItem[];
}) {
  const { answer } = props;
  const atHome = new Set(
    props.stock.filter((item) => item.consumed_at === null).flatMap((item) => matchKeys(item.name)),
  );
  return (
    <View style={styles.answer}>
      <AppText variant="strong">{answer.question}</AppText>
      <AppText>{answer.answer}</AppText>
      {answer.mentions.map(({ restriction, found }) => (
        <ErrorNote key={restriction}>
          {`This mentions ${found}. You told us: ${restriction}.`}
        </ErrorNote>
      ))}
      {answer.dropped && (
        <AppText>
          The swaps that came back don&apos;t fit what you told us, so we left them out.
        </AppText>
      )}
      {answer.swaps.map((swap) => (
        <View key={swap.use} style={styles.swap}>
          <AppText variant="strong">
            {swap.use}
            {swap.amount ? `, ${swap.amount}` : ''}
          </AppText>
          <AppText variant="label" color={swap.fit === 'good' ? 'leaf' : 'inkSoft'}>
            {fits[swap.fit]}
            {atHome.has(matchKey(swap.use)) ? '. You have this' : ''}
          </AppText>
          {swap.difference !== '' && <AppText>{swap.difference}</AppText>}
        </View>
      ))}
      <ReportAnswer what="answer" content={JSON.stringify(answer)} />
    </View>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.sm, marginBottom: spacing.xs },
  page: { gap: spacing.xl },
  answers: { gap: spacing.md },
  answer: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.card,
    backgroundColor: colors.raised,
  },
  swap: { paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.rule, gap: 2 },
  ask: { gap: spacing.md },
  start: { alignSelf: 'flex-start' },
  ideas: { gap: spacing.sm, alignItems: 'flex-start' },
  idea: {
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.control,
    backgroundColor: colors.forestTint,
  },
  active: { opacity: 0.85 },
});
