import {
  addResult,
  advanceRace,
  bodies,
  changeRacer,
  extras,
  fireBoost,
  firstBuild,
  ghostAt,
  handlingOf,
  isHot,
  LANES,
  placeOf,
  planTrack,
  readBuild,
  readRecords,
  standings,
  startRace,
  statsOf,
  steer,
  throwEgg,
  trackIds,
  tracks,
  wheels,
  you,
  type Build,
  type Item,
  type ItemKind,
  type Race,
  type RaceEvent,
} from '@/features/games/kart';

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

const blocks = (item: Item) => ['butter', 'burner', 'flour'].includes(item.kind);

/** Someone who looks where they are going, and uses what they find. */
function careful(race: Race): Race {
  const me = you(race);
  const ahead = race.items.filter(
    (item) => blocks(item) && item.at + 34 > me.at && item.at < me.at + 40,
  );
  const free = (lane: number) => ahead.every((item) => item.lane !== lane);
  if (free(me.lane)) {
    const armed = race.racers.some(
      (other) => other.id !== 'you' && other.lane === me.lane && other.at > me.at + 10,
    );
    return changeRacer(armed ? throwEgg(race, 'you') : race, fireBoost);
  }
  const by = [-1, 1].find(
    (step) => me.lane + step >= 0 && me.lane + step < LANES && free(me.lane + step),
  );
  return changeRacer(race, (racer) => steer(racer, (by ?? (me.lane === 0 ? 1 : -1)) as -1 | 1));
}

const alone = (build: Build, items: Item[]) => {
  const race = startRace(build, 'breakfast', items);
  return finish({ ...race, racers: [you(race)] });
};
const row = (kind: ItemKind, ...places: number[]): Item[] =>
  places.map((at, id) => ({ id, kind, at, lane: 1 }));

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
    expect(tough.afterCrash).toBeGreaterThan(quick.afterCrash);
    expect(tough.inFlour).toBeGreaterThan(quick.inFlour);

    const lost = (build: Build) =>
      you(alone(build, row('butter', 300, 500, 700))).finished! - you(alone(build, [])).finished!;
    expect(lost({ body: 'loaf', wheels: 'orange', extra: 'pretzel' })).toBeLessThan(
      lost({ body: 'banana', wheels: 'orange', extra: 'chili' }),
    );
  });

  it('never gets faster in flour or after a crash', () => {
    for (const build of builds) {
      const { inFlour, afterCrash } = handlingOf(build);
      expect(inFlour).toBeLessThan(1);
      expect(afterCrash).toBeLessThan(1);
    }
  });
});

describe('the tracks', () => {
  it.each(trackIds)('%s always leaves a way through', (id) => {
    const items = planTrack(tracks[id]);
    let reachable = [0, 1, 2];
    for (const at of new Set(items.filter(blocks).map((item) => item.at))) {
      const blocked = items.filter((item) => blocks(item) && item.at === at);
      const free = [0, 1, 2].filter((lane) => blocked.every((item) => item.lane !== lane));
      reachable = free.filter((lane) => reachable.some((from) => Math.abs(from - lane) <= 1));
      expect(reachable.length).toBeGreaterThan(0);
    }
  });

  it.each(trackIds)('%s is the same every time and has something of everything', (id) => {
    const items = planTrack(tracks[id]);
    expect(planTrack(tracks[id])).toEqual(items);
    const kinds = new Set(items.map(({ kind }) => kind));
    for (const kind of [...tracks[id].hazards, 'berry', 'bag', 'board', 'chili']) {
      expect(kinds).toContain(kind);
    }
  });
});

describe('what lies on a track', () => {
  const eventsOf = (race: Race) => {
    const events: RaceEvent[] = [];
    let now = { ...race, racers: [you(race)] };
    for (let step = 0; step < 30 * 12; step++) {
      now = advanceRace(now, 1 / 30);
      events.push(...now.events);
    }
    return { events, me: you(now) };
  };

  it('jumps off a cutting board, over the butter behind it', () => {
    const board: Item = { id: 9, kind: 'board', at: 280, lane: 1 };
    expect(eventsOf(startRace(firstBuild, 'breakfast', row('butter', 297))).me.crashes).toBe(1);
    const jumped = eventsOf(startRace(firstBuild, 'breakfast', [board, ...row('butter', 297)]));
    expect(jumped.me.crashes).toBe(0);
    expect(jumped.events).toContainEqual({ type: 'jump', by: 'you' });
  });

  it('gets faster with blueberries and drops some in a crash', () => {
    const berries = row('berry', 100, 110, 120, 130);
    const race = (items: Item[]) => you(alone(firstBuild, items));
    expect(race(berries).finished!).toBeLessThan(race([]).finished!);
    expect(race(berries).berries).toBe(4);
    expect(race([...berries, { id: 9, kind: 'butter', at: 300, lane: 1 }]).berries).toBe(1);
  });

  it('is saved once by a pot lid', () => {
    const race = startRace(firstBuild, 'breakfast', row('butter', 200, 300));
    const { me } = eventsOf(changeRacer(race, (racer) => ({ ...racer, lid: true })));
    expect(me).toMatchObject({ crashes: 1, lid: false });
  });

  it('only burns on a burner that is on', () => {
    const burner: Item = { id: 0, kind: 'burner', at: 200, lane: 1 };
    const cross = (time: number) => {
      const race = startRace(firstBuild, 'stove', [burner]);
      const me = { ...you(race), at: 199, speed: 45 };
      return you(advanceRace({ ...race, time, racers: [me] }, 1 / 20)).crashes;
    };
    const times = Array.from({ length: 40 }, (_, step) => step / 10);
    for (const time of times) expect(cross(time)).toBe(isHot(burner, time) ? 1 : 0);
    expect(new Set(times.map(cross)).size).toBe(2);
  });

  it('is slippery on ice', () => {
    const race = startRace(firstBuild, 'freezer', row('ice', 0));
    const turned = (items: Item[]) =>
      you(
        advanceRace({ ...race, items, racers: [{ ...you(race), at: 5, speed: 40, lane: 2 }] }, 0.1),
      ).y;
    expect(turned(race.items)).toBeLessThan(turned([]));
  });
});

describe('eggs', () => {
  const pair = (gap: number, lid = false): Race => {
    const race = startRace(firstBuild, 'breakfast', []);
    const roma = race.racers.find(({ id }) => id === 'roma')!;
    return {
      ...race,
      racers: [
        { ...you(race), eggs: 1, speed: 40 },
        { ...roma, lane: 1, y: 1, at: gap, speed: 40, lid },
      ],
    };
  };
  const after = (race: Race, seconds: number) => {
    let now = race;
    const events: RaceEvent[] = [];
    for (let step = 0; step < seconds * 30; step++) {
      now = advanceRace(now, 1 / 30);
      events.push(...now.events);
    }
    return { now, events };
  };

  it('hit the first one ahead in the lane, and are used up', () => {
    const thrown = throwEgg(pair(40), 'you');
    expect(you(thrown).eggs).toBe(0);
    expect(throwEgg(thrown, 'you')).toBe(thrown);
    const { now, events } = after(thrown, 2);
    expect(events).toContainEqual({ type: 'hit', by: 'you', whom: 'roma' });
    expect(now.eggs).toHaveLength(0);
  });

  it('bounce off a pot lid, and miss in another lane', () => {
    const lid = after(throwEgg(pair(40, true), 'you'), 2);
    expect(lid.now.racers.find(({ id }) => id === 'roma')!.crashes).toBe(0);
    const race = pair(40);
    const moved = {
      ...race,
      racers: race.racers.map((racer) =>
        racer.id === 'roma' ? { ...racer, lane: 0, y: 0 } : racer,
      ),
    };
    expect(after(throwEgg(moved, 'you'), 4).events.some(({ type }) => type === 'hit')).toBe(false);
  });

  it('leave time to get out of the way when one comes from behind', () => {
    // From as near as the others throw.
    const { lanesPerSecond } = handlingOf({ body: 'banana', wheels: 'orange', extra: 'chili' });
    expect((14 - 8) / (92 - 45)).toBeLessThan(0.55 / lanesPerSecond);
  });
});

describe('a race', () => {
  it('stays between the lanes, and does not steer in a crash', () => {
    const me = you(startRace(firstBuild));
    expect(steer(steer(me, 1), 1).lane).toBe(2);
    expect(steer({ ...me, lane: 0 }, -1).lane).toBe(0);
    expect(steer({ ...me, sliding: 0.2 }, 1).lane).toBe(1);
  });

  it('spends a chili on a boost, once at a time', () => {
    const me = you(startRace(firstBuild));
    const fired = fireBoost(me);
    expect(fired.chilies).toBe(0);
    expect(fired.boosting).toBeGreaterThan(0);
    expect(fireBoost({ ...fired, chilies: 1 }).chilies).toBe(1);
    expect(fireBoost({ ...me, chilies: 0 }).boosting).toBe(0);
  });

  it.each(trackIds)('on %s is short and rewards driving well, with any kart', (track) => {
    const ends = builds
      .filter((_, index) => index % 5 === 0)
      .map((build) => finish(startRace(build, track), careful));
    for (const race of ends) {
      expect(you(race).finished!).toBeGreaterThan(20);
      expect(you(race).finished!).toBeLessThan(55);
    }
    const places = ends.map((race) => placeOf(race, 'you'));
    expect(places.filter((place) => place === 1).length / places.length).toBeGreaterThan(0.3);
    // Nobody wins by doing nothing.
    expect(placeOf(finish(startRace(firstBuild, track)), 'you')).toBeGreaterThan(3);
  });

  it('has a place for everyone', () => {
    const race = finish(startRace(firstBuild), careful);
    expect(standings(race).map(({ id }) => placeOf(race, id))).toEqual([1, 2, 3, 4, 5]);
  });
});

describe('records', () => {
  const run = (seconds: number, place: number) => ({
    seconds,
    place,
    build: firstBuild,
    ghost: [
      [0, 1],
      [4, 2],
    ] as [number, number][],
  });

  it('keep the best time and the best place, also from different races', () => {
    const first = addResult({}, 'stove', run(40, 1));
    expect(addResult(first, 'stove', run(38, 2)).stove).toMatchObject({ seconds: 38, place: 1 });
    expect(addResult(first, 'stove', run(42, 1)).stove).toMatchObject({ seconds: 40, place: 1 });
    expect(addResult(first, 'freezer', run(50, 3)).stove).toEqual(first.stove);
  });

  it('read back only what can be a record', () => {
    const kept = JSON.parse(JSON.stringify({ stove: run(40, 1), freezer: run(-1, 1), other: 1 }));
    expect(readRecords(kept)).toEqual({ stove: run(40, 1) });
    expect(readRecords({ stove: { ...run(40, 1), ghost: [['a']] } }).stove!.ghost).toEqual([]);
    expect(readRecords(null)).toEqual({});
    expect(readRecords({ stove: null })).toEqual({});
  });

  it('show where the ghost was in between', () => {
    expect(ghostAt(run(1, 1).ghost, 0.05)).toEqual({ at: 2, y: 1.5 });
    expect(ghostAt(run(1, 1).ghost, 3)).toBeNull();
  });
});
