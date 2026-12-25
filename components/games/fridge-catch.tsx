import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Animated, Easing, StyleSheet, View, type GestureResponderEvent } from 'react-native';

import { AppText } from '@/components/common/app-text';
import type { ChefMood } from '@/components/common/chef';
import type { DecorationId, OutfitId } from '@/constants/game-art';
import { chefColors, colors, isWeb, radius, spacing } from '@/constants/theme';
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
  type Round,
  type RoundEvent,
  type Steering,
} from '@/features/games/fridge-catch';
import type { Season } from '@/features/games/seasons';
import { useReducedMotion } from '@/hooks/use-reduced-motion';

import { KitchenScene } from './kitchen-scene';
import { CATCHER, ChefWithBasket, GamePiece } from './pieces';

const FOOD_SIZE = 52;
const CHEF_SIZE = 96;
/** More than can ever fall at the same time. */
const SLOTS = 8;
/** A slow frame moves the round on by this much at most, so food never jumps past the basket. */
const LONGEST_STEP = 0.05;
const MOOD_MS = 700;

export type Hud = { score: number; streak: number; seconds: number };
export type RoundResult = { score: number; caught: number };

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
  const [notes, setNotes] = useState<{ id: number; x: number; text: string; bad: boolean }[]>([]);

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
    const react = (event: RoundEvent) => {
      if (event.type === 'missed') return;
      const bad = event.type === 'moldy';
      const text = bad ? 'Yuck!' : `+${event.points}`;
      setNotes((all) => [...all.slice(-3), { id: event.drop.id, x: event.drop.x, text, bad }]);
      feel(bad ? 'worried' : 'cheering');
      if (still) return;
      squash.setValue(1);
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
        values.x.setValue(item.x);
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
      };
      const key = `${next.score}/${next.streak}/${next.seconds}`;
      if (key !== hud) {
        hud = key;
        latest.current.onHud(next);
      }
      if (isOver(round)) latest.current.onOver({ score: round.score, caught: round.caught });
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(calm);
    };
  }, [running, round, slots, chefX, lean, squash, still]);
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
      <KitchenScene width={width} season={season.id} decorations={props.decorations} />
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
        <ChefWithBasket size={chefWidth} mood={mood} outfit={props.outfit} />
      </Animated.View>
      {notes.map((note) => (
        <Note
          key={note.id}
          text={note.text}
          bad={note.bad}
          x={note.x * scale}
          y={(RIM_Y - 34) * scale}
        />
      ))}
    </View>
  );
}

/** What a catch was worth, rising from the basket. */
function Note(props: { text: string; bad: boolean; x: number; y: number }) {
  const [risen] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const run = Animated.timing(risen, {
      toValue: 1,
      duration: 750,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    run.start();
    return () => run.stop();
  }, [risen]);
  return (
    <Animated.View
      style={[
        styles.note,
        {
          left: props.x - NOTE_WIDTH / 2,
          top: props.y,
          opacity: risen.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 1, 0] }),
          transform: [
            { translateY: risen.interpolate({ inputRange: [0, 1], outputRange: [0, -46] }) },
            { scale: risen.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0.6, 1.1, 1] }) },
          ],
        },
      ]}
    >
      <View style={[styles.noteText, props.bad && styles.bad]}>
        <AppText variant="button" style={props.bad ? styles.onBad : styles.onGood}>
          {props.text}
        </AppText>
      </View>
    </Animated.View>
  );
}

/** Shown while catches count more than once. */
export const streakLabel = (streak: number) => {
  const times = timesFor(streak);
  return times > 1 ? `${times}x points` : null;
};

const NOTE_WIDTH = 110;

const styles = StyleSheet.create({
  field: {
    ...(isWeb && ({ touchAction: 'none', userSelect: 'none', cursor: 'none' } as object)),
  },
  piece: { position: 'absolute', left: 0, top: 0, pointerEvents: 'none' },
  note: { position: 'absolute', width: NOTE_WIDTH, alignItems: 'center', pointerEvents: 'none' },
  noteText: {
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: chefColors.hat,
  },
  bad: { backgroundColor: colors.clay },
  onGood: { color: chefColors.ink },
  onBad: { color: colors.white },
});
