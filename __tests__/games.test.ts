import { foodFaces } from '@/constants/food-faces';
import {
  advance,
  FIELD,
  isOver,
  planDrops,
  powerSeconds,
  ROUND_SECONDS,
  RUSH_AT,
  SCORE_LIMIT,
  startRound,
  timesFor,
  type Drop,
  type RoundEvent,
} from '@/features/games/fridge-catch';
import { boardEnds, earnedGifts, howToGet } from '@/features/games/gifts';
import { seasonOf, seasons } from '@/features/games/seasons';

/** The same numbers every time, so a failing round can be repeated. */
function numbers(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

const seeds = Array.from({ length: 200 }, (_, index) => index * 7919 + 1);
const rounds = seeds.map((seed) => planDrops(seasons.winter, numbers(seed)));

/** Plays a round by always going to the next food that is worth having. */
function play(drops: Drop[], steering: 'keys' | 'pointer') {
  const round = startRound(drops);
  const events: RoundEvent[] = [];
  while (!isOver(round)) {
    const next = [...round.falling, ...round.coming].find(
      (item) => item.kind !== 'moldy' && !('missed' in item && item.missed),
    );
    events.push(...advance(round, 1 / 60, { to: next?.x ?? round.x, with: steering }));
  }
  return { round, events };
}

describe('what falls', () => {
  it('stays on the field, and has all landed when the time is up', () => {
    for (const drop of rounds.flat()) {
      expect(drop.x).toBeGreaterThan(20);
      expect(drop.x).toBeLessThan(FIELD.width - 20);
      expect(drop.at + drop.fall).toBeLessThan(ROUND_SECONDS);
    }
  });

  it('starts kindly, and never drops mold twice in a row', () => {
    for (const drops of rounds) {
      expect(drops.slice(0, 3).every(({ kind }) => kind !== 'moldy')).toBe(true);
      drops.forEach((drop, index) => {
        if (drop.kind === 'moldy') expect(drops[index + 1]?.kind).not.toBe('moldy');
      });
      expect(drops.filter(({ kind }) => kind === 'treat').length).toBeGreaterThanOrEqual(3);
      expect(drops.some(({ kind }) => kind === 'moldy')).toBe(true);
    }
  });

  it('brings each help once, and ends in a rush without mold', () => {
    for (const drops of rounds) {
      const powers = drops.filter(({ kind }) => kind === 'power').map(({ food }) => food);
      expect([...powers].sort()).toEqual(['honey', 'ice', 'mitt']);
      const rush = drops.filter(({ at }) => at >= RUSH_AT);
      expect(rush.length).toBeGreaterThan(10);
      expect(rush.every(({ kind }) => kind !== 'moldy')).toBe(true);
    }
  });

  it('can be caught completely, also with the arrow keys', () => {
    for (const drops of rounds) {
      const { round, events } = play(drops, 'keys');
      const count = (...kinds: Drop['kind'][]) =>
        drops.filter(({ kind }) => kinds.includes(kind)).length;
      expect(round.caught).toBe(count('fresh', 'treat'));
      expect(events.filter(({ type }) => type === 'power')).toHaveLength(count('power'));
    }
  });

  it('never brings more points than the database accepts', () => {
    const best = Math.max(...rounds.map((drops) => play(drops, 'pointer').round.score));
    expect(best).toBeGreaterThan(500);
    expect(best).toBeLessThan(SCORE_LIMIT * 0.85);
  });
});

describe('the rules', () => {
  const drop = (id: number, kind: Drop['kind'], x: number): Drop =>
    ({ id, kind, x, at: id * 0.6, fall: 1, sway: 0, food: 'carrot' }) as Drop;
  const run = (drops: Drop[], to: number) => {
    const round = startRound(drops);
    const events: RoundEvent[] = [];
    while (!isOver(round)) events.push(...advance(round, 0.02, { to, with: 'pointer' }));
    return { round, events };
  };

  it('counts food near the basket, and more after eight in a row', () => {
    const { round } = run(
      Array.from({ length: 8 }, (_, id) => drop(id, 'fresh', 220)),
      180,
    );
    expect(round.score).toBe(7 * 10 + 20);
    expect([0, 7, 8, 16, 99].map(timesFor)).toEqual([1, 1, 2, 3, 3]);
  });

  it('gives extra for the middle of the basket', () => {
    expect(run([drop(0, 'fresh', 190)], 180).round).toMatchObject({ score: 20, perfect: 1 });
    expect(run([drop(0, 'fresh', 200)], 180).round).toMatchObject({ score: 10, perfect: 0 });
  });

  const help = (food: 'honey' | 'ice' | 'mitt') => ({ ...drop(0, 'power', 180), food }) as Drop;

  it('pulls good food in with honey, and leaves mold where it is', () => {
    const far = [drop(1, 'fresh', 270), drop(2, 'moldy', 270)];
    expect(run([drop(0, 'fresh', 200), ...far], 180).round.caught).toBe(1);
    const { round, events } = run([help('honey'), ...far], 180);
    expect(round.caught).toBe(1);
    expect(events.some(({ type }) => type === 'moldy')).toBe(false);
  });

  it('bats mold away with the mitt, until it wears off', () => {
    const late = { ...drop(2, 'moldy', 180), at: powerSeconds.mitt + 4 };
    const { events } = run([help('mitt'), drop(1, 'moldy', 180), late], 180);
    expect(events.map(({ type }) => type)).toEqual(['power', 'batted', 'moldy', 'rush']);
  });

  it('slows the clock with ice, but not the chef', () => {
    const slow = startRound([]);
    slow.powers.ice = 5;
    const usual = startRound([]);
    for (const round of [slow, usual]) advance(round, 0.1, { to: 300, with: 'keys' });
    expect(slow.time).toBeLessThan(usual.time);
    expect(slow.x).toBe(usual.x);
  });

  it('says once when the rush starts', () => {
    expect(run([], 180).events).toEqual([{ type: 'rush' }]);
  });

  it('ends the row at a miss, without taking points', () => {
    const { round, events } = run([drop(0, 'fresh', 200), drop(1, 'treat', 320)], 180);
    expect(events.map(({ type }) => type)).toEqual(['caught', 'missed', 'rush']);
    expect(round).toMatchObject({ score: 10, streak: 0 });
  });

  it('takes points for mold, never below zero, and lets it brush the edge', () => {
    expect(run([drop(0, 'moldy', 180)], 180).round.score).toBe(0);
    expect(run([drop(0, 'treat', 200), drop(1, 'moldy', 180)], 180).round.score).toBe(10);
    expect(run([drop(0, 'fresh', 200), drop(1, 'moldy', 225)], 180).round.score).toBe(10);
  });
});

describe('seasons and gifts', () => {
  it('has a face for every food that falls, and a season for every day', () => {
    for (const { foods } of Object.values(seasons)) {
      for (const food of foods) expect(foodFaces[food]).toBeDefined();
    }
    expect(seasonOf('2027-01-15').id).toBe('winter');
    expect(seasonOf('2027-07-04').id).toBe('winter');
  });

  it('says how to get a gift, and which are earned', () => {
    const gift = { id: 'penguin', kind: 'decoration', season: 'winter', owned: false } as const;
    expect(howToGet({ deeds: null, done: null })).toBe('Daily gift');
    expect(howToGet({ deeds: 5, done: 2 })).toBe('2 of 5');
    expect(earnedGifts([{ ...gift, deeds: 5, done: 5 }])).toHaveLength(1);
    expect(earnedGifts([{ ...gift, deeds: 5, done: 4 }])).toHaveLength(0);
    expect(earnedGifts([{ ...gift, deeds: 5, done: 5, owned: true }])).toHaveLength(0);
    expect(earnedGifts([{ ...gift, deeds: null, done: null }])).toHaveLength(0);
  });

  it('names the day the board starts over', () => {
    expect(boardEnds('2026-12-28T00:00:00+00:00')).toMatch(/^(Sunday|Monday) at \d+/);
  });
});
