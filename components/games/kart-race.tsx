import ArrowDown from 'lucide-react-native/icons/arrow-down';
import ArrowUp from 'lucide-react-native/icons/arrow-up';
import Pause from 'lucide-react-native/icons/pause';
import { useEffect, useEffectEvent, useState, type ReactNode } from 'react';
import { AppState, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { IconButton } from '@/components/common/icon-button';
import { Touchable } from '@/components/common/touchable';
import { FoodDrawing } from '@/components/inventory/food-drawing';
import { kartColors as art } from '@/constants/game-art';
import { chefColors, colors, fonts, isWeb, radius, spacing } from '@/constants/theme';
import {
  advanceRace,
  changeRacer,
  fireBoost,
  formatSeconds,
  LANES,
  MOST_CHILIES,
  PATCH_LENGTH,
  placeOf,
  startRace,
  steer,
  TRACK_LENGTH,
  you,
  type Build,
  type Racer,
} from '@/features/games/kart';

import { Kart, KART_RATIO, TrackItem } from './kart-art';

const COUNT_FROM = 3;
/** A slow frame moves the race on by this much at most. */
const LONGEST_STEP = 0.05;
const CONTROLS = 88;
const WALL_REPEATS = 420;
const DASH = 96;
const places = ['1st', '2nd', '3rd'] as const;

export type KartResult = { place: number; seconds: number; slides: number };

/** One race over the whole screen, from the countdown to the line. */
export function KartRace(props: {
  build: Build;
  onOver: (result: KartResult) => void;
  onStop: () => void;
}) {
  const [race, setRace] = useState(() => startRace(props.build));
  const [count, setCount] = useState(COUNT_FROM);
  const [paused, setPaused] = useState(false);
  const me = you(race);
  const over = me.finished !== null;
  const running = count === 0 && !paused && !over;

  useEffect(() => {
    if (count === 0 || paused) return;
    const timer = setTimeout(() => setCount(count - 1), 750);
    return () => clearTimeout(timer);
  }, [count, paused]);

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let before: number | null = null;
    const tick = (now: number) => {
      const seconds = Math.min(LONGEST_STEP, (now - (before ?? now)) / 1000);
      before = now;
      setRace((last) => (you(last).finished === null ? advanceRace(last, seconds) : last));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  const tellOver = useEffectEvent(() =>
    props.onOver({ place: placeOf(race, 'you'), seconds: me.finished!, slides: me.slides }),
  );
  useEffect(() => {
    if (over) tellOver();
  }, [over]);

  const turn = (by: -1 | 1) =>
    running && setRace((last) => changeRacer(last, (racer) => steer(racer, by)));
  const boost = () => running && setRace((last) => changeRacer(last, fireBoost));

  const press = useEffectEvent((event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === 'escape') setPaused(true);
    else if (key === 'arrowup' || key === 'w') turn(-1);
    else if (key === 'arrowdown' || key === 's') turn(1);
    else if (key === ' ' && running) boost();
    else return;
    event.preventDefault();
  });
  useEffect(() => {
    const state = AppState.addEventListener('change', (next) => {
      if (next !== 'active') setPaused(true);
    });
    const listen = (event: KeyboardEvent) => press(event);
    if (isWeb) window.addEventListener('keydown', listen);
    return () => {
      state.remove();
      if (isWeb) window.removeEventListener('keydown', listen);
    };
  }, []);

  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  // A phone on its side has little height, so the counter takes more of it.
  const share = height < 500 ? 0.76 : 0.56;
  const lane = Math.min(110, (height * share - CONTROLS) / LANES);
  const kart = lane * 1.35;
  const perUnit = width < 768 ? 5.6 : 9.5;
  const left = width < 768 ? spacing.md : width * 0.16;
  const track = lane * LANES;
  const moved = me.at * perUnit;
  /** Where something at a place on the track shows, from the nose of the player's kart. */
  const across = (at: number) => left + kart * 0.8 + (at - me.at) * perUnit;
  const isNear = (x: number, size: number) => x > -size && x < width + size;

  return (
    <View role="main" style={styles.page}>
      <Wall moved={moved} width={width} height={height - track - CONTROLS} />
      <View style={[styles.counter, { height: track + CONTROLS + insets.bottom }]}>
        <View
          style={{ height: track, overflow: 'hidden' }}
          onStartShouldSetResponder={() => true}
          onResponderGrant={(event) => {
            const tapped = Math.floor(event.nativeEvent.locationY / lane);
            if (tapped !== me.lane) turn(tapped < me.lane ? -1 : 1);
          }}
        >
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            {[1, 2].map((edge) => (
              <Dashes key={edge} top={edge * lane - 3} moved={moved} width={width} />
            ))}
            <Line x={across(TRACK_LENGTH)} height={track} />
            {race.items.map((item) => {
              const size =
                item.kind === 'flour'
                  ? { width: PATCH_LENGTH * perUnit, height: lane * 0.86 }
                  : { width: lane * 0.78, height: lane * 0.52 };
              const x = across(item.at) - (item.kind === 'flour' ? 0 : size.width / 2);
              if (!isNear(x, size.width) || me.taken.includes(item.id)) return null;
              return (
                <View
                  key={item.id}
                  style={[
                    styles.placed,
                    {
                      transform: [{ translateX: x }],
                      top: item.lane * lane + (lane - size.height) / 2,
                    },
                  ]}
                >
                  <TrackItem kind={item.kind} {...size} />
                </View>
              );
            })}
            {[...race.racers]
              .sort((a, b) => a.y - b.y)
              .map((racer) => {
                const x = left + (racer.at - me.at) * perUnit;
                if (!isNear(x, kart)) return null;
                return (
                  <View
                    key={racer.id}
                    style={[
                      styles.placed,
                      {
                        top: racer.y * lane + lane * 0.94 - kart * KART_RATIO,
                        transform: [
                          { translateX: x },
                          { rotate: racer.sliding > 0 ? `${racer.sliding * 28}deg` : '0deg' },
                        ],
                      },
                    ]}
                  >
                    <Kart
                      build={racer.build}
                      driver={racer.id}
                      width={kart}
                      boosting={racer.boosting > 0}
                    />
                  </View>
                );
              })}
          </View>
        </View>
        <View style={styles.controls}>
          <Control label="Up a lane" onPress={() => turn(-1)}>
            <ArrowUp size={28} color={chefColors.ink} aria-hidden />
          </Control>
          <Control label="Down a lane" onPress={() => turn(1)}>
            <ArrowDown size={28} color={chefColors.ink} aria-hidden />
          </Control>
          <Control wide label={`Boost, ${me.chilies} left`} onPress={boost}>
            <AppText variant="heading" style={styles.ink}>
              Boost
            </AppText>
            <View style={styles.chilies}>
              {Array.from({ length: MOST_CHILIES }, (_, index) => (
                <View key={index} style={index >= me.chilies && styles.spent}>
                  <TrackItem kind="chili" width={30} height={20} />
                </View>
              ))}
            </View>
          </Control>
        </View>
      </View>

      <View style={[styles.hud, { top: insets.top + spacing.sm }]}>
        <IconButton icon={Pause} label="Pause" onHeader onPress={() => setPaused(true)} />
        <Progress racers={race.racers} />
        <View style={styles.place}>
          <AppText variant="heading" style={styles.ink}>
            {race.time === 0 ? 'Ready' : places[placeOf(race, 'you') - 1]}
          </AppText>
          <AppText variant="label" style={styles.ink}>
            {formatSeconds(race.time)}
          </AppText>
        </View>
      </View>

      {count > 0 && !paused && (
        <View style={styles.middle} pointerEvents="none">
          <View style={styles.bubble}>
            <AppText style={[styles.ink, styles.number]}>{count}</AppText>
          </View>
          <View style={styles.hint}>
            <AppText variant="strong" style={[styles.ink, styles.center]}>
              {isWeb && width >= 768
                ? 'Arrow keys change lanes. Space is boost.'
                : 'Tap a lane to change. Chilies fill your boost.'}
            </AppText>
          </View>
        </View>
      )}
      {paused && !over && (
        <View style={styles.over}>
          <View role="dialog" aria-label="Paused" style={styles.panel}>
            <AppText variant="title" headingLevel={1}>
              Paused
            </AppText>
            <Button
              label="Keep racing"
              onPress={() => {
                setPaused(false);
                setCount(COUNT_FROM);
              }}
            />
            <Button variant="secondary" label="Stop" onPress={props.onStop} />
          </View>
        </View>
      )}
    </View>
  );
}

function Control(props: {
  label: string;
  wide?: boolean;
  onPress: () => void;
  children: ReactNode;
}) {
  return (
    <Touchable
      squish
      accessibilityRole="button"
      accessibilityLabel={props.label}
      onPress={props.onPress}
      baseStyle={[styles.control, props.wide && styles.wideControl]}
      pressedStyle={styles.pressed}
    >
      {props.children}
    </Touchable>
  );
}

/** How far everyone is, as faces of their own color on a line. */
function Progress({ racers }: { racers: readonly Racer[] }) {
  const fill = { you: chefColors.door, roma: art.tomato, dilly: art.pickle };
  return (
    <View aria-hidden style={styles.progress}>
      {racers.map(({ id, at }) => (
        <View
          key={id}
          style={[
            styles.marker,
            id === 'you' && styles.myMarker,
            {
              left: `${Math.min(1, at / TRACK_LENGTH) * 100}%`,
              backgroundColor: fill[id],
            },
          ]}
        />
      ))}
    </View>
  );
}

const shelf = ['tomato', 'egg', 'cheddar', 'carrot'] as const;

/** Tiles and a shelf that pass by slowly, so the counter feels fast. */
function Wall({ moved, width, height }: { moved: number; width: number; height: number }) {
  const copies = Math.ceil(width / WALL_REPEATS) + 1;
  return (
    <View aria-hidden pointerEvents="none" style={{ height, overflow: 'hidden' }}>
      <View
        style={[styles.strip, { transform: [{ translateX: -((moved * 0.22) % WALL_REPEATS) }] }]}
      >
        {Array.from({ length: copies }, (_, copy) => (
          <WallPiece key={copy} />
        ))}
      </View>
    </View>
  );
}

function WallPiece() {
  return (
    <View style={styles.wallPiece}>
      {[0, 1, 2, 3, 4, 5, 6].map((seam) => (
        <View key={seam} style={[styles.seam, { left: seam * 60 }]} />
      ))}
      <View style={styles.foods}>
        {shelf.map((food) => (
          <FoodDrawing key={food} drawing={food} size={60} mood="happy" />
        ))}
      </View>
      <View style={styles.shelf} />
    </View>
  );
}

function Dashes(props: { top: number; moved: number; width: number }) {
  return (
    <View
      style={[
        styles.strip,
        styles.dashes,
        { top: props.top, transform: [{ translateX: -(props.moved % DASH) }] },
      ]}
    >
      {Array.from({ length: Math.ceil(props.width / DASH) + 1 }, (_, index) => (
        <View key={index} style={styles.dash} />
      ))}
    </View>
  );
}

/** A checked cloth over the counter. */
function Line({ x, height }: { x: number; height: number }) {
  const size = height / 12;
  return (
    <View style={[styles.placed, { top: 0, transform: [{ translateX: x }] }]}>
      {[0, 1, 2].map((column) => (
        <View key={column}>
          {Array.from({ length: 12 }, (_, row) => (
            <View
              key={row}
              style={{
                width: size,
                height: size,
                backgroundColor: (row + column) % 2 === 0 ? art.cloth : art.clothDark,
              }}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: art.wall, overflow: 'hidden' },
  counter: {
    borderTopWidth: 6,
    borderTopColor: art.counterEdge,
    backgroundColor: art.counterLight,
  },
  placed: { position: 'absolute', left: 0, flexDirection: 'row' },
  strip: { flexDirection: 'row' },
  tall: { height: '100%' },
  wallPiece: { width: WALL_REPEATS, height: '100%', justifyContent: 'flex-end' },
  seam: { position: 'absolute', top: 0, bottom: 0, width: 2, backgroundColor: art.tile },
  foods: { flexDirection: 'row', gap: spacing.xl, paddingLeft: 40 },
  shelf: {
    width: 330,
    height: 14,
    marginLeft: 24,
    marginBottom: 44,
    borderRadius: 7,
    borderWidth: 3,
    borderColor: chefColors.ink,
    backgroundColor: art.counter,
  },
  dashes: { position: 'absolute', left: 0 },
  dash: {
    width: DASH / 2,
    height: 6,
    marginRight: DASH / 2,
    borderRadius: 3,
    backgroundColor: art.lane,
  },
  controls: {
    flex: 1,
    width: '100%',
    maxWidth: 560,
    marginHorizontal: 'auto',
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  control: {
    width: 68,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.control,
    borderWidth: 3,
    borderColor: chefColors.ink,
    backgroundColor: art.paper,
  },
  wideControl: {
    flex: 1,
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.orange,
  },
  pressed: { opacity: 0.85 },
  chilies: { flexDirection: 'row', gap: 2 },
  spent: { opacity: 0.25 },
  hud: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  progress: {
    flex: 1,
    height: 10,
    marginRight: spacing.md,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: chefColors.ink,
    backgroundColor: art.paper,
  },
  marker: {
    position: 'absolute',
    top: -7,
    width: 20,
    height: 20,
    marginLeft: -10,
    borderRadius: 10,
    borderWidth: 2.5,
    borderColor: chefColors.ink,
  },
  myMarker: { zIndex: 1, top: -10, width: 26, height: 26, marginLeft: -13, borderRadius: 13 },
  place: {
    minWidth: 92,
    alignItems: 'center',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.control,
    borderWidth: 3,
    borderColor: chefColors.ink,
    backgroundColor: art.paper,
  },
  ink: { color: chefColors.ink },
  center: { textAlign: 'center' },
  middle: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  bubble: {
    width: 108,
    height: 108,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 4,
    borderColor: chefColors.ink,
    backgroundColor: art.paper,
  },
  number: { fontFamily: fonts.display, fontSize: 60, lineHeight: 66 },
  hint: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    backgroundColor: art.paper,
  },
  over: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    backgroundColor: colors.scrim,
  },
  panel: {
    width: '100%',
    maxWidth: 360,
    gap: spacing.md,
    padding: spacing.xl,
    borderRadius: radius.sheet,
    backgroundColor: colors.paper,
  },
});
