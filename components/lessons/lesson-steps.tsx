import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { lessonPictures } from '@/constants/lesson-pictures';
import type { Lesson } from '@/constants/lessons';
import { colors, radius, spacing } from '@/constants/theme';
import { useBreakpoint, type Breakpoint } from '@/hooks/use-breakpoint';

/** Three beside each other on a computer, except four: they make two full lines of two. */
const columnsOn = (breakpoint: Breakpoint, steps: number) =>
  breakpoint === 'mobile' ? 1 : breakpoint === 'tablet' || steps === 4 ? 2 : 3;

/** What to do, one step after the other, each with a drawing of how it looks. */
export function LessonSteps({
  lesson,
  children,
}: {
  lesson: Lesson;
  /** Takes the free place at the end, or a line of its own. */ children: ReactNode;
}) {
  const columns = columnsOn(useBreakpoint(), lesson.steps.length);
  const width = `${100 / columns}%` as const;
  const fills = lesson.steps.length % columns !== 0;
  const pictures = lessonPictures[lesson.id];
  return (
    <View role="list" aria-label="How to do it" style={styles.steps}>
      {lesson.steps.map(({ title, text }, index) => {
        const picture = pictures?.[index];
        return (
          <View key={title} role="listitem" style={[styles.step, { width }]}>
            {picture && (
              <Image
                source={picture.image}
                accessibilityLabel={picture.shows}
                contentFit="cover"
                style={styles.picture}
              />
            )}
            <View style={styles.words}>
              <View style={styles.number}>
                <AppText variant="button" color="night">
                  {index + 1}
                </AppText>
              </View>
              <View style={styles.text}>
                <AppText variant="heading" headingLevel={3}>
                  {title}
                </AppText>
                <AppText>{text}</AppText>
              </View>
            </View>
          </View>
        );
      })}
      <View role="listitem" style={[styles.step, { width: fills ? width : '100%' }]}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  steps: {
    marginTop: spacing.md,
    marginHorizontal: -spacing.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: spacing.xxl,
  },
  step: { paddingHorizontal: spacing.md, gap: spacing.md },
  picture: { width: '100%', aspectRatio: 1.6, borderRadius: radius.card },
  words: { flexDirection: 'row', gap: spacing.md },
  number: {
    minWidth: 32,
    height: 32,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.orange,
  },
  text: { flex: 1, minWidth: 0, gap: spacing.xs },
});
