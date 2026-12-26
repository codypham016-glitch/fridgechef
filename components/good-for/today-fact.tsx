import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Section } from '@/components/common/list';
import { useAccount } from '@/features/auth/use-account';
import { isHere, factForToday } from '@/features/good-for/good-for';
import { usableFoods } from '@/features/inventory/freshness';
import { useStock } from '@/features/shopping/queries';
import type { DateKey } from '@/utils/dates';

import { FactCard } from './fact-card';

/** One thing a food is good for, a new one each day. */
export function TodayFact({
  today,
  here,
}: {
  today: DateKey;
  /** In its own section. */ here?: boolean;
}) {
  const { preferences } = useAccount();
  const stock = useStock().data ?? [];
  const fact = factForToday(preferences, today);
  if (!fact) return null;
  return (
    <Section
      title="Good food fact"
      space="none"
      aside={
        !here && (
          <Button
            variant="text"
            label="More facts"
            href={{ pathname: '/recipes', params: { section: 'good' } }}
          />
        )
      }
    >
      <View role="list" style={styles.list}>
        <FactCard withTopic fact={fact} home={isHere(fact, usableFoods(stock, today))} />
      </View>
      {here && (
        <AppText variant="label" style={styles.next}>
          A new one tomorrow.
        </AppText>
      )}
    </Section>
  );
}

const styles = StyleSheet.create({
  list: { flexGrow: 1 },
  next: { marginTop: 8 },
});
