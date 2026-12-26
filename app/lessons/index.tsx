import Check from 'lucide-react-native/icons/check';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { ErrorState } from '@/components/common/feedback';
import { ListCard, ListRow, LoadingRows, Section } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { LessonPicture } from '@/components/lessons/lesson-picture';
import { TodayLesson } from '@/components/lessons/today-lesson';
import { lessons } from '@/constants/lessons';
import { colors, radius, spacing } from '@/constants/theme';
import { byTopic, countDone } from '@/features/lessons/lessons';
import { useLessonsDone } from '@/features/lessons/queries';
import { useClose } from '@/hooks/use-close';
import { useNow } from '@/hooks/use-now';
import { requestErrorMessage } from '@/utils/errors';

/** Every lesson, by topic. Any of them can be opened: today's is only a suggestion. */
export default function LessonsScreen() {
  const close = useClose('/');
  const { today } = useNow();
  const done = useLessonsDone();
  return (
    <Screen onBack={close}>
      <AppText variant="title" headingLevel={1} style={styles.title}>
        Cooking lessons
      </AppText>
      {done.isPending ? (
        <LoadingRows count={6} />
      ) : done.isLoadingError ? (
        <ErrorState
          message={requestErrorMessage('load your lessons')()}
          onRetry={() => done.refetch()}
          retrying={done.isFetching}
        />
      ) : (
        <>
          <AppText>
            Two minutes each, in the order they build on each other. You&apos;ve done{' '}
            {countDone(done.data)} of {lessons.length}.
          </AppText>
          <TodayLesson list today={today} />
          {byTopic(done.data).map((topic) => (
            <Section
              key={topic.topic}
              title={topic.label}
              aside={
                <AppText variant="label">
                  {topic.done} of {topic.lessons.length}
                </AppText>
              }
            >
              <ListCard label={topic.label}>
                {topic.lessons.map((lesson) => {
                  const finished = done.data.some((entry) => entry.lesson === lesson.id);
                  return (
                    <ListRow
                      key={lesson.id}
                      title={lesson.title}
                      href={{ pathname: '/lessons/[id]', params: { id: lesson.id } }}
                      start={<LessonPicture foods={lesson.foods} size={60} />}
                      end={
                        finished && (
                          <View role="img" aria-label="Done" style={styles.done}>
                            <Check size={16} color={colors.white} strokeWidth={3} aria-hidden />
                          </View>
                        )
                      }
                    />
                  );
                })}
              </ListCard>
            </Section>
          ))}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.sm, marginBottom: spacing.sm },
  done: {
    width: 26,
    height: 26,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.forest,
  },
});
