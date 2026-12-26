import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Animated, StyleSheet, View, type GestureResponderEvent } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import type { ChefMood } from '@/components/common/chef';
import type { GameSound } from '@/constants/game-sounds';
import type { DecorationId, OutfitId } from '@/constants/game-art';
import { isWeb } from '@/constants/theme';
import {
  advance,
  FIELD,
  FLOOR_Y,
  isOver,
  planDrops,
  RIM_Y,
  ROUND_SECONDS,
  startRound,
  timesFor,
  type Drop,
  type PowerId,
  type Round,
  type RoundEvent,
  type Steering,
} from '@/features/games/fridge-catch';
import type { Season } from '@/features/games/seasons';

import { KitchenScene } from './kitchen-scene';
import { Note, type NoteTone } from './note';
import { CATCHER, ChefWithBasket, GamePiece } from './pieces';

const FOOD_SIZE = 52;
const CHEF_SIZE = 96;
/** More than can ever fall at the same time. */
const SLOTS = 12;
/** A slow frame moves the round on by this much at most, so food never jumps past the basket. */
const LONGEST_STEP = 0.05;
const MOOD_MS = 700;

export type Hud = {
  score: number;
  streak: number;
  seconds: number;
  /** What helps right now, with the seconds left. */
  powers: { id: PowerId; seconds: number }[];
};
export type RoundResult = { score: number; caught: number; perfect: number; longest: number };

const powerWords: Record<PowerId, string> = {
  honey: 'Sticky basket!',
  ice: 'Slow motion!',
  mitt: 'Mold bounces off!',
};

const newSlot = () => ({
  x: new Animated.Value(0),
  y: new Animated.Value(-200),
  turn: new Animated.Value(0),
  opacity: new Animated.Value(1),
});

/** One round on the field. Runs while `running`; give it a new key for a new round. */
export function FridgeCatch(props: {
  width: number;
  season: Season;
  outfit: OutfitId;
  decorations: readonly DecorationId[];
  running: boolean;
  play: (sound: GameSound) => void;
  onHud: (hud: Hud) => void;
  onOver: (result: RoundResult) => void;
}) {
  const { width, season, running } = props;
  const scale = width / FIELD.width;
  const still = useReducedMotion();

  const [round] = useState<Round>(() => startRound(planDrops(season)));
  const [slots] = useState(() => Array.from({ length: SLOTS }, newSlot));
  const [shown, setShown] = useState<(Drop | null)[]>(() => slots.map(() => null));
  const [chefX] = useState(() => new Animated.Value(FIELD.width / 2));
  const [lean] = useState(() => new Animated.Value(0));
  const [squash] = useState(() => new Animated.Value(0));
  const [mood, setMood] = useState<ChefMood>('happy');
  const [notes, setNotes] = useState<
    { id: number; x: number; y: number; text: string; tone: NoteTone }[]
  >([]);
  const [basket, setBasket] = useState<Drop[]>([]);
  const [shake] = useState(() => new Animated.Value(0));

  const steering = useRef<Steering>({ to: FIELD.width / 2, with: 'pointer' });
  const field = useRef<ComponentRef<typeof View>>(null);
  const left = useRef(0);
  const latest = useRef(props);
  useEffect(() => {
    latest.current = props;
  });

  // Steering with the arrow keys, or A and D.
  useEffect(() => {
    if (!isWeb || !running) return;
    const held = new Set<string>();
    const steer = () => {
      const by = Number(held.has('right')) - Number(held.has('left'));
      steering.current = {
        to: by === 0 ? round.x : by * FIELD.width * 2,
        with: 'keys',
      };
    };
    const sides: Record<string, string> = {
      ArrowLeft: 'left',
      a: 'left',
      A: 'left',
      ArrowRight: 'right',
      d: 'right',
      D: 'right',
    };
    const press = (event: KeyboardEvent) => {
      const side = sides[event.key];
      if (!side || event.ctrlKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      held.add(side);
      steer();
    };
    const release = (event: KeyboardEvent) => {
      const side = sides[event.key];
      if (side && held.delete(side)) steer();
    };
    window.addEventListener('keydown', press);
    window.addEventListener('keyup', release);
    return () => {
      window.removeEventListener('keydown', press);
      window.removeEventListener('keyup', release);
    };
  }, [running, round]);

  useEffect(() => {
    if (!running) return;
    const places = new Map<number, number>();
    shownIds.current.forEach((id, slot) => id !== null && places.set(id, slot));
    let frame = 0;
    let before: number | null = null;
    let calm: ReturnType<typeof setTimeout> | undefined;
    let hud = '';

    const feel = (next: ChefMood) => {
      setMood(next);
      clearTimeout(calm);
      calm = setTimeout(() => setMood('happy'), MOOD_MS);
    };
    const say = (id: number, text: string, tone: NoteTone, x: number, y = RIM_Y - 40) =>
      setNotes((all) => [...all.slice(-4), { id, x, y, text, tone }]);
    const react = (event: RoundEvent) => {
      if (event.type === 'missed') return;
      const { play } = latest.current;
      if (event.type === 'rush') {
        play('rush');
        say(-1, 'Dinner rush!', 'great', FIELD.width / 2, 300);
        return;
      }
      const { drop } = event;
      const bad = event.type === 'moldy';
      if (event.type === 'power') {
        play('power');
        say(drop.id, powerWords[drop.food as PowerId], 'great', FIELD.width / 2, 300);
      } else if (bad) {
        play('bad');
        say(drop.id, event.points < 0 ? `Yuck! ${event.points}` : 'Yuck!', 'bad', drop.x);
        setBasket([]);
      } else if (event.type === 'batted') {
        play('jump');
        say(drop.id, `Bonk! +${event.points}`, 'plain', drop.x);
      } else {
        const times = timesFor(round.streak);
        play(drop.kind === 'treat' ? 'treat' : `catch-${times as 1 | 2 | 3}`);
        const isUp = times > timesFor(round.streak - 1);
        const words = isUp ? `${times}x points!` : event.perfect ? 'Perfect!' : '';
        say(
          drop.id,
          `${words} +${event.points}`.trim(),
          isUp || event.perfect ? 'great' : 'plain',
          drop.x,
        );
        setBasket((all) => [...all.filter(({ id }) => id % 3 !== drop.id % 3), drop]);
      }
      feel(bad ? 'worried' : 'cheering');
      if (still) return;
      if (bad) {
        shake.setValue(1);
        Animated.spring(shake, {
          toValue: 0,
          stiffness: 900,
          damping: 9,
          mass: 0.5,
          useNativeDriver: false,
        }).start();
      }
      squash.setValue(event.type === 'caught' && event.perfect ? 1.6 : 1);
      Animated.spring(squash, {
        toValue: 0,
        stiffness: 420,
        damping: 12,
        mass: 0.6,
        useNativeDriver: false,
      }).start();
    };

    const tick = (now: number) => {
      const seconds = Math.min(LONGEST_STEP, (now - (before ?? now)) / 1000);
      before = now;
      const from = round.x;
      advance(round, seconds, steering.current).forEach(react);
      chefX.setValue(round.x);
      if (!still && seconds > 0) {
        const speed = (round.x - from) / seconds;
        lean.setValue(Math.max(-1, Math.min(1, speed / 700)));
      }

      const here = new Set(round.falling.map((item) => item.id));
      let changed = false;
      for (const [id, slot] of places) {
        if (here.has(id)) continue;
        places.delete(id);
        shownIds.current[slot] = null;
        slots[slot]!.y.setValue(-200);
        changed = true;
      }
      for (const item of round.falling) {
        let slot = places.get(item.id);
        if (slot === undefined) {
          slot = shownIds.current.indexOf(null);
          if (slot === -1) continue;
          places.set(item.id, slot);
          shownIds.current[slot] = item.id;
          changed = true;
        }
        const values = slots[slot]!;
        const age = round.time - item.at;
        const waiting = item.y <= 94;
        values.x.setValue(item.x + (still ? 0 : item.swung));
        values.y.setValue(item.y);
        // Wobbles on the shelf, then tumbles a little to one side.
        const side = item.id % 2 === 0 ? 1 : -1;
        values.turn.setValue(
          still ? 0 : waiting ? Math.sin(age * 32) * 9 : side * (item.y - 94) * 0.07,
        );
        values.opacity.setValue(
          item.missed ? Math.max(0, 1 - (item.y - RIM_Y) / (FLOOR_Y - RIM_Y)) : 1,
        );
      }
      if (changed) {
        const byId = new Map(round.falling.map((item) => [item.id, item as Drop]));
        setShown(shownIds.current.map((id) => (id === null ? null : (byId.get(id) ?? null))));
      }

      const next = {
        score: round.score,
        streak: round.streak,
        seconds: Math.ceil(ROUND_SECONDS - round.time),
        powers: (Object.keys(round.powers) as PowerId[])
          .filter((id) => round.powers[id] > 0)
          .map((id) => ({ id, seconds: Math.ceil(round.powers[id]) })),
      };
      const helped = next.powers.map(({ id, seconds: left }) => id + left).join();
      const key = `${next.score}/${next.streak}/${next.seconds}/${helped}`;
      if (key !== hud) {
        hud = key;
        latest.current.onHud(next);
      }
      if (isOver(round)) {
        const { score, caught, perfect, longest } = round;
        latest.current.onOver({ score, caught, perfect, longest });
      } else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(calm);
    };
  }, [running, round, slots, chefX, lean, squash, shake, still]);
  // Which food each slot shows, for the loop. `shown` is the same for drawing.
  const shownIds = useRef<(number | null)[]>(slots.map(() => null));

  const measure = () => field.current?.measureInWindow((x) => (left.current = x));
  const point = (pageX: number) => {
    steering.current = { to: (pageX - left.current) / scale, with: 'pointer' };
  };
  const touch = (event: GestureResponderEvent) => point(event.nativeEvent.pageX);

  const chefWidth = CHEF_SIZE * scale;
  const chefTop = (FIELD.height - 16) * scale - (chefWidth * CATCHER.height) / CATCHER.width;
  return (
    <View
      ref={field}
      onLayout={measure}
      role="img"
      aria-label="The game. Steer the chef with the left and right arrow keys, or point at where it should go."
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={touch}
      onResponderMove={touch}
      {...(isWeb && {
        onPointerMove: (event: { nativeEvent: { clientX: number } }) =>
          point(event.nativeEvent.clientX),
      })}
      style={[styles.field, { width, height: FIELD.height * scale }]}
    >
      <Animated.View
        style={{
          transform: [
            { translateX: shake.interpolate({ inputRange: [-1, 1], outputRange: [-9, 9] }) },
          ],
        }}
      >
        <KitchenScene width={width} season={season.id} decorations={props.decorations} />
      </Animated.View>
      {shown.map((drop, index) => (
        <Animated.View
          key={index}
          style={[
            styles.piece,
            {
              opacity: slots[index]!.opacity,
              transform: [
                {
                  translateX: Animated.multiply(
                    Animated.subtract(slots[index]!.x, FOOD_SIZE / 2),
                    scale,
                  ),
                },
                {
                  translateY: Animated.multiply(
                    Animated.subtract(slots[index]!.y, FOOD_SIZE / 2),
                    scale,
                  ),
                },
                {
                  rotate: slots[index]!.turn.interpolate({
                    inputRange: [-90, 90],
                    outputRange: ['-90deg', '90deg'],
                  }),
                },
              ],
            },
          ]}
        >
          {drop && <GamePiece piece={drop} size={FOOD_SIZE * scale} />}
        </Animated.View>
      ))}
      <Animated.View
        style={[
          styles.piece,
          {
            top: chefTop,
            transformOrigin: 'bottom',
            transform: [
              { translateX: Animated.multiply(Animated.subtract(chefX, CHEF_SIZE / 2), scale) },
              { rotate: lean.interpolate({ inputRange: [-1, 1], outputRange: ['-7deg', '7deg'] }) },
              { scaleX: squash.interpolate({ inputRange: [-1, 1], outputRange: [0.94, 1.06] }) },
              { scaleY: squash.interpolate({ inputRange: [-1, 1], outputRange: [1.09, 0.91] }) },
            ],
          },
        ]}
      >
        <ChefWithBasket size={chefWidth} mood={mood} outfit={props.outfit} basket={basket} />
      </Animated.View>
      {notes.map((note) => (
        <Note
          key={note.id}
          text={note.text}
          tone={note.tone}
          x={Math.max(80, Math.min(width - 80, note.x * scale))}
          y={note.y * scale}
        />
      ))}
    </View>
  );
}

/** Shown while catches count more than once. */
export const streakLabel = (streak: number) => {
  const times = timesFor(streak);
  return times > 1 ? `${times}x points` : null;
};

const styles = StyleSheet.create({
  field: {
    ...(isWeb && ({ touchAction: 'none', userSelect: 'none', cursor: 'none' } as object)),
  },
  piece: { position: 'absolute', left: 0, top: 0, pointerEvents: 'none' },
});
