/** The rules of Produce Kart, without any drawing. Distances are in units of the track, times in seconds. */
export const LANES = 3;
export const MOST_CHILIES = 3;
export const MOST_EGGS = 2;
/** Every blueberry on board makes a kart a little faster, up to this many. */
export const MOST_BERRIES = 10;
const BERRY_SPEED = 0.008;
/** How many fly off in a crash. */
const LOST_BERRIES = 3;
/** How long a jump off a cutting board takes. */
export const JUMP_SECONDS = 0.85;
/** The most a part can bring a stat to, for the bars in the garage. */
export const BEST_STAT = 8;

export const stats = ['speed', 'pickup', 'grip', 'toughness'] as const;
export type Stat = (typeof stats)[number];
type Stats = Record<Stat, number>;

type Part = {
  name: string;
  /** What it is good for, in a few words. */
  about: string;
} & Partial<Stats>;

export const bodies = {
  banana: {
    name: 'Banana',
    about: 'Fast, but bruises easily',
    speed: 5,
    pickup: 3,
    grip: 2,
    toughness: 1,
  },
  eggplant: {
    name: 'Eggplant',
    about: 'Good at everything',
    speed: 3,
    pickup: 3,
    grip: 3,
    toughness: 3,
  },
  loaf: {
    name: 'Bread loaf',
    about: 'Shrugs off a crash',
    speed: 2,
    pickup: 3,
    grip: 3,
    toughness: 5,
  },
  melon: {
    name: 'Watermelon',
    about: 'Slow to start, hard to stop',
    speed: 4,
    pickup: 1,
    grip: 3,
    toughness: 4,
  },
} as const satisfies Record<string, Part>;

export const wheels = {
  orange: { name: 'Orange slices', about: 'More speed', speed: 2 },
  donut: { name: 'Donuts', about: 'Quicker away', pickup: 2 },
  cookie: { name: 'Cookies', about: 'More grip in flour', grip: 2 },
  onion: { name: 'Onion rings', about: 'A bit of grip and pickup', pickup: 1, grip: 1 },
} as const satisfies Record<string, Part>;

export const extras = {
  chili: { name: 'Chili rocket', about: 'Short, strong boosts', speed: 1 },
  soda: { name: 'Soda tank', about: 'Long, gentle boosts', pickup: 1 },
  lettuce: { name: 'Lettuce wing', about: 'Holds the road', grip: 2 },
  pretzel: { name: 'Pretzel bumper', about: 'Loses less in a crash', toughness: 2 },
} as const satisfies Record<string, Part>;

export type Build = {
  body: keyof typeof bodies;
  wheels: keyof typeof wheels;
  extra: keyof typeof extras;
};

export const firstBuild: Build = { body: 'eggplant', wheels: 'orange', extra: 'chili' };

/** Whatever was kept on the device, or null when it isn't a kart. */
export function readBuild(kept: unknown): Build | null {
  if (typeof kept !== 'object' || kept === null) return null;
  const { body, wheels: wheel, extra } = kept as Record<string, unknown>;
  const isPart = (parts: object, id: unknown) => typeof id === 'string' && Object.hasOwn(parts, id);
  return isPart(bodies, body) && isPart(wheels, wheel) && isPart(extras, extra)
    ? ({ body, wheels: wheel, extra } as Build)
    : null;
}

export function statsOf(build: Build): Stats {
  const parts: Partial<Stats>[] = [bodies[build.body], wheels[build.wheels], extras[build.extra]];
  return Object.fromEntries(
    stats.map((stat) => [stat, parts.reduce((sum, part) => sum + (part[stat] ?? 0), 0)]),
  ) as Stats;
}

/** What the parts do on the track. */
export function handlingOf(build: Build) {
  const { speed, pickup, grip, toughness } = statsOf(build);
  const boost =
    build.extra === 'chili'
      ? { times: 1.48, seconds: 1.3 }
      : build.extra === 'soda'
        ? { times: 1.28, seconds: 2.5 }
        : { times: 1.34, seconds: 1.5 };
  return {
    topSpeed: 40 + speed * 0.6,
    gains: 8 + pickup * 4,
    /** Share of the top speed that is left in flour. */
    inFlour: 0.42 + grip * 0.07,
    lanesPerSecond: 3.4 + grip * 0.45,
    /** Share of the speed that is left after a crash: butter, a hot burner or an egg. */
    afterCrash: 0.16 + toughness * 0.095,
    boost,
  };
}

/** What lies on a track. The first four are in the way, the others help. */
export type ItemKind = 'butter' | 'burner' | 'flour' | 'ice' | 'chili' | 'berry' | 'bag' | 'board';
export type Item = {
  id: number;
  kind: ItemKind;
  at: number;
  lane: number;
  /** Hangs in the air, for who jumps. */
  high?: boolean;
};

/** What has a length on the track. The rest is a point. */
export const lengths: Partial<Record<ItemKind, number>> = { flour: 34, ice: 40, burner: 16 };
const inTheWay = (kind: ItemKind) => kind === 'butter' || kind === 'burner' || kind === 'flour';

const BURNER_PERIOD = 2.6;
/** Burners go on and off, each at its own moment. A quick look tells if it is safe to cross. */
export const isHot = (item: Item, time: number) =>
  (time / BURNER_PERIOD + (item.id % 5) / 5) % 1 < 0.55;

export type TrackId = 'breakfast' | 'freezer' | 'stove';
export type Track = {
  name: string;
  about: string;
  length: number;
  /** The same number always lays out the same track, so it can be learned. */
  seed: number;
  /** What can be in the way. Listed twice is twice as common. */
  hazards: readonly ItemKind[];
  /** How often a row blocks two lanes instead of one. */
  crowded: number;
  /** How fast the others are. Below 1 they take it easy. */
  rivals: number;
};

export const tracks: Record<TrackId, Track> = {
  breakfast: {
    name: 'Breakfast counter',
    about: 'Butter, flour and a first jump',
    length: 1400,
    seed: 42,
    hazards: ['butter', 'flour'],
    crowded: 0.4,
    rivals: 0.98,
  },
  freezer: {
    name: 'Freezer run',
    about: 'Ice is fast, but hard to steer on',
    length: 1550,
    seed: 23,
    hazards: ['ice', 'ice', 'butter', 'flour'],
    crowded: 0.45,
    rivals: 0.985,
  },
  stove: {
    name: 'Hot stove',
    about: 'Cross the burners when they are off',
    length: 1650,
    seed: 5,
    hazards: ['burner', 'burner', 'butter'],
    crowded: 0.6,
    rivals: 1.02,
  },
};
export const trackIds = Object.keys(tracks) as TrackId[];

const pick = <T>(list: readonly T[], random: () => number): T =>
  list[Math.min(list.length - 1, Math.floor(random() * list.length))]!;

/** The same random numbers for the same seed. */
function dice(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state / 2147483648;
  };
}

/** Where rows lie, apart from each other. */
const ROW = 50;

/**
 * Lays out a track. Every row leaves a lane free that can be reached from the free one before it, and
 * blueberries show the way there.
 */
export function planTrack({ length, seed, hazards, crowded }: Track): Item[] {
  const random = dice(seed);
  const items: Item[] = [];
  const put = (kind: ItemKind, at: number, lane: number, high = false) =>
    items.push({ id: items.length, kind, at, lane, ...(high && { high }) });
  let free = 1;
  for (let at = 80, row = 1; at < length - 70; at += ROW + random() * 12, row++) {
    if (row % 6 === 3) {
      // A row of lunch bags, with room for everyone to get one.
      for (let lane = 0; lane < LANES; lane++) put('bag', at, lane);
      continue;
    }
    free = pick(
      [0, 1, 2].filter((lane) => Math.abs(lane - free) <= 1),
      random,
    );
    const others = [0, 1, 2].filter((lane) => lane !== free);
    if (row % 6 === 5) {
      // A cutting board to jump off, over what lies behind it. Berries hang in the air.
      const lane = pick(others, random);
      put('board', at - 4, lane);
      for (const ahead of [12, 18, 24]) put('berry', at + ahead, lane, true);
      put('butter', at + 13, lane);
      continue;
    }
    for (const lane of random() < crowded ? others : [pick(others, random)]) {
      put(pick(hazards, random), at, lane);
    }
    if (random() < 0.3) put('chili', at + 24, free);
    else for (const ahead of [2, 8, 14, 20]) put('berry', at + ahead, free);
  }
  return items;
}

export type RacerId = 'you' | 'roma' | 'dilly' | 'pepper' | 'muffin';
export type Racer = {
  id: RacerId;
  build: Build;
  at: number;
  speed: number;
  /** Where it is headed, and where it is: 1.5 is halfway between two lanes. */
  lane: number;
  y: number;
  chilies: number;
  eggs: number;
  berries: number;
  /** A pot lid over the kart takes the next hit. */
  lid: boolean;
  boosting: number;
  sliding: number;
  /** Seconds left in the air. */
  air: number;
  /** What this racer took or ran into. The others can still have it. */
  taken: number[];
  crashes: number;
  /** When it crossed the line. */
  finished: number | null;
};

export type Egg = { id: number; by: RacerId; at: number; lane: number; flown: number };

export type RaceEvent =
  | { type: 'berry' | 'chili' | 'egg' | 'lid' | 'jump' | 'boost' | 'throw' | 'saved'; by: RacerId }
  | { type: 'crash'; by: RacerId; on: 'butter' | 'burner' | 'egg' }
  | { type: 'hit'; by: RacerId; whom: RacerId };

export type Race = {
  track: TrackId;
  time: number;
  items: Item[];
  racers: Racer[];
  eggs: Egg[];
  thrown: number;
  /** What happened in the last step. */
  events: RaceEvent[];
};

const onGrid = (id: RacerId, build: Build, lane: number, at: number): Racer => ({
  id,
  build,
  at,
  speed: 0,
  lane,
  y: lane,
  chilies: 1,
  eggs: 0,
  berries: 0,
  lid: false,
  boosting: 0,
  sliding: 0,
  air: 0,
  taken: [],
  crashes: 0,
  finished: null,
});

export const rivalBuilds: Record<Exclude<RacerId, 'you'>, Build> = {
  roma: { body: 'banana', wheels: 'donut', extra: 'chili' },
  dilly: { body: 'melon', wheels: 'cookie', extra: 'soda' },
  pepper: { body: 'eggplant', wheels: 'onion', extra: 'lettuce' },
  muffin: { body: 'loaf', wheels: 'orange', extra: 'pretzel' },
};

/** You start at the back, so there is someone to overtake right away. */
export function startRace(
  build: Build,
  track: TrackId = 'breakfast',
  items = planTrack(tracks[track]),
): Race {
  return {
    track,
    time: 0,
    items,
    racers: [
      onGrid('roma', rivalBuilds.roma, 0, 26),
      onGrid('dilly', rivalBuilds.dilly, 2, 26),
      onGrid('pepper', rivalBuilds.pepper, 1, 14),
      onGrid('muffin', rivalBuilds.muffin, 2, 2),
      onGrid('you', build, 1, 0),
    ],
    eggs: [],
    thrown: 0,
    events: [],
  };
}

export function steer(racer: Racer, by: number): Racer {
  // A crash means no steering for a moment.
  if (racer.sliding > 0) return racer;
  return { ...racer, lane: Math.min(LANES - 1, Math.max(0, racer.lane + by)) };
}

export function fireBoost(racer: Racer): Racer {
  if (racer.chilies === 0 || racer.boosting > 0 || racer.sliding > 0) return racer;
  return {
    ...racer,
    chilies: racer.chilies - 1,
    boosting: handlingOf(racer.build).boost.seconds,
  };
}

/** Throws an egg down the lane. It hits the first one ahead. */
export function throwEgg(race: Race, id: RacerId): Race {
  const racer = race.racers.find((one) => one.id === id)!;
  if (racer.eggs === 0 || racer.sliding > 0 || racer.finished !== null) return race;
  return {
    ...race,
    thrown: race.thrown + 1,
    eggs: [
      ...race.eggs,
      { id: race.thrown, by: id, at: racer.at + 8, lane: Math.round(racer.y), flown: 0 },
    ],
    racers: race.racers.map((one) => (one.id === id ? { ...one, eggs: one.eggs - 1 } : one)),
  };
}

const SLIDE_SECONDS = 0.55;
/** How close to the middle of a lane counts as being in it. */
const IN_LANE = 0.55;
const EGG_SPEED = 92;
/** An egg lands on the counter after this far. */
const EGG_REACH = 190;

/** A pot lid takes the hit, or the kart spins and loses speed and berries. */
function crash(racer: Racer, on: 'butter' | 'burner' | 'egg', events: RaceEvent[]): Racer {
  if (racer.lid) {
    events.push({ type: 'saved', by: racer.id });
    return { ...racer, lid: false };
  }
  events.push({ type: 'crash', by: racer.id, on });
  return {
    ...racer,
    speed: racer.speed * handlingOf(racer.build).afterCrash,
    sliding: SLIDE_SECONDS,
    boosting: 0,
    berries: Math.max(0, racer.berries - LOST_BERRIES),
    crashes: racer.crashes + 1,
  };
}

const isOn = (racer: Racer, item: Item) =>
  Math.abs(item.lane - racer.y) < IN_LANE &&
  racer.at >= item.at &&
  racer.at <= item.at + (lengths[item.kind] ?? 0);

function drive(
  racer: Racer,
  race: Race,
  seconds: number,
  pull: number,
  events: RaceEvent[],
): Racer {
  const { items, time } = race;
  const can = handlingOf(racer.build);
  const boosting = racer.boosting > 0;
  const flying = racer.air > 0;
  const under = flying ? [] : items.filter((item) => isOn(racer, item)).map(({ kind }) => kind);
  const onIce = under.includes('ice');
  const limit =
    can.topSpeed *
    pull *
    (1 + racer.berries * BERRY_SPEED) *
    (boosting ? can.boost.times : under.includes('flour') ? can.inFlour : onIce ? 1.14 : 1);
  const gains = boosting ? 90 : can.gains;
  let speed =
    racer.speed < limit
      ? Math.min(limit, racer.speed + gains * seconds)
      : flying
        ? racer.speed
        : Math.max(limit, racer.speed - 60 * seconds);
  if (racer.sliding > 0) speed = Math.min(speed, racer.speed);

  const at = racer.at + speed * seconds;
  const reach = can.lanesPerSecond * (onIce ? 0.35 : 1) * seconds;
  const y = racer.y + Math.max(-reach, Math.min(reach, racer.lane - racer.y));
  let next: Racer = {
    ...racer,
    at,
    y,
    speed,
    boosting: Math.max(0, racer.boosting - seconds),
    sliding: Math.max(0, racer.sliding - seconds),
    air: Math.max(0, racer.air - seconds),
  };
  const by = racer.id;
  for (const item of items) {
    if (Math.abs(item.lane - racer.y) >= IN_LANE) continue;
    if (item.kind === 'burner') {
      if (next.air > 0 || !isOn(next, item) || !isHot(item, time)) continue;
      if (next.taken.includes(item.id)) continue;
      next = crash({ ...next, taken: [...next.taken, item.id] }, 'burner', events);
      continue;
    }
    if (item.at <= racer.at || item.at > at) continue;
    if (item.kind === 'butter' && next.air <= 0) {
      next = crash({ ...next, taken: [...next.taken, item.id] }, 'butter', events);
    } else if (item.kind === 'board' && next.air <= 0) {
      events.push({ type: 'jump', by });
      next = { ...next, air: JUMP_SECONDS, speed: Math.max(next.speed, can.topSpeed * 1.12) };
    } else if (item.kind === 'berry' && (!item.high || next.air > 0)) {
      events.push({ type: 'berry', by });
      next = {
        ...next,
        berries: Math.min(MOST_BERRIES, next.berries + 1),
        taken: [...next.taken, item.id],
      };
    } else if (item.kind === 'chili') {
      events.push({ type: 'chili', by });
      next = {
        ...next,
        chilies: Math.min(MOST_CHILIES, next.chilies + 1),
        taken: [...next.taken, item.id],
      };
    } else if (item.kind === 'bag') {
      // Every bag has the same thing in it each time, except a lid for who has one already.
      const lid = item.id % 3 === 0 && !next.lid;
      events.push({ type: lid ? 'lid' : 'egg', by });
      next = {
        ...next,
        lid: lid || next.lid,
        eggs: lid ? next.eggs : Math.min(MOST_EGGS, next.eggs + 1),
        taken: [...next.taken, item.id],
      };
    }
  }
  return next;
}

/** How far ahead the others look, and how often they don't. */
const LOOKS_AHEAD = 32;
const MISSES: Record<Exclude<RacerId, 'you'>, number> = {
  roma: 0.3,
  dilly: 0.26,
  pepper: 0.2,
  muffin: 0.34,
};
const QUIRKS: Record<RacerId, number> = { you: 0, roma: 13, dilly: 57, pepper: 31, muffin: 83 };

/** Goes around what lies ahead, except what this racer is bound to miss. */
function autopilot(racer: Racer, items: readonly Item[]): Racer {
  if (racer.id === 'you' || racer.sliding > 0) return racer;
  const misses = MISSES[racer.id];
  // The same item always gets the same answer, or it would think again in every frame.
  const sees = (item: Item) => ((item.id * 7919 + QUIRKS[racer.id]) % 100) / 100 >= misses;
  const ahead = items.filter(
    (item) =>
      inTheWay(item.kind) &&
      item.at + (lengths[item.kind] ?? 0) > racer.at &&
      item.at < racer.at + LOOKS_AHEAD &&
      sees(item),
  );
  const isFree = (lane: number) => ahead.every((item) => item.lane !== lane);
  if (!isFree(racer.lane)) {
    const next = [racer.lane - 1, racer.lane + 1].filter((lane) => lane >= 0 && lane < LANES);
    const lane = next.find(isFree) ?? (racer.lane === 1 ? 1 : next[0]!);
    return { ...racer, lane };
  }
  return racer.at > 60 ? fireBoost(racer) : racer;
}

/** The others throw when someone is right in front of them, and not all at once. */
function wantsToThrow(racer: Racer, race: Race): boolean {
  if (racer.id === 'you' || racer.eggs === 0) return false;
  if (race.eggs.some(({ by }) => by !== 'you')) return false;
  return race.racers.some(
    (other) =>
      other.at > racer.at + 14 &&
      other.at < racer.at + 70 &&
      Math.abs(other.y - racer.y) < IN_LANE &&
      other.finished === null,
  );
}

/** Keeps the field together: who is far ahead of you eases off, who is behind hurries. */
const pullOf = (racer: Racer, me: Racer, rivals: number) =>
  racer.id === 'you' ? 1 : rivals + Math.max(-0.07, Math.min(0.05, (me.at - racer.at) / 1500));

/** Moves the race on. What the player does is applied before, with `steer`, `fireBoost` and `throwEgg`. */
export function advanceRace(last: Race, seconds: number): Race {
  const events: RaceEvent[] = [];
  let race = last;
  for (const racer of last.racers) {
    if (!wantsToThrow(racer, race)) continue;
    race = throwEgg(race, racer.id);
    events.push({ type: 'throw', by: racer.id });
  }
  const me = you(race);
  const time = race.time + seconds;
  let racers = race.racers.map((racer) => {
    const next = drive(
      autopilot(racer, race.items),
      race,
      seconds,
      pullOf(racer, me, tracks[race.track].rivals),
      events,
    );
    if (next.at >= tracks[race.track].length) next.finished ??= time;
    return next;
  });

  const eggs = race.eggs.flatMap((egg) => {
    const flown = egg.flown + EGG_SPEED * seconds;
    const at = egg.at + EGG_SPEED * seconds;
    const target = racers
      .filter(
        (racer) =>
          racer.id !== egg.by &&
          racer.finished === null &&
          racer.air <= 0 &&
          racer.at >= egg.at - 4 &&
          racer.at <= at &&
          Math.abs(racer.y - egg.lane) < IN_LANE,
      )
      .sort((a, b) => a.at - b.at)[0];
    if (target) {
      racers = racers.map((racer) => (racer === target ? crash(racer, 'egg', events) : racer));
      events.push({ type: 'hit', by: egg.by, whom: target.id });
      return [];
    }
    return flown > EGG_REACH ? [] : [{ ...egg, at, flown }];
  });
  return { ...race, time, racers, eggs, events };
}

export const you = (race: Race): Racer => race.racers.find(({ id }) => id === 'you')!;

/** 1 for the first. Those across the line go by their time, the rest by how far they are. */
export function placeOf(race: Race, id: RacerId): number {
  return standings(race).findIndex((racer) => racer.id === id) + 1;
}

export const standings = (race: Race): Racer[] =>
  [...race.racers].sort((a, b) => {
    if (a.finished !== null && b.finished !== null) return a.finished - b.finished;
    if (a.finished !== null || b.finished !== null) return a.finished !== null ? -1 : 1;
    return b.at - a.at;
  });

export const changeRacer = (race: Race, change: (racer: Racer) => Racer): Race => ({
  ...race,
  racers: race.racers.map((racer) => (racer.id === 'you' ? change(racer) : racer)),
});

/** Where a kart was, ten times a second. Shown as a ghost in the next race on the same track. */
export type Ghost = [at: number, y: number][];
export const GHOST_EVERY = 0.1;
export type TrackRecord = { seconds: number; place: number; build: Build; ghost: Ghost };
export type Records = Partial<Record<TrackId, TrackRecord>>;

export function ghostAt(ghost: Ghost, time: number): { at: number; y: number } | null {
  const step = Math.floor(time / GHOST_EVERY);
  const from = ghost[step];
  const to = ghost[step + 1];
  if (!from || !to) return null;
  const part = time / GHOST_EVERY - step;
  return { at: from[0] + (to[0] - from[0]) * part, y: from[1] + (to[1] - from[1]) * part };
}

/** Best time and best place are kept apart: a fast race can still end second. */
export function addResult(records: Records, track: TrackId, result: TrackRecord): Records {
  const before = records[track];
  const best = before && before.seconds <= result.seconds ? before : result;
  const place = Math.min(before?.place ?? result.place, result.place);
  return { ...records, [track]: { ...best, place } };
}

/** Whatever was kept on the device, without what can't be a record. */
export function readRecords(kept: unknown): Records {
  if (typeof kept !== 'object' || kept === null) return {};
  const records: Records = {};
  for (const id of trackIds) {
    const one = (kept as Record<string, unknown>)[id] as Partial<TrackRecord> | null | undefined;
    const build = readBuild(one?.build);
    if (!one || !build || typeof one.seconds !== 'number' || !(one.seconds > 0)) continue;
    if (!Number.isInteger(one.place) || one.place! < 1 || one.place! > 5) continue;
    const isPoint = (point: unknown) =>
      Array.isArray(point) && point.length === 2 && point.every(Number.isFinite);
    const ghost = Array.isArray(one.ghost) && one.ghost.every(isPoint) ? one.ghost : [];
    records[id] = { seconds: one.seconds, place: one.place!, build, ghost };
  }
  return records;
}

export const formatSeconds = (seconds: number) => `${seconds.toFixed(2)} s`;
