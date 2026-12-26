import { cookbook } from '@/constants/cookbook';
import { lessons, lessonTopics, type Lesson, type LessonTopic } from '@/constants/lessons';
import { cookbookId } from '@/features/recipes/cookbook';
import type { LessonDone } from '@/services/lessons';
import { daysBetween, type DateKey } from '@/utils/dates';

export const findLesson = (id: string): Lesson | null =>
  lessons.find((lesson) => lesson.id === id) ?? null;

/**
 * The lesson for today: the one finished today, or the next one that isn't done. Someone who missed a
 * week goes on where they stopped. After the last one they come round again, a new one each day.
 */
export function lessonForToday(
  done: readonly LessonDone[],
  today: DateKey,
): { lesson: Lesson; done: boolean } {
  const finished = new Set(done.map(({ lesson }) => lesson));
  const now = lessons.find((lesson) =>
    done.some((entry) => entry.lesson === lesson.id && entry.done_on === today),
  );
  if (now) return { lesson: now, done: true };
  const next = lessons.find((lesson) => !finished.has(lesson.id));
  if (next) return { lesson: next, done: false };
  const turn = Math.abs(daysBetween('2026-01-01', today)) % lessons.length;
  return { lesson: lessons[turn]!, done: false };
}

export type TopicProgress = { topic: LessonTopic; label: string; lessons: Lesson[]; done: number };

/** The lessons by topic, in the order the topics are taught. */
export function byTopic(done: readonly LessonDone[]): TopicProgress[] {
  const finished = new Set(done.map(({ lesson }) => lesson));
  return (Object.keys(lessonTopics) as LessonTopic[]).map((topic) => {
    const inTopic = lessons.filter((lesson) => lesson.topic === topic);
    return {
      topic,
      label: lessonTopics[topic],
      lessons: inTopic,
      done: inTopic.filter((lesson) => finished.has(lesson.id)).length,
    };
  });
}

/** How many lessons that still exist were finished. */
export const countDone = (done: readonly LessonDone[]) =>
  done.filter(({ lesson }) => findLesson(lesson)).length;

/** Dishes to practise a lesson with, by their place in this person's cookbook. */
export const practiceFor = (lesson: Lesson, userId: string) =>
  lesson.recipes.flatMap((slug) => {
    const recipe = cookbook.find((entry) => entry.slug === slug);
    return recipe ? [{ id: cookbookId(userId, slug), title: recipe.title }] : [];
  });
