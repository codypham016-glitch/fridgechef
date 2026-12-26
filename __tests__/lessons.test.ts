import { cookbook } from '@/constants/cookbook';
import { lessonPictures } from '@/constants/lesson-pictures';
import { lessons } from '@/constants/lessons';
import { findDrawing } from '@/features/inventory/food-picture';
import { byTopic, lessonForToday, practiceFor } from '@/features/lessons/lessons';

const done = (count: number, done_on = '2026-12-01') =>
  lessons.slice(0, count).map(({ id }) => ({ lesson: id, done_on }));

it('has lessons that are complete', () => {
  expect(new Set(lessons.map(({ id }) => id)).size).toBe(lessons.length);
  const slugs = new Set(cookbook.map(({ slug }) => slug));
  for (const lesson of lessons) {
    expect(lesson.id).toMatch(/^[a-z0-9-]{1,60}$/);
    expect(lesson.steps.length).toBeGreaterThan(2);
    expect(lesson.answers[lesson.right]).toBeDefined();
    expect(lesson.recipes.filter((slug) => !slugs.has(slug))).toEqual([]);
    expect(lesson.foods.filter((food) => !findDrawing(food))).toEqual([]);
  }
});

it('has a picture for every step, and none left over', () => {
  expect(Object.keys(lessonPictures).sort()).toEqual(lessons.map(({ id }) => id).sort());
  for (const lesson of lessons) {
    expect([lesson.id, lessonPictures[lesson.id]?.length]).toEqual([
      lesson.id,
      lesson.steps.length,
    ]);
    expect(new Set(lesson.steps.map(({ title }) => title)).size).toBe(lesson.steps.length);
  }
});

it('teaches one lesson a day, and goes on after a break', () => {
  expect(lessonForToday([], '2026-12-26').lesson).toBe(lessons[0]);
  expect(lessonForToday(done(3), '2026-12-26')).toEqual({ lesson: lessons[3], done: false });
  // Done today: it stays today's lesson until tomorrow.
  const today = [...done(3), { lesson: lessons[3]!.id, done_on: '2026-12-26' }];
  expect(lessonForToday(today, '2026-12-26')).toEqual({ lesson: lessons[3], done: true });
  expect(lessonForToday(today, '2026-12-27').lesson).toBe(lessons[4]);
});

it('starts again after the last one, with a different lesson every day', () => {
  const all = done(lessons.length);
  const first = lessonForToday(all, '2026-12-26').lesson;
  expect(lessonForToday(all, '2026-12-27').lesson).not.toBe(first);
});

it('counts by topic and links to real recipes', () => {
  const topics = byTopic(done(2));
  expect(topics.reduce((sum, topic) => sum + topic.lessons.length, 0)).toBe(lessons.length);
  expect(topics.reduce((sum, topic) => sum + topic.done, 0)).toBe(2);
  expect(practiceFor(lessons[0]!, 'user')).toHaveLength(2);
});
