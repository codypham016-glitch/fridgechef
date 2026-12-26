/** The rules of Produce Kart, without any drawing. Distances are in units of the track, times in seconds. */
export const TRACK_LENGTH = 1500;
export const LANES = 3;
export const MOST_CHILIES = 3;
export const PATCH_LENGTH = 34;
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
  pretzel: { name: 'Pretzel bumper', about: 'Slides less on butter', toughness: 2 },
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
    /** Share of the speed that is left after butter. */
    afterButter: 0.16 + toughness * 0.095,
    boost,
  };
}

export type Item = { id: number; kind: 'butter' | 'flour' | 'chili'; at: number; lane: number };

const pick = <T>(list: readonly T[], random: () => number): T =>
  list[Math.min(list.length - 1, Math.floor(random() * list.length))]!;

/** A new track. Every row leaves a lane free that can be reached from the free one before it. */
export function planTrack(random: () => number = Math.random): Item[] {
  const items: Item[] = [];
  let id = 0;
  let free = 1;
  for (let at = 90; at < TRACK_LENGTH - 60; at += 44 + random() * 14) {
    free = pick(
      [0, 1, 2].filter((lane) => Math.abs(lane - free) <= 1),
      random,
    );
    const others = [0, 1, 2].filter((lane) => lane !== free);
    const blocked = random() < 0.45 ? others : [pick(others, random)];
    for (const lane of blocked) {
      items.push({ id: id++, kind: random() < 0.55 ? 'butter' : 'flour', at, lane });
    }
    if (random() < 0.42) items.push({ id: id++, kind: 'chili', at: at + 22, lane: free });
  }
  return items;
}

export type Racer = {
  id: 'you' | 'roma' | 'dilly';
  build: Build;
  at: number;
  speed: number;
  /** Where it is headed, and where it is: 1.5 is halfway between two lanes. */
  lane: number;
  y: number;
  chilies: number;
  boosting: number;
  sliding: number;
  /** Chilies this racer took. The others can still have them. */
  taken: number[];
  slides: number;
  /** When it crossed the line. */
  finished: number | null;
};

export type Race = { time: number; items: Item[]; racers: Racer[] };

const onGrid = (id: Racer['id'], build: Build, lane: number): Racer => ({
  id,
  build,
  at: 0,
  speed: 0,
  lane,
  y: lane,
  chilies: 1,
  boosting: 0,
  sliding: 0,
  taken: [],
  slides: 0,
  finished: null,
});

export function startRace(build: Build, items = planTrack()): Race {
  return {
    time: 0,
    items,
    racers: [
      onGrid('roma', { body: 'banana', wheels: 'donut', extra: 'chili' }, 0),
      onGrid('you', build, 1),
      onGrid('dilly', { body: 'melon', wheels: 'cookie', extra: 'soda' }, 2),
    ],
  };
}

export function steer(racer: Racer, by: -1 | 1): Racer {
  // Butter means no steering for a moment.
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

const SLIDE_SECONDS = 0.55;
/** How close to the middle of a lane counts as being in it. */
const IN_LANE = 0.55;

function drive(racer: Racer, items: readonly Item[], seconds: number, time: number): Racer {
  const can = handlingOf(racer.build);
  const inLane = (item: Item) => Math.abs(item.lane - racer.y) < IN_LANE;
  const inFlour =
    racer.boosting <= 0 &&
    items.some(
      (item) =>
        item.kind === 'flour' &&
        inLane(item) &&
        racer.at >= item.at &&
        racer.at <= item.at + PATCH_LENGTH,
    );
  const limit = can.topSpeed * (racer.boosting > 0 ? can.boost.times : inFlour ? can.inFlour : 1);
  const gains = racer.boosting > 0 ? 90 : can.gains;
  let speed =
    racer.speed < limit
      ? Math.min(limit, racer.speed + gains * seconds)
      : Math.max(limit, racer.speed - 60 * seconds);
  if (racer.sliding > 0) speed = Math.min(speed, racer.speed);

  const at = racer.at + speed * seconds;
  const reach = can.lanesPerSecond * seconds;
  const y = racer.y + Math.max(-reach, Math.min(reach, racer.lane - racer.y));
  let next: Racer = {
    ...racer,
    at,
    y,
    speed,
    boosting: Math.max(0, racer.boosting - seconds),
    sliding: Math.max(0, racer.sliding - seconds),
  };
  for (const item of items) {
    if (item.kind === 'flour' || item.at <= racer.at || item.at > at || !inLane(item)) continue;
    if (item.kind === 'chili') {
      next = {
        ...next,
        chilies: Math.min(MOST_CHILIES, next.chilies + 1),
        taken: [...next.taken, item.id],
      };
    } else {
      next = {
        ...next,
        speed: next.speed * can.afterButter,
        sliding: SLIDE_SECONDS,
        boosting: 0,
        slides: next.slides + 1,
      };
    }
  }
  if (at >= TRACK_LENGTH) next.finished ??= time + seconds;
  return next;
}

/** How far ahead the others look, and how often they don't. */
const LOOKS_AHEAD = 30;
const MISSES = { roma: 0.15, dilly: 0.08 } as const;

/** Goes around what lies ahead, except what this racer is bound to miss. */
function autopilot(racer: Racer, items: readonly Item[]): Racer {
  if (racer.id === 'you' || racer.sliding > 0) return racer;
  const misses = MISSES[racer.id];
  // The same item always gets the same answer, or it would think again in every frame.
  const sees = (item: Item) =>
    ((item.id * 7919 + (racer.id === 'roma' ? 13 : 57)) % 100) / 100 >= misses;
  const ahead = items.filter(
    (item) =>
      item.kind !== 'chili' &&
      item.at + (item.kind === 'flour' ? PATCH_LENGTH : 0) > racer.at &&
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

/** Moves the race on. Steering and boosts of the player are applied before, with `steer` and `fireBoost`. */
export function advanceRace(race: Race, seconds: number): Race {
  return {
    ...race,
    time: race.time + seconds,
    racers: race.racers.map((racer) =>
      drive(autopilot(racer, race.items), race.items, seconds, race.time),
    ),
  };
}

export const you = (race: Race): Racer => race.racers.find(({ id }) => id === 'you')!;

/** 1 for the first. Those across the line go by their time, the rest by how far they are. */
export function placeOf(race: Race, id: Racer['id']): number {
  const order = [...race.racers].sort((a, b) => {
    if (a.finished !== null && b.finished !== null) return a.finished - b.finished;
    if (a.finished !== null || b.finished !== null) return a.finished !== null ? -1 : 1;
    return b.at - a.at;
  });
  return order.findIndex((racer) => racer.id === id) + 1;
}

export const changeRacer = (race: Race, change: (racer: Racer) => Racer): Race => ({
  ...race,
  racers: race.racers.map((racer) => (racer.id === 'you' ? change(racer) : racer)),
});

export const formatSeconds = (seconds: number) => `${seconds.toFixed(2)} s`;
