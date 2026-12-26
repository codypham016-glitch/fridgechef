import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Screen } from '@/components/common/screen';
import { Kart } from '@/components/games/kart-art';
import { KartGarage } from '@/components/games/kart-garage';
import { KartRace, type KartResult } from '@/components/games/kart-race';
import { TrackPicker } from '@/components/games/track-picker';
import { colors, radius, spacing } from '@/constants/theme';
import {
  addResult,
  firstBuild,
  formatSeconds,
  readBuild,
  readRecords,
  rivalBuilds,
  type Build,
  type RacerId,
  type Records,
  type TrackId,
} from '@/features/games/kart';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useClose } from '@/hooks/use-close';
import { useHome } from '@/hooks/use-home';
import { readSave, writeSave } from '@/services/game-saves';

const results = ['You won!', 'Second place', 'Third place', 'Fourth place', 'Fifth place'] as const;
const names: Record<RacerId, string> = {
  you: 'You',
  roma: 'Roma',
  dilly: 'Dilly',
  pepper: 'Pepper',
  muffin: 'Muffin',
};

/** Produce Kart: build a kart, race it, change it, race again. Open to everyone. */
export default function KartScreen() {
  const close = useClose(useHome());
  const [build, setBuild] = useState<Build>(firstBuild);
  const [track, setTrack] = useState<TrackId>('breakfast');
  const [records, setRecords] = useState<Records>({});
  const [round, setRound] = useState<number | null>(null);
  const [rounds, setRounds] = useState(0);
  const [result, setResult] = useState<(KartResult & { before: number | null }) | null>(null);

  useEffect(() => {
    let current = true;
    void Promise.all([readSave('kart-build'), readSave('kart-records')]).then(([kept, runs]) => {
      if (!current) return;
      const known = readBuild(kept);
      if (known) setBuild(known);
      setRecords(readRecords(runs));
    });
    return () => {
      current = false;
    };
  }, []);

  function race() {
    setResult(null);
    setRounds(rounds + 1);
    setRound(rounds + 1);
  }

  function finish(over: KartResult) {
    const { seconds, place, ghost } = over;
    const next = addResult(records, track, { seconds, place, build, ghost });
    setRound(null);
    setResult({ ...over, before: records[track]?.seconds ?? null });
    setRecords(next);
    void writeSave('kart-records', next);
  }

  if (round !== null) {
    return (
      <KartRace
        key={round}
        build={build}
        track={track}
        record={records[track]}
        onOver={finish}
        onStop={() => setRound(null)}
      />
    );
  }
  return (
    <Screen
      wide
      title={result ? results[result.place - 1] : 'Produce Kart'}
      summary={
        !result &&
        'Build a kart from your groceries and race it through the kitchen. Jump off cutting boards, eat blueberries for speed, and throw an egg at whoever is ahead.'
      }
      onBack={close}
    >
      {result && (
        <View role="status" style={[styles.result, result.place === 1 && styles.won]}>
          <Standings build={build} order={result.order} />
          <AppText variant="strong">{describeTime(result.seconds, result.before)}</AppText>
          <AppText>{describeCrashes(result.crashes)}</AppText>
          <Button label="Race again" onPress={race} style={styles.start} />
        </View>
      )}
      <View style={styles.tracks}>
        <TrackPicker track={track} records={records} onChange={setTrack} />
      </View>
      <KartGarage
        build={build}
        onChange={(next) => {
          setBuild(next);
          void writeSave('kart-build', next);
        }}
        onRace={result ? null : race}
      />
    </Screen>
  );
}

/** Everyone in the order they came in. */
function Standings({ build, order }: { build: Build; order: RacerId[] }) {
  const size = useBreakpoint() === 'mobile' ? 52 : 104;
  return (
    <View role="list" aria-label="How it ended" style={styles.standings}>
      {order.map((id, index) => (
        <View key={id} role="listitem" style={styles.racer}>
          <Kart build={id === 'you' ? build : rivalBuilds[id]} driver={id} width={size} />
          <AppText variant="label" color="ink">
            {index + 1}. {names[id]}
          </AppText>
        </View>
      ))}
    </View>
  );
}

function describeTime(seconds: number, before: number | null): string {
  const time = formatSeconds(seconds);
  if (before === null) return `${time}. Next time you race your own ghost here.`;
  const apart = formatSeconds(Math.abs(seconds - before));
  return seconds < before
    ? `${time}, your best here by ${apart}.`
    : `${time}, ${apart} behind your best.`;
}

/** What to change in the garage after this race. */
function describeCrashes(crashes: number): string {
  if (crashes === 0) return 'Not one crash. More speed would help now.';
  const times = crashes === 1 ? 'once' : `${crashes} times`;
  return `You crashed ${times}. A tougher kart loses less speed there.`;
}

const styles = StyleSheet.create({
  result: {
    gap: spacing.xs,
    padding: spacing.lg,
    borderRadius: radius.sheet,
    backgroundColor: colors.forestTint,
  },
  standings: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  racer: { flex: 1, alignItems: 'center', gap: spacing.xs },
  tracks: { marginTop: spacing.xl },
  won: { backgroundColor: colors.header },
  start: { alignSelf: 'flex-start', marginTop: spacing.md },
});
