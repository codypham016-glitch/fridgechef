import type { Season, TreatId } from './seasons';
import type { FoodDrawing } from '@/constants/food-drawings';

/** The rules of Fridge Catch, without any drawing. Distances are in units of the field, times in seconds. */
export const FIELD = { width: 360, height: 620 } as const;
export const ROUND_SECONDS = 30;
/** Where the middle of a food rests on the shelf, passes the rim of the basket, and lands. */
export const SHELF_Y = 94;
export const RIM_Y = 474;
export const FLOOR_Y = 588;
/** Food wobbles on the shelf for a moment before it falls, so nothing comes as a surprise. */
export const WOBBLE_SECONDS = 0.45;
/** The most a round can bring. The database refuses more, see finish_game. */
export const SCORE_LIMIT = 2000;

/** The last seconds are the dinner rush: more food at once, and no mold. */
export const RUSH_AT = 22;

const EDGE = 46;
/** How far from the middle of the basket food is caught. Kind on both sides: wide for food, narrow for mold. */
const REACH = { good: 56, moldy: 32 } as const;
const POINTS = { fresh: 10, treat: 30, moldy: -20 } as const;
/** Caught right in the middle of the basket. */
const PERFECT = { reach: 12, points: 10 } as const;
/** Every so many catches in a row, points count once more, up to three times. */
export const STREAK_STEP = 8;
const MAX_TIMES = 3;
const SPEED = { pointer: 950, keys: 430 } as const;

/**
 * What helps for a while. Honey pulls good food to the basket, ice slows everything down but the chef,
 * and the oven mitt bats mold away.
 */
export type PowerId = 'honey' | 'ice' | 'mitt';
export const powerSeconds: Record<PowerId, number> = { honey: 6, ice: 5, mitt: 7 };
/** How far honey reaches, and how fast it pulls. */
const HONEY = { reach: 130, speed: 260 } as const;
const ICE_SLOWS_TO = 0.55;

export type MoldyId = 'moldy bread' | 'moldy cheese';
export type Drop = {
  id: number;
  /** When it starts to wobble. */
  at: number;
  /** How long it takes from the shelf to the basket. */
  fall: number;
  /** Where it lands. */
  x: number;
  /** How far it swings to the side on its way there. */
  sway: number;
} & (
  | { kind: 'fresh'; food: FoodDrawing }
  | { kind: 'treat'; food: TreatId }
  | { kind: 'moldy'; food: MoldyId }
  | { kind: 'power'; food: PowerId }
);

export type Falling = Drop & { y: number; missed: boolean; swung: number };

export type Round = {
  time: number;
  /** The middle of the chef. */
  x: number;
  score: number;
  /** Good catches in a row. */
  streak: number;
  longest: number;
  caught: number;
  perfect: number;
  /** Seconds left of each help. */
  powers: Record<PowerId, number>;
  falling: Falling[];
  /** What is still to come, soonest first. */
  coming: Drop[];
};

export type RoundEvent =
  | { type: 'caught'; drop: Drop; points: number; perfect: boolean }
  | { type: 'power'; drop: Drop }
  | { type: 'batted'; drop: Drop; points: number }
  | { type: 'rush' }
  | { type: 'moldy'; drop: Drop; points: number }
  | { type: 'missed'; drop: Drop };

export type Steering = { to: number; with: keyof typeof SPEED };

const mix = (from: number, to: number, part: number) => from + (to - from) * part;
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const pick = <T>(list: readonly T[], random: () => number): T =>
  list[Math.min(list.length - 1, Math.floor(random() * list.length))]!;

/**
 * Everything that will fall in one round. It gets faster, but the next good food always lands where the
 * chef can still get to with the arrow keys, and mold never lands where the last food did.
 */
export function planDrops(
  season: Pick<Season, 'foods' | 'treats'>,
  random: () => number = Math.random,
): Drop[] {
  const drops: Drop[] = [];
  const treatTimes = [4, 9, 15, 20, 25].map((time) => time + random() * 2);
  const powerTimes = [6, 12.5, 19].map((time) => time + random() * 2);
  const powers = shuffled(['honey', 'ice', 'mitt'] as const, random);
  let lastGood = { x: FIELD.width / 2, lands: 0 };
  let lastWasMoldy = false;

  for (let at = 0.2, id = 0; ; id++) {
    const part = at / ROUND_SECONDS;
    const rush = at >= RUSH_AT;
    const fall = mix(1.85, 1.2, part);
    const lands = at + WOBBLE_SECONDS + fall;
    if (lands > ROUND_SECONDS) return drops;

    const treat = treatTimes[0] !== undefined && at >= treatTimes[0];
    const power = !treat && powerTimes[0] !== undefined && at >= powerTimes[0];
    const sway = at > 8 && random() < 0.35 ? (random() < 0.5 ? -1 : 1) * mix(24, 46, random()) : 0;
    const base = { id, at, fall, sway };
    if (!treat && !power && !rush && !lastWasMoldy && id >= 3 && random() < mix(0.24, 0.5, part)) {
      const left = lastGood.x - 90;
      const right = lastGood.x + 90;
      const spots = [
        left >= EDGE && mix(EDGE, left, random()),
        right <= FIELD.width - EDGE && mix(right, FIELD.width - EDGE, random()),
      ].filter((x) => x !== false);
      drops.push({
        ...base,
        kind: 'moldy',
        x: pick(spots, random),
        food: pick(['moldy bread', 'moldy cheese'] as const, random),
      });
      lastWasMoldy = true;
    } else {
      const distance = SPEED.keys * 0.75 * (lands - lastGood.lands);
      const x = mix(
        Math.max(EDGE, lastGood.x - distance),
        Math.min(FIELD.width - EDGE, lastGood.x + distance),
        random(),
      );
      if (treat) {
        treatTimes.shift();
        drops.push({ ...base, kind: 'treat', x, food: pick(season.treats, random) });
      } else if (power) {
        powerTimes.shift();
        drops.push({ ...base, kind: 'power', x, food: powers.pop()! });
      } else {
        drops.push({ ...base, kind: 'fresh', x, food: pick(season.foods, random) });
      }
      lastGood = { x, lands };
      lastWasMoldy = false;
    }
    at += rush ? 0.42 : mix(0.85, 0.52, part);
  }
}

function shuffled<T>(list: readonly T[], random: () => number): T[] {
  const left = [...list];
  return list.map(() => left.splice(Math.floor(random() * left.length), 1)[0]!);
}

export const startRound = (drops: readonly Drop[]): Round => ({
  time: 0,
  x: FIELD.width / 2,
  score: 0,
  streak: 0,
  longest: 0,
  caught: 0,
  perfect: 0,
  powers: { honey: 0, ice: 0, mitt: 0 },
  falling: [],
  coming: [...drops],
});

/** What a catch counts for after this many good ones in a row. */
export const timesFor = (streak: number) =>
  Math.min(MAX_TIMES, 1 + Math.floor(streak / STREAK_STEP));

export const isOver = (round: Round) => round.time >= ROUND_SECONDS;

/** 0 while it wobbles on the shelf, 1 at the rim of the basket. */
const partOf = (drop: Drop, time: number) =>
  Math.max(0, time - drop.at - WOBBLE_SECONDS) / drop.fall;

/** Falls like a real thing: slow at first, then faster. */
const heightAt = (part: number) => SHELF_Y + (RIM_Y - SHELF_Y) * (0.35 * part + 0.65 * part * part);

/** Swings out and back, and is where it lands well before it gets there. */
const swingAt = (drop: Drop, part: number) =>
  part >= 0.8 ? 0 : drop.sway * Math.sin((part / 0.8) * Math.PI * 2);

/** Moves the round on by `seconds`, in place, and says what happened. */
export function advance(round: Round, seconds: number, steering: Steering): RoundEvent[] {
  const events: RoundEvent[] = [];
  const { powers } = round;
  const before = round.time;
  const pace = powers.ice > 0 ? ICE_SLOWS_TO : 1;
  round.time = Math.min(ROUND_SECONDS, round.time + seconds * pace);
  if (before < RUSH_AT && round.time >= RUSH_AT) events.push({ type: 'rush' });
  for (const power of Object.keys(powers) as PowerId[]) {
    powers[power] = Math.max(0, powers[power] - seconds);
  }
  const step = SPEED[steering.with] * seconds;
  round.x = clamp(
    round.x + clamp(steering.to - round.x, -step, step),
    EDGE - 8,
    FIELD.width - EDGE + 8,
  );
  const score = (points: number) => {
    const from = round.score;
    round.score = clamp(from + points, 0, SCORE_LIMIT);
    return round.score - from;
  };

  while (round.coming[0] && round.coming[0].at <= round.time) {
    round.falling.push({ ...round.coming.shift()!, y: SHELF_Y, missed: false, swung: 0 });
  }

  round.falling = round.falling.filter((item) => {
    const part = partOf(item, round.time);
    item.y = heightAt(part);
    item.swung = swingAt(item, part);
    if (item.missed) return item.y < FLOOR_Y;

    const good = item.kind !== 'moldy';
    const away = round.x - item.x;
    if (powers.honey > 0 && good && part > 0.35 && Math.abs(away) < HONEY.reach) {
      item.x += clamp(away, -HONEY.speed * seconds, HONEY.speed * seconds);
    }
    if (item.y < RIM_Y - 0.001) return true;

    const off = Math.abs(item.x - round.x);
    if (off > (good ? REACH.good : REACH.moldy)) {
      item.missed = true;
      // Help that falls past is a pity, not a mistake.
      if (item.kind === 'fresh' || item.kind === 'treat') {
        round.streak = 0;
        events.push({ type: 'missed', drop: item });
      }
      return true;
    }
    if (item.kind === 'power') {
      powers[item.food] = powerSeconds[item.food];
      events.push({ type: 'power', drop: item });
    } else if (item.kind === 'moldy') {
      if (powers.mitt > 0) {
        events.push({ type: 'batted', drop: item, points: score(PERFECT.points) });
      } else {
        round.streak = 0;
        events.push({ type: 'moldy', drop: item, points: score(POINTS.moldy) });
      }
    } else {
      round.streak += 1;
      round.longest = Math.max(round.longest, round.streak);
      round.caught += 1;
      const perfect = powers.honey <= 0 && off <= PERFECT.reach;
      if (perfect) round.perfect += 1;
      const points = POINTS[item.kind] * timesFor(round.streak) + (perfect ? PERFECT.points : 0);
      events.push({ type: 'caught', drop: item, points: score(points), perfect });
    }
    return false;
  });
  return events;
}
