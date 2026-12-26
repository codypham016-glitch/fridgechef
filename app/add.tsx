import type { Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Screen } from '@/components/common/screen';
import { Touchable } from '@/components/common/touchable';
import { FoodDrawing } from '@/components/inventory/food-drawing';
import { foodColors, radius, rooms, spacing } from '@/constants/theme';
import { findDrawing } from '@/features/inventory/food-picture';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useClose } from '@/hooks/use-close';

type Way = { label: string; detail: string; href: Href };

const kitchen: readonly Way[] = [
  { label: 'Pick from pictures', detail: 'Tap everything you brought home', href: '/groceries' },
  { label: 'Scan a barcode', detail: 'For anything in a package', href: '/ingredients/scan' },
  { label: 'Type or photograph a list', detail: 'Many at once', href: '/ingredients/several' },
  { label: 'Write one down', detail: 'With an amount and a date', href: '/ingredients/new' },
];

const others: readonly (Way & { food: string; color: string })[] = [
  {
    label: 'Something to buy',
    detail: 'Goes on your shopping list',
    href: { pathname: '/groceries', params: { to: 'shopping' } },
    food: 'Bananas',
    color: rooms.shopping.wall,
  },
  {
    label: 'A recipe',
    detail: 'From a link, a caption or your head',
    href: '/recipes/import',
    food: 'Tomatoes',
    color: rooms.recipes.wall,
  },
  {
    label: 'What I ate',
    detail: 'For your day in calories',
    href: '/diary/add',
    food: 'Avocado',
    color: foodColors.blue.tile,
  },
  {
    label: 'A price I saw',
    detail: 'So you know the cheapest store',
    href: '/shopping/prices',
    food: 'Eggs',
    color: rooms.today.wall,
  },
];

/** Behind the + in the navigation: every way to add something, in one place. */
export default function AddScreen() {
  const close = useClose('/');
  const wide = useBreakpoint() !== 'mobile';
  return (
    <Screen wide title="What are you adding?" onBack={close}>
      <View style={[styles.page, wide && styles.beside]}>
        <View
          role="region"
          aria-label="Food for my kitchen"
          style={[styles.food, wide && styles.half]}
        >
          <AppText variant="title" headingLevel={2}>
            Food for my kitchen
          </AppText>
          <View style={styles.ways}>
            {kitchen.map(({ label, detail, href }) => (
              <Touchable
                key={label}
                squish
                href={href}
                replace
                accessibilityLabel={`${label}. ${detail}`}
                baseStyle={styles.way}
                hoverStyle={styles.dim}
                pressedStyle={styles.dim}
              >
                <AppText variant="heading">{label}</AppText>
                <AppText color="inkSoft">{detail}</AppText>
              </Touchable>
            ))}
          </View>
        </View>
        <View style={[styles.others, wide && styles.half]}>
          {others.map(({ label, detail, href, food, color }) => {
            const drawing = findDrawing(food);
            return (
              <Touchable
                key={label}
                squish
                href={href}
                replace
                accessibilityLabel={`${label}. ${detail}`}
                baseStyle={[styles.other, { backgroundColor: color }]}
                hoverStyle={styles.dim}
                pressedStyle={styles.dim}
              >
                <View style={styles.words}>
                  <AppText variant="heading">{label}</AppText>
                  <AppText color="headerSoft">{detail}</AppText>
                </View>
                {drawing && <FoodDrawing drawing={drawing} size={72} mood="happy" />}
              </Touchable>
            );
          })}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { gap: spacing.md },
  beside: { flexDirection: 'row', alignItems: 'stretch' },
  half: { flex: 1, minWidth: 0 },
  food: {
    padding: spacing.lg,
    gap: spacing.lg,
    borderRadius: radius.sheet,
    backgroundColor: rooms.kitchen.wall,
  },
  ways: { flexGrow: 1, gap: spacing.sm },
  way: {
    flexGrow: 1,
    minHeight: 76,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.control,
    backgroundColor: rooms.kitchen.floor,
  },
  others: { gap: spacing.md },
  other: {
    flexGrow: 1,
    minHeight: 100,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.sheet,
  },
  words: { flex: 1, minWidth: 0 },
  dim: { opacity: 0.88 },
});
