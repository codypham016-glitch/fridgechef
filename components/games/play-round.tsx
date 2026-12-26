import Pause from 'lucide-react-native/icons/pause';
import Volume2 from 'lucide-react-native/icons/volume-2';
import VolumeX from 'lucide-react-native/icons/volume-x';
import { useEffect, useState, type ReactNode } from 'react';
import { AppState, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorNote } from '@/components/common/feedback';
import { IconButton } from '@/components/common/icon-button';
import { gameColors } from '@/constants/game-art';
import { chefColors, colors, isWeb, radius, spacing } from '@/constants/theme';
import { FIELD, ROUND_SECONDS, RUSH_AT, STREAK_STEP } from '@/features/games/fridge-catch';
import {
  ownedDecorations,
  useChefOutfit,
  useGameHome,
  useShowOnBoard,
} from '@/features/games/queries';
import { seasonOf } from '@/features/games/seasons';
import { useScoredRound, type Saving } from '@/features/games/use-scored-round';
import { useGameSounds } from '@/hooks/use-game-sounds';
import { useNow } from '@/hooks/use-now';
import type { GameHome } from '@/services/games';

import { FridgeCatch, streakLabel, type Hud, type RoundResult } from './fridge-catch';
import { GiftPanel } from './gift-panel';
import { Cupboards, FLOOR_LINE, SideShelves } from './kitchen-scene';
import { PowerPiece } from './pieces';

const COUNT_FROM = 3;
/** Room for the score above the shelf, on the grid of the field. */
const HUD_HEIGHT = 60;

/** One round from the countdown to the result, over the whole screen. */
export function PlayRound(props: { onAgain: () => void; onClose: () => void }) {
  const { today } = useNow();
  const [season] = useState(() => seasonOf(today));
  const home = useGameHome().data;
  const outfit = useChefOutfit();
  const { saving, save, retry } = useScoredRound('fridge_catch');

  const [count, setCount] = useState(COUNT_FROM);
  const [paused, setPaused] = useState(false);
  const [hud, setHud] = useState<Hud>({ score: 0, streak: 0, seconds: ROUND_SECONDS, powers: [] });
  const [result, setResult] = useState<RoundResult | null>(null);
  const sounds = useGameSounds();
  const { play } = sounds;
  const counting = count > 0 && !paused && !result;
  const running = count === 0 && !paused && !result;

  useEffect(() => {
    if (!counting) return;
    play('count');
    const timer = setTimeout(() => setCount((left) => left - 1), 800);
    return () => clearTimeout(timer);
  }, [counting, count, play]);
  useEffect(() => {
    if (running) play('go');
  }, [running, play]);

  // Leaving the app or the tab pauses. So does Escape.
  useEffect(() => {
    if (result) return;
    const state = AppState.addEventListener('change', (next) => {
      if (next !== 'active') setPaused(true);
    });
    const press = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPaused(true);
    };
    if (isWeb) window.addEventListener('keydown', press);
    return () => {
      state.remove();
      if (isWeb) window.removeEventListener('keydown', press);
    };
  }, [result]);

  const screen = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const height = screen.height - insets.top;
  const width = Math.min(screen.width, (height * FIELD.width) / FIELD.height);
  const scale = width / FIELD.width;
  const fromFloor = (y: number) => (FIELD.height - y) * scale;
  const streak = streakLabel(hud.streak);
  const rush = running && hud.seconds <= ROUND_SECONDS - RUSH_AT;

  return (
    <View role="main" style={styles.page}>
      {/* The shelf and the floor go on beside the field on wide screens. */}
      <View
        style={[
          styles.band,
          styles.shelf,
          { bottom: fromFloor(136.5), height: 18 * scale, borderWidth: 3 * scale },
        ]}
      />
      <View
        style={[
          styles.band,
          styles.floor,
          { height: fromFloor(FLOOR_LINE - 1.5), borderTopWidth: 3 * scale },
        ]}
      />
      <Cupboards width={screen.width} height={screen.height - FIELD.height * scale + 28 * scale} />
      <SideShelves room={(screen.width - width) / 2} scale={scale} />
      <FridgeCatch
        width={width}
        season={season}
        outfit={outfit}
        decorations={ownedDecorations(home)}
        running={running}
        play={play}
        onHud={setHud}
        onOver={(over) => {
          play(over.score > (home?.best ?? 0) ? 'win' : 'end');
          setResult(over);
          save(over.score);
        }}
      />

      <View
        style={[
          styles.hud,
          {
            top: insets.top,
            // The field is narrow on a phone on its side.
            width: Math.max(width, Math.min(screen.width, 380)),
            minHeight: HUD_HEIGHT * scale,
          },
        ]}
        pointerEvents="box-none"
      >
        <View style={styles.side}>
          <IconButton icon={Pause} label="Pause" onHeader onPress={() => setPaused(true)} />
          <IconButton
            icon={sounds.on ? Volume2 : VolumeX}
            label={sounds.on ? 'Turn sound off' : 'Turn sound on'}
            onHeader
            onPress={sounds.toggle}
          />
        </View>
        <View style={styles.score}>
          <AppText variant="title" style={styles.ink}>
            {hud.score}
          </AppText>
          <Row streak={hud.streak} />
        </View>
        <View style={[styles.side, styles.right]}>
          {streak && (
            <View style={styles.streak}>
              <AppText variant="label" style={styles.ink}>
                {streak}
              </AppText>
            </View>
          )}
          <View style={[styles.time, rush && styles.rush, hud.seconds <= 3 && styles.hurry]}>
            <AppText variant="button" style={hud.seconds <= 3 ? styles.white : styles.ink}>
              {hud.seconds}s
            </AppText>
          </View>
        </View>
      </View>
      {hud.powers.length > 0 && !result && (
        <View pointerEvents="none" style={[styles.powers, { bottom: fromFloor(210), width }]}>
          {hud.powers.map(({ id, seconds }) => (
            <View key={id} style={styles.power}>
              <PowerPiece power={id} size={34} />
              <AppText variant="button" style={styles.ink}>
                {seconds}s
              </AppText>
            </View>
          ))}
        </View>
      )}

      {counting && (
        <View style={styles.count} pointerEvents="none">
          <View style={styles.bubble}>
            <AppText style={[styles.ink, styles.number]}>{count}</AppText>
          </View>
          <View style={styles.hint}>
            <AppText variant="strong" style={[styles.ink, styles.center]}>
              {isWeb && screen.width >= 768
                ? 'Move with your mouse or the arrow keys. Bubbles help you.'
                : 'Slide your finger to move. Bubbles help you.'}
            </AppText>
          </View>
        </View>
      )}
      {paused && !result && (
        <Over>
          <AppText variant="title" headingLevel={1}>
            Paused
          </AppText>
          <Button
            label="Keep playing"
            onPress={() => {
              setPaused(false);
              setCount(COUNT_FROM);
            }}
            style={styles.wide}
          />
          <Button variant="secondary" label="Stop" onPress={props.onClose} style={styles.wide} />
        </Over>
      )}
      {result && (
        <Over>
          <Result
            result={result}
            saving={saving}
            home={home}
            onRetry={retry}
            onAgain={props.onAgain}
            onClose={props.onClose}
          />
        </Over>
      )}
    </View>
  );
}

/** How far it is to the next multiplier. */
function Row({ streak }: { streak: number }) {
  const full = streak >= STREAK_STEP * 2;
  const part = full ? STREAK_STEP : streak % STREAK_STEP;
  return (
    <View aria-hidden style={styles.row}>
      {Array.from({ length: STREAK_STEP }, (_, index) => (
        <View key={index} style={[styles.dot, index < part && styles.lit]} />
      ))}
    </View>
  );
}

function Result(props: {
  result: RoundResult;
  saving: Saving;
  home: GameHome | undefined;
  onRetry: () => void;
  onAgain: () => void;
  onClose: () => void;
}) {
  const { result, saving, home } = props;
  const join = useShowOnBoard();
  // What to beat is remembered from before this round.
  const [before] = useState(home?.best_this_week ?? 0);
  const best = result.score > before;
  const place = home?.board.find(({ you }) => you);
  return (
    <>
      <AppText variant="title" headingLevel={1} style={styles.big}>
        {result.score} points
      </AppText>
      <AppText style={styles.center}>
        {result.caught === 0
          ? 'Nothing in the basket this time.'
          : `You caught ${result.caught} good ${result.caught === 1 ? 'thing' : 'things'}.`}
        {best && saving === 'saved' && ' Your best this week!'}
      </AppText>
      {result.caught > 0 && (
        <View style={styles.facts}>
          <Fact value={result.perfect} name="perfect" />
          <Fact value={result.longest} name="in a row" />
          {!best && <Fact value={before - result.score + 10} name="to your best" />}
        </View>
      )}

      {(saving === 'saving' || saving === 'saved') && (
        <AppText variant="label" role="status" style={styles.center}>
          {saving === 'saving'
            ? 'Saving your score'
            : place
              ? `Number ${place.rank} on this week's leaderboard`
              : 'Score saved'}
        </AppText>
      )}
      {saving === 'offline' && (
        <AppText variant="label" role="status" style={styles.center}>
          There was no connection, so this one was just for fun.
        </AppText>
      )}
      {saving === 'failed' && (
        <>
          <ErrorNote>We couldn&apos;t save your score.</ErrorNote>
          <Button variant="text" label="Try again" onPress={props.onRetry} />
        </>
      )}
      {saving === 'saved' && home && !home.on_board && result.score > 0 && (
        <View style={styles.join}>
          <AppText variant="fine" style={styles.center}>
            Join the leaderboard as {home.nickname}? Others see that name, your best score and your
            outfit.
          </AppText>
          <Button
            variant="text"
            label="Join the leaderboard"
            loading={join.isPending}
            onPress={() => join.mutate(true)}
            style={styles.middle}
          />
          {join.isError && <ErrorNote>We couldn&apos;t add you. Try again.</ErrorNote>}
        </View>
      )}
      {home && saving !== 'saving' && (
        <View style={styles.gift}>
          <GiftPanel home={home} />
        </View>
      )}

      <Button label="Play again" onPress={props.onAgain} style={styles.wide} />
      <Button variant="secondary" label="Done" onPress={props.onClose} style={styles.wide} />
    </>
  );
}

function Fact({ value, name }: { value: number; name: string }) {
  return (
    <View style={styles.fact}>
      <AppText variant="heading">{value}</AppText>
      <AppText variant="fine">{name}</AppText>
    </View>
  );
}

/** A card over the game. */
function Over({ children }: { children: ReactNode }) {
  return (
    <View role="dialog" aria-modal style={styles.over}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.card}>{children}</View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    overflow: 'hidden',
    backgroundColor: gameColors.wall,
  },
  band: { position: 'absolute', left: -10, right: -10, borderColor: chefColors.ink },
  shelf: { backgroundColor: gameColors.shelf },
  floor: { bottom: 0, backgroundColor: gameColors.floor },
  hud: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  ink: { color: chefColors.ink },
  white: { color: colors.white },
  center: { textAlign: 'center' },
  middle: { alignSelf: 'center' },
  score: { alignItems: 'center' },
  side: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  right: { justifyContent: 'flex-end' },
  row: { flexDirection: 'row', gap: 3 },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: chefColors.ink,
    backgroundColor: chefColors.hat,
  },
  lit: { backgroundColor: colors.orange },
  powers: { position: 'absolute', paddingHorizontal: spacing.md, gap: spacing.xs },
  power: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingRight: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: chefColors.hat,
  },
  facts: { flexDirection: 'row', gap: spacing.sm },
  fact: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radius.control,
    backgroundColor: colors.raised,
  },
  rush: { backgroundColor: colors.orange },
  streak: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: chefColors.ink,
    backgroundColor: chefColors.scarf,
  },
  time: {
    minWidth: 58,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: chefColors.hat,
  },
  hurry: { backgroundColor: colors.clay },
  count: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  bubble: {
    width: 124,
    height: 124,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 4,
    borderColor: chefColors.ink,
    backgroundColor: chefColors.hat,
  },
  number: { fontFamily: 'Gabarito_800ExtraBold', fontSize: 72, lineHeight: 84 },
  hint: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: chefColors.hat,
  },
  over: { ...StyleSheet.absoluteFill, backgroundColor: colors.scrim },
  scroll: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  card: {
    width: '100%',
    maxWidth: 400,
    padding: spacing.xl,
    gap: spacing.md,
    borderRadius: radius.sheet,
    backgroundColor: colors.paper,
  },
  big: { fontSize: 44, lineHeight: 50, textAlign: 'center' },
  join: { gap: spacing.xs },
  gift: { marginVertical: spacing.xs },
  wide: { alignSelf: 'stretch' },
});
