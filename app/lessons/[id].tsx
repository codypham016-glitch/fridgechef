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
import { LessonPicture } from '@/components/lessons/lesson-picture';
import { lessonTopics, type Lesson } from '@/constants/lessons';
import { colors, MIN_TOUCH_TARGET, radius, spacing } from '@/constants/theme';
import { useUserId } from '@/features/auth/use-account';
import { findLesson, practiceFor } from '@/features/lessons/lessons';
import { useFinishLesson, useLessonsDone } from '@/features/lessons/queries';
import { useClose } from '@/hooks/use-close';
import { useNow } from '@/hooks/use-now';
import { requestErrorMessage } from '@/utils/errors';

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const close = useClose('/lessons');
  const lesson = findLesson(id);
  return (
    <Screen onBack={close}>
      {lesson ? (
        <LessonPage key={lesson.id} lesson={lesson} />
      ) : (
        <>
          <AppText variant="title" headingLevel={1}>
            There is no such lesson
          </AppText>
          <Button label="See all lessons" href="/lessons" replace style={styles.start} />
        </>
      )}
    </Screen>
  );
}

function LessonPage({ lesson }: { lesson: Lesson }) {
  const { today } = useNow();
  const userId = useUserId()!;
  const done = useLessonsDone();
  const finish = useFinishLesson();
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
      <View style={styles.top}>
        <LessonPicture foods={lesson.foods} size={150} />
        <View style={styles.intro}>
          <AppText variant="label">{lessonTopics[lesson.topic]}</AppText>
          <AppText variant="title" headingLevel={1}>
            {lesson.title}
          </AppText>
          <AppText>{lesson.why}</AppText>
        </View>
      </View>

      <View role="list" aria-label="How to do it" style={styles.steps}>
        {lesson.steps.map((step) => (
          <View key={step} role="listitem" style={styles.step}>
            <View aria-hidden style={styles.dot} />
            <AppText style={styles.stepText}>{step}</AppText>
          </View>
        ))}
      </View>

      <View style={styles.tryIt}>
        <AppText variant="strong">Try it</AppText>
        <AppText>{lesson.tryIt}</AppText>
      </View>

      <Section title={lesson.question}>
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

      <Section title="Practice with">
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
      <Button variant="secondary" label="See all lessons" href="/lessons" style={styles.start} />
    </>
  );
}

const styles = StyleSheet.create({
  start: { alignSelf: 'flex-start', marginTop: spacing.xl },
  top: { marginTop: spacing.sm, flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xl },
  intro: { flexGrow: 1, flexBasis: 260, flexShrink: 1, gap: spacing.xs },
  steps: { marginTop: spacing.xl, gap: spacing.lg },
  step: { flexDirection: 'row', gap: spacing.md },
  dot: {
    width: 12,
    height: 12,
    marginTop: 6,
    flexShrink: 0,
    borderRadius: radius.pill,
    backgroundColor: colors.orange,
  },
  stepText: { flex: 1 },
  tryIt: {
    marginTop: spacing.xl,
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
