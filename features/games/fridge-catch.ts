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

const EDGE = 46;
/** How far from the middle of the basket food is caught. Kind on both sides: wide for food, narrow for mold. */
const REACH = { good: 56, moldy: 32 } as const;
const POINTS = { fresh: 10, treat: 30, moldy: -20 } as const;
/** Every so many catches in a row, points count once more, up to three times. */
const STREAK_STEP = 8;
const MAX_TIMES = 3;
const SPEED = { pointer: 950, keys: 430 } as const;

export type MoldyId = 'moldy bread' | 'moldy cheese';
export type Drop = {
  id: number;
  /** When it starts to wobble. */
  at: number;
  /** How long it takes from the shelf to the basket. */
  fall: number;
  x: number;
} & (
  | { kind: 'fresh'; food: FoodDrawing }
  | { kind: 'treat'; food: TreatId }
  | { kind: 'moldy'; food: MoldyId }
);

export type Falling = Drop & { y: number; missed: boolean };

export type Round = {
  time: number;
  /** The middle of the chef. */
  x: number;
  score: number;
  /** Good catches in a row. */
  streak: number;
  caught: number;
  falling: Falling[];
  /** What is still to come, soonest first. */
  coming: Drop[];
};

export type RoundEvent =
  | { type: 'caught'; drop: Drop; points: number }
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
  const treatTimes = [5, 11, 17, 23].map((time) => time + random() * 3);
  let lastGood = { x: FIELD.width / 2, lands: 0 };
  let lastWasMoldy = false;

  for (let at = 0.2, id = 0; ; id++) {
    const part = at / ROUND_SECONDS;
    const fall = mix(2, 1.25, part);
    const lands = at + WOBBLE_SECONDS + fall;
    if (lands > ROUND_SECONDS) return drops;

    const base = { id, at, fall };
    const treat = treatTimes[0] !== undefined && at >= treatTimes[0];
    if (!treat && !lastWasMoldy && id >= 3 && random() < mix(0.2, 0.42, part)) {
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
      } else {
        drops.push({ ...base, kind: 'fresh', x, food: pick(season.foods, random) });
      }
      lastGood = { x, lands };
      lastWasMoldy = false;
    }
    at += mix(0.95, 0.5, part);
  }
}

export const startRound = (drops: readonly Drop[]): Round => ({
  time: 0,
  x: FIELD.width / 2,
  score: 0,
  streak: 0,
  caught: 0,
  falling: [],
  coming: [...drops],
});

/** What a catch counts for after this many good ones in a row. */
export const timesFor = (streak: number) =>
  Math.min(MAX_TIMES, 1 + Math.floor(streak / STREAK_STEP));

export const isOver = (round: Round) => round.time >= ROUND_SECONDS;

/** Falls like a real thing: slow at first, then faster. */
function heightAt(drop: Drop, time: number): number {
  const part = Math.max(0, time - drop.at - WOBBLE_SECONDS) / drop.fall;
  return SHELF_Y + (RIM_Y - SHELF_Y) * (0.35 * part + 0.65 * part * part);
}

/** Moves the round on by `seconds`, in place, and says what happened. */
export function advance(round: Round, seconds: number, steering: Steering): RoundEvent[] {
  const events: RoundEvent[] = [];
  round.time = Math.min(ROUND_SECONDS, round.time + seconds);
  const step = SPEED[steering.with] * seconds;
  round.x = clamp(
    round.x + clamp(steering.to - round.x, -step, step),
    EDGE - 8,
    FIELD.width - EDGE + 8,
  );

  while (round.coming[0] && round.coming[0].at <= round.time) {
    round.falling.push({ ...round.coming.shift()!, y: SHELF_Y, missed: false });
  }

  round.falling = round.falling.filter((item) => {
    item.y = heightAt(item, round.time);
    if (item.missed) return item.y < FLOOR_Y;
    if (item.y < RIM_Y - 0.001) return true;

    const good = item.kind !== 'moldy';
    if (Math.abs(item.x - round.x) > (good ? REACH.good : REACH.moldy)) {
      item.missed = true;
      if (good) {
        round.streak = 0;
        events.push({ type: 'missed', drop: item });
      }
      return true;
    }
    if (good) {
      round.streak += 1;
      round.caught += 1;
      const points = POINTS[item.kind] * timesFor(round.streak);
      round.score += points;
      events.push({ type: 'caught', drop: item, points });
    } else {
      const points = -Math.min(round.score, -POINTS.moldy);
      round.score += points;
      round.streak = 0;
      events.push({ type: 'moldy', drop: item, points });
    }
    return false;
  });
  return events;
}
