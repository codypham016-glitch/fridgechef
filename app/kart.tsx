import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Screen } from '@/components/common/screen';
import { KartGarage } from '@/components/games/kart-garage';
import { KartRace, type KartResult } from '@/components/games/kart-race';
import { colors, radius, spacing } from '@/constants/theme';
import { firstBuild, formatSeconds, readBuild, type Build } from '@/features/games/kart';
import { useClose } from '@/hooks/use-close';
import { useHome } from '@/hooks/use-home';
import { readDraft, writeDraft } from '@/services/drafts';

const results = ['You won!', 'Second place', 'Third place'] as const;

/** Produce Kart: build a kart, race it, change it, race again. Open to everyone. */
export default function KartScreen() {
  const close = useClose(useHome());
  const [build, setBuild] = useState<Build>(firstBuild);
  const [best, setBest] = useState<number | null>(null);
  const [round, setRound] = useState<number | null>(null);
  const [rounds, setRounds] = useState(0);
  const [result, setResult] = useState<(KartResult & { record: boolean }) | null>(null);

  useEffect(() => {
    let current = true;
    void Promise.all([readDraft('kart-build'), readDraft('kart-best')]).then(([kept, time]) => {
      if (!current) return;
      const known = readBuild(kept);
      if (known) setBuild(known);
      if (typeof time === 'number' && time > 0) setBest(time);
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
    const record = best === null || over.seconds < best;
    setRound(null);
    setResult({ ...over, record });
    if (!record) return;
    setBest(over.seconds);
    void writeDraft('kart-best', over.seconds);
  }

  if (round !== null) {
    return <KartRace key={round} build={build} onOver={finish} onStop={() => setRound(null)} />;
  }
  return (
    <Screen wide onBack={close}>
      {result ? (
        <View role="status" style={[styles.result, result.place === 1 && styles.won]}>
          <AppText variant="title" headingLevel={1} style={styles.big}>
            {results[result.place - 1]}
          </AppText>
          <AppText variant="strong">
            {formatSeconds(result.seconds)}
            {result.record ? ', your best time so far.' : `. Your best is ${formatSeconds(best!)}.`}
          </AppText>
          <AppText>{describeSlides(result.slides)}</AppText>
          <Button label="Race again" onPress={race} style={styles.start} />
        </View>
      ) : (
        <View style={styles.intro}>
          <AppText variant="title" headingLevel={1} style={styles.big}>
            Produce Kart
          </AppText>
          <AppText>
            Build a kart from your groceries and race it down the counter. Go around the butter and
            the flour.
          </AppText>
          {best !== null && (
            <AppText variant="label">Your best on this device: {formatSeconds(best)}</AppText>
          )}
        </View>
      )}
      <KartGarage
        build={build}
        onChange={(next) => {
          setBuild(next);
          void writeDraft('kart-build', next);
        }}
        onRace={result ? null : race}
      />
    </Screen>
  );
}

/** What to change in the garage after this race. */
function describeSlides(slides: number): string {
  if (slides === 0) return 'Not one slide on butter. More speed would help now.';
  const times = slides === 1 ? 'once' : `${slides} times`;
  return `You slid on butter ${times}. A tougher kart loses less speed there.`;
}

const styles = StyleSheet.create({
  intro: { gap: spacing.xs, maxWidth: 560 },
  big: { fontSize: 44, lineHeight: 46 },
  result: {
    gap: spacing.xs,
    padding: spacing.xl,
    borderRadius: radius.sheet,
    backgroundColor: colors.forestTint,
  },
  won: { backgroundColor: colors.header },
  start: { alignSelf: 'flex-start', marginTop: spacing.md },
});
