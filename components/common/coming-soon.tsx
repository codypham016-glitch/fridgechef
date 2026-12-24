import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/constants/theme';

import { AppText } from './app-text';
import { Button } from './button';
import { Panel } from './panel';
import { PageHeader, Screen } from './screen';

/** An honest stand-in for a primary section that has not been built yet. */
export function ComingSoon(props: {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  plans: readonly string[];
}) {
  const Icon = props.icon;
  return (
    <Screen>
      <PageHeader title={props.title} subtitle={props.subtitle} />
      <Panel style={styles.panel}>
        <View style={styles.icon}>
          <Icon size={28} color={colors.forest} aria-hidden />
        </View>
        <View style={styles.text}>
          <AppText variant="title" headingLevel={2}>
            We&apos;re still building this
          </AppText>
          <AppText color="inkMuted">When it&apos;s ready, you&apos;ll be able to:</AppText>
        </View>
        <View role="list" style={styles.list}>
          {props.plans.map((plan) => (
            <View role="listitem" key={plan} style={styles.item}>
              <View style={styles.bullet} />
              <AppText style={styles.itemText}>{plan}</AppText>
            </View>
          ))}
        </View>
        <AppText color="inkMuted">
          What you add to My Kitchen now will be used here, so it&apos;s a good place to start.
        </AppText>
        <Button label="Go to My Kitchen" href="/kitchen" style={styles.button} />
      </Panel>
    </Screen>
  );
}

const styles = StyleSheet.create({
  panel: { maxWidth: 640 },
  icon: {
    width: 56,
    height: 56,
    borderRadius: radius.control,
    backgroundColor: colors.sage,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { gap: spacing.xs },
  list: { gap: spacing.md },
  item: { flexDirection: 'row', gap: spacing.md },
  bullet: { width: 8, height: 8, marginTop: 8, borderRadius: 2, backgroundColor: colors.amber },
  itemText: { flex: 1 },
  button: { alignSelf: 'flex-start' },
});
