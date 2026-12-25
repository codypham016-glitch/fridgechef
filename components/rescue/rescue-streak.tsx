import Check from 'lucide-react-native/icons/check';
import Minus from 'lucide-react-native/icons/minus';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { colors, radius, spacing } from '@/constants/theme';
import { describeStreak } from '@/features/rescue/chef-says';
import type { RescueStreak } from '@/features/rescue/streak';
import type { Ingredient } from '@/services/inventory';
import type { DateKey } from '@/utils/dates';

type Dated = Pick<Ingredient, 'name' | 'expiration_date'>;

/** The weekly rescue streak and what keeps it going. Shows nothing until there is something to say. */
export function RescueStreakCard(props: {
  streak: RescueStreak | undefined;
  soon: readonly Dated[];
  past: readonly Dated[];
  today: DateKey;
}) {
  const { streak, ...kitchen } = props;
  const about = streak && describeStreak(streak, kitchen);
  if (!about) return null;
  return (
    <View role="region" aria-label="Rescue streak" style={styles.card}>
      <View style={styles.text}>
        <AppText variant="strong">{about.title}</AppText>
        <AppText variant="fine">{about.detail}</AppText>
      </View>
      {streak.weeks > 0 && <Weeks recent={streak.recent} />}
    </View>
  );
}

/** The last weeks as marks. The words beside them say the same, so screen readers skip these. */
function Weeks({ recent }: { recent: RescueStreak['recent'] }) {
  return (
    <View aria-hidden style={styles.weeks}>
      {recent.map(({ start, result }) => (
        <View
          key={start}
          style={[
            styles.week,
            result === 'saved' && styles.saved,
            result === 'open' && styles.open,
          ]}
        >
          {result === 'saved' ? (
            <Check size={14} strokeWidth={3} color={colors.night} />
          ) : (
            result !== 'open' && <Minus size={14} color={colors.inkSoft} />
          )}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    // With large text the marks go under the words.
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.xl,
    padding: spacing.lg,
    borderRadius: radius.card,
    backgroundColor: colors.raised,
  },
  text: { flexGrow: 1, flexShrink: 1, flexBasis: 150 },
  weeks: { flexDirection: 'row', gap: spacing.xs },
  week: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.neutral,
  },
  saved: { backgroundColor: colors.orange },
  open: { backgroundColor: 'transparent', borderWidth: 2, borderColor: colors.edge },
});
