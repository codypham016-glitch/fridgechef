import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Chef } from '@/components/common/chef';
import { ErrorNote } from '@/components/common/feedback';
import { ListCard, ListRow, Section } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { Touchable } from '@/components/common/touchable';
import { LessonSteps } from '@/components/lessons/lesson-steps';
import type { Lesson } from '@/constants/lessons';
import { colors, MIN_TOUCH_TARGET, radius, spacing } from '@/constants/theme';
import { useUserId } from '@/features/auth/use-account';
import { findLesson, practiceFor } from '@/features/lessons/lessons';
import { useFinishLesson, useLessonsDone } from '@/features/lessons/queries';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useClose } from '@/hooks/use-close';
import { useNow } from '@/hooks/use-now';
import { requestErrorMessage } from '@/utils/errors';

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const close = useClose('/lessons');
  const lesson = findLesson(id);
  return (
    <Screen
      wide
      title={lesson?.title ?? 'There is no such lesson'}
      summary={lesson?.why}
      onBack={close}
    >
      {lesson ? (
        <LessonPage key={lesson.id} lesson={lesson} />
      ) : (
        <Button label="See all lessons" href="/lessons" replace style={styles.start} />
      )}
    </Screen>
  );
}

function LessonPage({ lesson }: { lesson: Lesson }) {
  const { today } = useNow();
  const userId = useUserId()!;
  const done = useLessonsDone();
  const finish = useFinishLesson();
  const wide = useBreakpoint() !== 'mobile';
  const [answer, setAnswer] = useState<number | null>(null);
  const finished = done.data?.some((entry) => entry.lesson === lesson.id) ?? false;
  const right = answer === lesson.right;

  function choose(index: number) {
    setAnswer(index);
    // Any answer finishes it. The point is to have thought about it.
    if (!finished) finish.mutate({ lesson: lesson.id, done_on: today });
  }

  return (
    <>
      <Section title="How to do it" space="none">
        <LessonSteps lesson={lesson}>
          <View style={styles.tryIt}>
            <AppText variant="strong">Try it</AppText>
            <AppText>{lesson.tryIt}</AppText>
          </View>
        </LessonSteps>
      </Section>
      <View style={[styles.after, wide && styles.beside]}>
        <View style={wide && styles.half}>
          <Section title={lesson.question} space="none">
            <View role="radiogroup" aria-label={lesson.question} style={styles.answers}>
              {lesson.answers.map((text, index) => {
                const chosen = answer === index;
                return (
                  <Touchable
                    squish
                    key={text}
                    role="radio"
                    aria-checked={chosen}
                    onPress={() => choose(index)}
                    baseStyle={[
                      styles.answer,
                      chosen && (index === lesson.right ? styles.right : styles.wrong),
                    ]}
                    hoverStyle={styles.hover}
                  >
                    <AppText variant="strong">{text}</AppText>
                  </Touchable>
                );
              })}
            </View>
            {answer !== null && (
              <View role="status" style={styles.reply}>
                <Chef size={84} mood={right ? 'cheering' : 'happy'} />
                <View style={styles.replyText}>
                  <AppText variant="heading">{right ? "That's it" : 'Not quite'}</AppText>
                  <AppText>{lesson.because}</AppText>
                </View>
              </View>
            )}
            {finish.isError && <ErrorNote>{requestErrorMessage('save your progress')()}</ErrorNote>}
          </Section>
        </View>
        <View style={wide && styles.half}>
          <Section title="Practice with" space="none">
            <ListCard label="Practice with">
              {practiceFor(lesson, userId).map((recipe) => (
                <ListRow
                  key={recipe.id}
                  title={recipe.title}
                  href={{ pathname: '/recipes/[id]', params: { id: recipe.id } }}
                />
              ))}
            </ListCard>
          </Section>
        </View>
      </View>
      <Button variant="secondary" label="See all lessons" href="/lessons" style={styles.start} />
    </>
  );
}

const styles = StyleSheet.create({
  start: { alignSelf: 'flex-start', marginTop: spacing.xl },
  after: { marginTop: spacing.xxl, gap: spacing.xl },
  beside: { flexDirection: 'row', gap: spacing.xl },
  half: { flex: 1, minWidth: 0 },
  tryIt: {
    gap: 2,
    padding: spacing.lg,
    borderRadius: radius.card,
    backgroundColor: colors.forestTint,
  },
  answers: { gap: spacing.sm },
  answer: {
    minHeight: MIN_TOUCH_TARGET + 8,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: colors.edge,
    backgroundColor: colors.raised,
  },
  hover: { borderColor: colors.ink },
  right: { borderColor: colors.leaf, backgroundColor: colors.forestTint },
  wrong: { borderColor: colors.orange, backgroundColor: colors.orangeTint },
  reply: { marginTop: spacing.lg, flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  replyText: { flex: 1, minWidth: 0 },
});
