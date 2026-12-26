import type { Href } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';
import Camera from 'lucide-react-native/icons/camera';
import MessageCircle from 'lucide-react-native/icons/message-circle';
import PencilLine from 'lucide-react-native/icons/pencil-line';
import ScanBarcode from 'lucide-react-native/icons/scan-barcode';
import Search from 'lucide-react-native/icons/search';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Touchable } from '@/components/common/touchable';
import { colors, radius, spacing } from '@/constants/theme';
import type { MealTime } from '@/services/food-log';
import type { DateKey } from '@/utils/dates';

/** The ways to write down a meal, side by side. The last one searches or, on the search itself, types. */
export function QuickWays(props: { date?: DateKey; meal: MealTime; onType?: () => void }) {
  const params = { meal: props.meal, ...(props.date && { date: props.date }) };
  return (
    <View role="group" aria-label="Add what I ate" style={styles.row}>
      <Way
        icon={Camera}
        label="Photo"
        href={{ pathname: '/diary/read', params: { ...params, way: 'photo' } }}
      />
      <Way
        icon={MessageCircle}
        label="Describe"
        href={{ pathname: '/diary/read', params: { ...params, way: 'words' } }}
      />
      <Way
        icon={ScanBarcode}
        label="Barcode"
        href={{ pathname: '/ingredients/scan', params: { ...params, for: 'diary' } }}
      />
      {props.onType ? (
        <Way icon={PencilLine} label="Type it in" onPress={props.onType} />
      ) : (
        <Way icon={Search} label="Search" href={{ pathname: '/diary/add', params }} />
      )}
    </View>
  );
}

function Way({
  icon: Icon,
  label,
  ...action
}: { icon: LucideIcon; label: string } & (
  { href: Href; onPress?: never } | { onPress: () => void; href?: never }
)) {
  return (
    <Touchable
      squish
      {...action}
      accessibilityRole="button"
      accessibilityLabel={label}
      baseStyle={styles.way}
      hoverStyle={styles.active}
      pressedStyle={styles.active}
    >
      <Icon size={26} color={colors.leaf} strokeWidth={2} aria-hidden />
      <AppText variant="label" color="ink" style={styles.label}>
        {label}
      </AppText>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  way: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: colors.rule,
    backgroundColor: colors.raised,
  },
  active: { backgroundColor: colors.neutral },
  label: { textAlign: 'center' },
});
