import ArrowDown from 'lucide-react-native/icons/arrow-down';
import ArrowUp from 'lucide-react-native/icons/arrow-up';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import Pause from 'lucide-react-native/icons/pause';
import Volume2 from 'lucide-react-native/icons/volume-2';
import VolumeX from 'lucide-react-native/icons/volume-x';
import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react';
import { AppState, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { IconButton } from '@/components/common/icon-button';
import { Touchable } from '@/components/common/touchable';
import { kartColors as art, trackColors } from '@/constants/game-art';
import { chefColors, colors, fonts, isWeb, radius, spacing } from '@/constants/theme';
import {
  advanceRace,
  changeRacer,
  fireBoost,
  formatSeconds,
  GHOST_EVERY,
  ghostAt,
  isHot,
  JUMP_SECONDS,
  LANES,
  lengths,
  MOST_BERRIES,
  MOST_CHILIES,
  MOST_EGGS,
  placeOf,
  standings,
  startRace,
  steer,
  throwEgg,
  tracks,
  you,
  type Build,
  type Ghost,
  type Item,
  type Race,
  type RaceEvent,
  type Racer,
  type RacerId,
  type TrackId,
  type TrackRecord,
} from '@/features/games/kart';
import { useGameSounds } from '@/hooks/use-game-sounds';

import { FlyingEgg, Kart, KART_RATIO, TrackItem } from './kart-art';
import { KartScene } from './kart-scene';
import { Note, type NoteTone } from './note';

const COUNT_FROM = 3;
/** A slow frame moves the race on by this much at most. */
const LONGEST_STEP = 0.05;
const CONTROLS = 88;
const DASH = 96;
/** Rolls on for a moment behind the line, to see how it ended. */
const FINISH_MS = 1700;
const places = ['1st', '2nd', '3rd', '4th', '5th'] as const;

export type KartResult = {
  place: number;
  seconds: number;
  crashes: number;
  order: RacerId[];
  ghost: Ghost;
};

const crashWords = { butter: 'Whoops!', burner: 'Hot!', egg: 'Splat!' } as const;
/** What the player reads when something happens to their kart. */
function wordsFor(event: RaceEvent): { text: string; tone: NoteTone } | null {
  if (event.by !== 'you') return null;
  switch (event.type) {
    case 'crash':
      return { text: crashWords[event.on], tone: 'bad' };
    case 'hit':
      return { text: 'Got one!', tone: 'great' };
    case 'saved':
      return { text: 'Saved by the lid!', tone: 'great' };
    case 'jump':
      return { text: 'Jump!', tone: 'great' };
    case 'egg':
      return { text: 'An egg to throw', tone: 'plain' };
    case 'lid':
      return { text: 'Pot lid!', tone: 'plain' };
    default:
      return null;
  }
}

/** One race over the whole screen, from the countdown to the line. */
export function KartRace(props: {
  build: Build;
  track: TrackId;
  /** The best run on this track, to race against. */
  record: TrackRecord | undefined;
  onOver: (result: KartResult) => void;
  onStop: () => void;
}) {
  const { track, record } = props;
  const { length } = tracks[track];
  const [race, setRace] = useState(() => startRace(props.build, track));
  const [count, setCount] = useState(COUNT_FROM);
  const [paused, setPaused] = useState(false);
  const [notes, setNotes] = useState<{ id: number; text: string; tone: NoteTone }[]>([]);
  const sounds = useGameSounds();
  const { play } = sounds;
  const still = useReducedMotion();
  /** The race as it is between two drawings, for the loop and the controls. */
  const live = useRef(race);
  const path = useRef<Ghost>([]);
  const noted = useRef(0);
  const me = you(race);
  const over = me.finished !== null;
  const running = count === 0 && !paused;

  useEffect(() => {
    if (paused) return;
    if (count === 0) return play('go');
    play('count');
    const timer = setTimeout(() => setCount(count - 1), 750);
    return () => clearTimeout(timer);
  }, [count, paused, play]);

  const happened = useEffectEvent((events: readonly RaceEvent[]) => {
    for (const event of events) {
      if (event.type === 'hit' && event.by === 'you') play('splat');
      if (event.by !== 'you') continue;
      if (event.type === 'berry') {
        play(`catch-${Math.min(3, 1 + Math.floor(you(live.current).berries / 4)) as 1 | 2 | 3}`);
      } else if (event.type === 'crash') play(event.on === 'egg' ? 'splat' : 'bad');
      else if (event.type === 'jump') play('jump');
      else if (event.type === 'chili') play('treat');
      else if (event.type !== 'throw' && event.type !== 'boost' && event.type !== 'hit') {
        play('power');
      }
      const words = wordsFor(event);
      if (words) setNotes((all) => [...all.slice(-2), { id: noted.current++, ...words }]);
    }
  });

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let before: number | null = null;
    const tick = (now: number) => {
      const seconds = Math.min(LONGEST_STEP, (now - (before ?? now)) / 1000);
      before = now;
      const next = advanceRace(live.current, seconds);
      live.current = next;
      const mine = you(next);
      if (mine.finished === null && next.time >= path.current.length * GHOST_EVERY) {
        path.current.push([Math.round(mine.at * 10) / 10, Math.round(mine.y * 100) / 100]);
      }
      happened(next.events);
      setRace(next);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  const tellOver = useEffectEvent(() => {
    const end = live.current;
    props.onOver({
      place: placeOf(end, 'you'),
      seconds: you(end).finished!,
      crashes: you(end).crashes,
      order: standings(end).map(({ id }) => id),
      ghost: path.current,
    });
  });
  const cheer = useEffectEvent(() => play(placeOf(live.current, 'you') === 1 ? 'win' : 'end'));
  useEffect(() => {
    if (!over) return;
    cheer();
    const timer = setTimeout(() => tellOver(), FINISH_MS);
    return () => clearTimeout(timer);
  }, [over]);

  const act = (change: (race: Race) => Race) => {
    if (!running || over) return;
    const next = change(live.current);
    if (next === live.current) return;
    live.current = next;
    setRace(next);
  };
  const turn = (by: number) => act((last) => changeRacer(last, (racer) => steer(racer, by)));
  const boost = () =>
    act((last) => {
      const next = changeRacer(last, fireBoost);
      if (you(next).boosting > you(last).boosting) play('boost');
      return next;
    });
  const toss = () =>
    act((last) => {
      const next = throwEgg(last, 'you');
      if (next !== last) play('throw');
      return next;
    });

  const press = useEffectEvent((event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === 'escape') setPaused(true);
    else if (key === 'arrowup' || key === 'w') turn(-1);
    else if (key === 'arrowdown' || key === 's') turn(1);
    else if (key === ' ' && running) boost();
    else if (key === 'e' && running) toss();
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
  const share = height < 500 ? 0.76 : 0.6;
  const lane = Math.min(120, (height * share - CONTROLS) / LANES);
  // On a narrow screen a smaller kart leaves more of the road to see.
  const kart = Math.min(lane * 1.35, width * 0.29);
  const perUnit = width < 768 ? 5.6 : 9.5;
  const left = width < 768 ? spacing.md : width * 0.16;
  const road = lane * LANES;
  const moved = me.at * perUnit;
  const color = trackColors[track];
  /** Where something at a place on the track shows, from the nose of the player's kart. */
  const across = (at: number) => left + kart * 0.8 + (at - me.at) * perUnit;
  const isNear = (x: number, size: number) => x > -size && x < width + size;
  /** How high a kart is in its jump. */
  const lift = (air: number) => Math.sin((Math.PI * air) / JUMP_SECONDS) * lane * 0.75;
  const shake = still || me.sliding <= 0 ? 0 : Math.sin(race.time * 70) * me.sliding * 14;
  const ghost = record && !over ? ghostAt(record.ghost, race.time) : null;
  const behind = race.eggs.some(
    (egg) => egg.by !== 'you' && egg.at < me.at && egg.lane === Math.round(me.y),
  );
  const myPlace = placeOf(race, 'you');

  return (
    <View role="main" style={[styles.page, { backgroundColor: color.wall }]}>
      <View style={{ transform: [{ translateX: shake }] }}>
        <KartScene
          track={track}
          moved={moved}
          width={width}
          height={height - road - CONTROLS - insets.bottom}
        />
      </View>
      <View
        style={[
          styles.counter,
          {
            height: road + CONTROLS + insets.bottom,
            borderTopColor: color.edge,
            backgroundColor: color.counter,
            transform: [{ translateX: shake }],
          },
        ]}
      >
        <View
          style={{ height: road }}
          onStartShouldSetResponder={() => true}
          onResponderGrant={(event) => {
            turn(Math.floor(event.nativeEvent.locationY / lane) - you(live.current).lane);
          }}
        >
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            {[1, 2].map((edge) => (
              <Dashes
                key={edge}
                top={edge * lane - 3}
                moved={moved}
                width={width}
                color={color.lane}
              />
            ))}
            <Line x={across(length)} height={road} />
            {race.items.map((item) => {
              const size = sizeOf(item, lane, perUnit);
              const x = across(item.at) - (lengths[item.kind] ? 0 : size.width / 2);
              if (!isNear(x, size.width)) return null;
              if (item.kind !== 'burner' && me.taken.includes(item.id)) return null;
              const up = item.high ? lane * 0.55 : 0;
              return (
                <View
                  key={item.id}
                  style={[
                    styles.placed,
                    {
                      transform: [{ translateX: x }],
                      top: item.lane * lane + (lane - size.height) / 2 - up,
                    },
                  ]}
                >
                  <TrackItem
                    kind={item.kind}
                    hot={item.kind === 'burner' && isHot(item, race.time)}
                    {...size}
                  />
                </View>
              );
            })}
            {ghost && record && (
              <View
                style={[
                  styles.placed,
                  styles.ghost,
                  {
                    top: ghost.y * lane + lane * 0.94 - kart * KART_RATIO,
                    transform: [{ translateX: left + (ghost.at - me.at) * perUnit }],
                  },
                ]}
              >
                <Kart build={record.build} width={kart} />
              </View>
            )}
            {[...race.racers]
              .sort((a, b) => a.y - b.y)
              .map((racer) => {
                const x = left + (racer.at - me.at) * perUnit;
                if (!isNear(x, kart)) return null;
                const bob = still ? 0 : Math.sin(racer.at * 0.9) * 1.6;
                return (
                  <View
                    key={racer.id}
                    style={[
                      styles.placed,
                      {
                        top: racer.y * lane + lane * 0.94 - kart * KART_RATIO,
                        transform: [{ translateX: x }],
                      },
                    ]}
                  >
                    {racer.id === 'you' && (
                      <View
                        style={[styles.mine, { left: kart * 0.54, top: -lift(racer.air) - 24 }]}
                      >
                        <ChevronDown size={28} strokeWidth={5} color={chefColors.ink} />
                      </View>
                    )}
                    <View style={[styles.shadow, { width: kart * 0.8, left: kart * 0.12 }]} />
                    <View
                      style={{
                        transform: [
                          { translateY: bob - lift(racer.air) },
                          {
                            rotate: `${
                              racer.sliding > 0
                                ? racer.sliding * (still ? 28 : 620)
                                : racer.air > 0
                                  ? (racer.air / JUMP_SECONDS - 0.5) * -22
                                  : 0
                            }deg`,
                          },
                        ],
                      }}
                    >
                      <Kart
                        build={racer.build}
                        driver={racer.id}
                        width={kart}
                        boosting={racer.boosting > 0}
                        lid={racer.lid}
                      />
                    </View>
                  </View>
                );
              })}
            {race.eggs.map((egg) => {
              const size = lane * 0.34;
              const x = across(egg.at) - size;
              if (!isNear(x, size)) return null;
              return (
                <View
                  key={egg.id}
                  style={[
                    styles.placed,
                    {
                      top: egg.lane * lane + lane * 0.38,
                      transform: [{ translateX: x }, { rotate: `${egg.flown * 6}deg` }],
                    },
                  ]}
                >
                  <FlyingEgg size={size} />
                </View>
              );
            })}
            {me.boosting > 0 && !still && <SpeedLines moved={moved} width={width} height={road} />}
            {behind && (
              <View style={[styles.warning, { top: me.lane * lane + lane * 0.1 }]}>
                <FlyingEgg size={26} />
                <AppText variant="button" style={styles.white}>
                  Egg behind you
                </AppText>
              </View>
            )}
            {notes.map(({ id, text, tone }) => (
              <Note
                key={id}
                text={text}
                tone={tone}
                x={Math.max(84, left + kart * 0.6)}
                y={me.y * lane - 6}
              />
            ))}
          </View>
        </View>
        <View style={styles.controls}>
          <Control label="Up a lane" onPress={() => turn(-1)}>
            <ArrowUp size={28} color={chefColors.ink} aria-hidden />
          </Control>
          <Control label="Down a lane" onPress={() => turn(1)}>
            <ArrowDown size={28} color={chefColors.ink} aria-hidden />
          </Control>
          <Control wide color={colors.orange} label={`Boost, ${me.chilies} left`} onPress={boost}>
            <Supply have={me.chilies} most={MOST_CHILIES}>
              <TrackItem kind="chili" width={width < 360 ? 19 : 26} height={20} />
            </Supply>
            <AppText variant="strong" style={styles.ink}>
              Boost
            </AppText>
          </Control>
          <Control
            wide
            color={me.eggs > 0 ? colors.header : art.paper}
            label={`Throw an egg, ${me.eggs} left`}
            onPress={toss}
          >
            <Supply have={me.eggs} most={MOST_EGGS}>
              <FlyingEgg size={22} />
            </Supply>
            <AppText variant="strong" style={styles.ink}>
              Throw
            </AppText>
          </Control>
        </View>
      </View>

      <View style={[styles.hud, { top: insets.top + spacing.sm }]}>
        <IconButton icon={Pause} label="Pause" onHeader onPress={() => setPaused(true)} />
        <IconButton
          icon={sounds.on ? Volume2 : VolumeX}
          label={sounds.on ? 'Turn sound off' : 'Turn sound on'}
          onHeader
          onPress={sounds.toggle}
        />
        <Progress racers={race.racers} length={length} />
        <View style={styles.place}>
          <AppText variant="heading" style={styles.ink}>
            {race.time === 0 ? 'Ready' : places[myPlace - 1]}
          </AppText>
          <AppText variant="label" style={styles.ink}>
            {formatSeconds(me.finished ?? race.time)}
          </AppText>
        </View>
      </View>
      <View
        aria-label={`${me.berries} of ${MOST_BERRIES} blueberries`}
        style={[styles.berries, { top: insets.top + 84 }]}
      >
        <TrackItem kind="berry" width={20} height={20} />
        <AppText variant="button" style={styles.ink}>
          {me.berries === MOST_BERRIES ? 'Full speed' : me.berries}
        </AppText>
      </View>

      {count > 0 && !paused && (
        <View style={styles.middle} pointerEvents="none">
          <View style={styles.bubble}>
            <AppText style={[styles.ink, styles.number]}>{count}</AppText>
          </View>
          <View style={styles.hint}>
            <AppText variant="strong" style={[styles.ink, styles.center]}>
              {isWeb && width >= 768
                ? 'Arrow keys change lanes. Space is boost, E throws an egg.'
                : 'Tap a lane to go there. Blueberries make you faster.'}
            </AppText>
          </View>
        </View>
      )}
      {over && !paused && (
        <View role="status" style={styles.middle} pointerEvents="none">
          <View style={[styles.finish, myPlace === 1 && styles.first]}>
            <AppText style={[styles.ink, styles.number]}>{places[myPlace - 1]}</AppText>
          </View>
        </View>
      )}
      {paused && (
        <View style={styles.over}>
          <View role="dialog" aria-label="Paused" style={styles.panel}>
            <AppText variant="title" headingLevel={1}>
              Paused
            </AppText>
            <Button
              label="Keep racing"
              onPress={() => {
                setPaused(false);
                if (!over) setCount(COUNT_FROM);
              }}
            />
            <Button variant="secondary" label="Stop" onPress={props.onStop} />
          </View>
        </View>
      )}
    </View>
  );
}

function sizeOf(item: Item, lane: number, perUnit: number) {
  const long = lengths[item.kind];
  if (long) return { width: long * perUnit, height: lane * 0.86 };
  if (item.kind === 'berry') return { width: lane * 0.3, height: lane * 0.3 };
  if (item.kind === 'bag') return { width: lane * 0.6, height: lane * 0.6 };
  if (item.kind === 'board') return { width: lane * 1.1, height: lane * 0.6 };
  return { width: lane * 0.78, height: lane * 0.52 };
}

/** Works the moment it is touched. A press without a touch, as from a screen reader, counts too. */
function Control(props: {
  label: string;
  wide?: boolean;
  color?: string;
  onPress: () => void;
  children: ReactNode;
}) {
  const touched = useRef(false);
  return (
    <Touchable
      squish
      accessibilityRole="button"
      accessibilityLabel={props.label}
      onPressIn={() => {
        touched.current = true;
        props.onPress();
      }}
      onPress={() => {
        if (!touched.current) props.onPress();
        touched.current = false;
      }}
      baseStyle={[
        styles.control,
        props.wide && styles.wideControl,
        props.color !== undefined && { backgroundColor: props.color },
      ]}
      pressedStyle={styles.pressed}
    >
      {props.children}
    </Touchable>
  );
}

/** How many there are to use, next to how many fit. */
function Supply({ have, most, children }: { have: number; most: number; children: ReactNode }) {
  return (
    <View style={styles.supply}>
      {Array.from({ length: most }, (_, index) => (
        <View key={index} style={index >= have && styles.spent}>
          {children}
        </View>
      ))}
    </View>
  );
}

/** How far everyone is, as dots of their own color on a line. */
function Progress({ racers, length }: { racers: readonly Racer[]; length: number }) {
  return (
    <View aria-hidden style={styles.progress}>
      {racers.map(({ id, at }) => (
        <View
          key={id}
          style={[
            styles.marker,
            id === 'you' && styles.myMarker,
            { left: `${Math.min(1, at / length) * 100}%`, backgroundColor: racerColors[id] },
          ]}
        />
      ))}
    </View>
  );
}
const racerColors: Record<RacerId, string> = {
  you: chefColors.door,
  roma: art.tomato,
  dilly: art.pickle,
  pepper: art.pepper,
  muffin: art.muffinTop,
};

/** Streaks that rush by during a boost. */
function SpeedLines(props: { moved: number; width: number; height: number }) {
  return [0.12, 0.31, 0.48, 0.66, 0.85].map((part, index) => {
    const long = 90 + index * 26;
    const span = props.width + long * 2;
    const x = props.width + long - ((props.moved * 2.2 + index * 370) % span);
    return (
      <View
        key={part}
        style={[
          styles.streak,
          { width: long, top: props.height * part, transform: [{ translateX: x - long }] },
        ]}
      />
    );
  });
}

function Dashes(props: { top: number; moved: number; width: number; color: string }) {
  return (
    <View
      style={[
        styles.strip,
        styles.dashes,
        { top: props.top, transform: [{ translateX: -(props.moved % DASH) }] },
      ]}
    >
      {Array.from({ length: Math.ceil(props.width / DASH) + 1 }, (_, index) => (
        <View key={index} style={[styles.dash, { backgroundColor: props.color }]} />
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
  page: { flex: 1, overflow: 'hidden' },
  counter: { borderTopWidth: 6 },
  ghost: { opacity: 0.35 },
  mine: { position: 'absolute' },
  shadow: {
    position: 'absolute',
    bottom: -4,
    height: 12,
    borderRadius: 6,
    backgroundColor: chefColors.ink,
    opacity: 0.18,
  },
  streak: {
    position: 'absolute',
    left: 0,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.white,
    opacity: 0.75,
  },
  warning: {
    position: 'absolute',
    left: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.clay,
  },
  white: { color: colors.white },
  placed: { position: 'absolute', left: 0, flexDirection: 'row' },
  strip: { flexDirection: 'row' },
  dashes: { position: 'absolute', left: 0 },
  dash: {
    width: DASH / 2,
    height: 6,
    marginRight: DASH / 2,
    borderRadius: 3,
  },
  controls: {
    flex: 1,
    width: '100%',
    maxWidth: 560,
    marginHorizontal: 'auto',
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  control: {
    width: 58,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.control,
    borderWidth: 3,
    borderColor: chefColors.ink,
    backgroundColor: art.paper,
  },
  wideControl: { flex: 1, width: undefined },
  pressed: { opacity: 0.85 },
  supply: { flexDirection: 'row', alignItems: 'center', height: 24 },
  spent: { opacity: 0.25 },
  hud: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  progress: {
    marginLeft: spacing.sm,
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
  berries: {
    position: 'absolute',
    right: spacing.md,
    minHeight: 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: art.paper,
  },
  finish: {
    minWidth: 150,
    alignItems: 'center',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.sheet,
    borderWidth: 4,
    borderColor: chefColors.ink,
    backgroundColor: art.paper,
  },
  first: { backgroundColor: colors.header },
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
