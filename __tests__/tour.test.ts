import { chapters, isComingSoon } from '@/features/tour/chapters';

const chapter = (id: string) => chapters.find((one) => one.id === id)!;

it('is about a minute and a half long, as it says itself', () => {
  const total = chapters.reduce((sum, { ms }) => sum + ms, 0);
  expect(total).toBeGreaterThan(80_000);
  expect(total).toBeLessThanOrEqual(95_000);
});

it('leaves time to read each text', () => {
  for (const { title, text, ms } of chapters) {
    const words = `${title} ${text}`.split(' ').length;
    // 200 words a minute is an easy pace.
    expect({ title, enough: ms >= (words / 200) * 60_000 }).toEqual({ title, enough: true });
  }
});

it('never marks something that works without AI as coming soon', () => {
  for (const id of ['add', 'kitchen', 'streak', 'shopping', 'game', 'yours']) {
    expect(isComingSoon(chapter(id))).toBe(false);
  }
});

it('knows that recipes, and all that is made of them, wait for AI', () => {
  expect(chapters.filter((one) => one.needsAi).map((one) => one.id)).toEqual([
    'recipes',
    'week',
    'cooking',
    'insights',
  ]);
});
