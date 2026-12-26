import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Section } from '@/components/common/list';
import { Touchable } from '@/components/common/touchable';
import { radius, spacing } from '@/constants/theme';
import { lessonForToday } from '@/features/lessons/lessons';
import { useLessonsDone } from '@/features/lessons/queries';
import type { DateKey } from '@/utils/dates';

import { LessonPicture } from './lesson-picture';

/** One small thing to learn about cooking, a new one each day. */
export function TodayLesson({
  today,
  list,
}: {
  today: DateKey;
  /** Above the list of all lessons. */ list?: boolean;
}) {
  const { data } = useLessonsDone();
  if (!data) return null;
  const { lesson, done } = lessonForToday(data, today);
  return (
    <Section
      title="Today's lesson"
      space={list ? 'xl' : 'none'}
      aside={!list && <Button variant="text" label="All lessons" href="/lessons" />}
    >
      <Touchable
        squish
        href={{ pathname: '/lessons/[id]', params: { id: lesson.id } }}
        accessibilityLabel={`${lesson.title}. ${done ? 'Done today' : 'Two minutes'}`}
        baseStyle={styles.lesson}
        hoverStyle={styles.active}
        pressedStyle={styles.active}
      >
        <LessonPicture foods={lesson.foods} size={116} />
        <View style={styles.text}>
          <AppText variant="heading">{lesson.title}</AppText>
          <AppText color="inkSoft">
            {done ? 'Done. The next one comes tomorrow.' : lesson.why}
          </AppText>
        </View>
      </Touchable>
    </Section>
  );
}

const styles = StyleSheet.create({
  lesson: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    borderRadius: radius.card,
  },
  active: { opacity: 0.85 },
  text: { flex: 1, minWidth: 0, gap: 2 },
});
