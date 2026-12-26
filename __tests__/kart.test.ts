import {
  advanceRace,
  bodies,
  changeRacer,
  extras,
  fireBoost,
  firstBuild,
  handlingOf,
  LANES,
  placeOf,
  planTrack,
  readBuild,
  startRace,
  statsOf,
  steer,
  TRACK_LENGTH,
  wheels,
  you,
  type Build,
  type Item,
  type Race,
} from '@/features/games/kart';

/** The same random numbers every time. */
function dice(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state / 2147483648;
  };
}
const builds = Object.keys(bodies).flatMap((body) =>
  Object.keys(wheels).flatMap((wheel) =>
    Object.keys(extras).map((extra) => ({ body, wheels: wheel, extra }) as Build),
  ),
);

function finish(race: Race, play: (race: Race) => Race = (same) => same): Race {
  let now = race;
  for (let step = 0; step < 30 * 90 && you(now).finished === null; step++) {
    now = advanceRace(play(now), 1 / 30);
  }
  return now;
}

/** Someone who looks where they are going. */
function careful(race: Race): Race {
  const me = you(race);
  const ahead = race.items.filter(
    (item) => item.kind !== 'chili' && item.at + 34 > me.at && item.at < me.at + 40,
  );
  const free = (lane: number) => ahead.every((item) => item.lane !== lane);
  if (free(me.lane)) return changeRacer(race, fireBoost);
  const by = [-1, 1].find(
    (step) => free(me.lane + step) && LANES > me.lane + step && me.lane + step >= 0,
  );
  return changeRacer(race, (racer) => steer(racer, (by ?? (me.lane === 0 ? 1 : -1)) as -1 | 1));
}

const alone = (build: Build, items: Item[]) => finish(startRace(build, items));

describe('the kart', () => {
  it('adds up its parts', () => {
    expect(statsOf({ body: 'banana', wheels: 'orange', extra: 'chili' })).toEqual({
      speed: 8,
      pickup: 3,
      grip: 2,
      toughness: 1,
    });
  });

  it('reads back only real parts', () => {
    expect(readBuild(firstBuild)).toEqual(firstBuild);
    expect(readBuild({ ...firstBuild, body: 'toString' })).toBeNull();
    expect(readBuild(null)).toBeNull();
    expect(readBuild('banana')).toBeNull();
  });

  it('makes each part matter on the track', () => {
    const quick = handlingOf({ body: 'banana', wheels: 'orange', extra: 'chili' });
    const tough = handlingOf({ body: 'loaf', wheels: 'cookie', extra: 'pretzel' });
    expect(quick.topSpeed).toBeGreaterThan(tough.topSpeed);
    expect(tough.afterButter).toBeGreaterThan(quick.afterButter);
    expect(tough.inFlour).toBeGreaterThan(quick.inFlour);

    const butter: Item[] = [300, 500, 700].map((at, id) => ({ id, kind: 'butter', at, lane: 1 }));
    const clean = alone({ body: 'banana', wheels: 'orange', extra: 'chili' }, []);
    const loafClean = alone({ body: 'loaf', wheels: 'cookie', extra: 'pretzel' }, []);
    expect(you(clean).finished!).toBeLessThan(you(loafClean).finished!);
    const lost = (build: Build) =>
      you(alone(build, butter)).finished! - you(alone(build, [])).finished!;
    expect(lost({ body: 'loaf', wheels: 'orange', extra: 'pretzel' })).toBeLessThan(
      lost({ body: 'banana', wheels: 'orange', extra: 'chili' }),
    );
  });

  it('never goes past a share of its speed in flour or after butter', () => {
    for (const build of builds) {
      const { inFlour, afterButter } = handlingOf(build);
      expect(inFlour).toBeLessThan(1);
      expect(afterButter).toBeLessThan(1);
    }
  });
});

describe('the track', () => {
  it('always leaves a way through', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const items = planTrack(dice(seed));
      let reachable = [0, 1, 2];
      for (const at of new Set(
        items.filter(({ kind }) => kind !== 'chili').map((item) => item.at),
      )) {
        const blocked = items.filter((item) => item.at === at).map(({ lane }) => lane);
        const free = [0, 1, 2].filter((lane) => !blocked.includes(lane));
        reachable = free.filter((lane) => reachable.some((from) => Math.abs(from - lane) <= 1));
        expect(reachable.length).toBeGreaterThan(0);
      }
    }
  });
});

describe('a race', () => {
  it('stays between the lanes, and does not steer on butter', () => {
    const me = you(startRace(firstBuild, []));
    expect(steer(steer(me, 1), 1).lane).toBe(2);
    expect(steer({ ...me, lane: 0 }, -1).lane).toBe(0);
    expect(steer({ ...me, sliding: 0.2 }, 1).lane).toBe(1);
  });

  it('spends a chili on a boost, once at a time', () => {
    const me = you(startRace(firstBuild, []));
    const fired = fireBoost(me);
    expect(fired.chilies).toBe(0);
    expect(fired.boosting).toBeGreaterThan(0);
    expect(fireBoost({ ...fired, chilies: 1 }).chilies).toBe(1);
    expect(fireBoost({ ...me, chilies: 0 }).boosting).toBe(0);
  });

  it('is short, ends for everyone and has a first, second and third', () => {
    for (const build of builds) {
      const race = finish(startRace(build, planTrack(dice(7))), careful);
      const { finished, at } = you(race);
      expect(at).toBeGreaterThanOrEqual(TRACK_LENGTH);
      expect(finished!).toBeGreaterThan(20);
      expect(finished!).toBeLessThan(50);
    }
    const race = finish(startRace(firstBuild, planTrack(dice(3))), careful);
    expect((['roma', 'you', 'dilly'] as const).map((id) => placeOf(race, id)).sort()).toEqual([
      1, 2, 3,
    ]);
  });

  it('rewards driving well, with any kart, and does not win itself', () => {
    const seeds = Array.from({ length: 14 }, (_, index) => index + 1);
    const wins = (build: Build, play?: (race: Race) => Race) =>
      seeds.filter(
        (seed) => placeOf(finish(startRace(build, planTrack(dice(seed))), play), 'you') === 1,
      ).length / seeds.length;
    const rates = builds.map((build) => wins(build, careful));
    expect(Math.min(...rates)).toBeGreaterThan(0.1);
    expect(wins(firstBuild)).toBe(0);
    const last = seeds.filter(
      (seed) => placeOf(finish(startRace(firstBuild, planTrack(dice(seed)))), 'you') === 3,
    );
    expect(last.length / seeds.length).toBeGreaterThan(0.6);
  });
});
