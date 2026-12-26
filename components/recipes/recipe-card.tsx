import Bookmark from 'lucide-react-native/icons/bookmark';
import Check from 'lucide-react-native/icons/check';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Touchable } from '@/components/common/touchable';
import { colors, radius, spacing } from '@/constants/theme';
import {
  describeMatch,
  describeMissing,
  describeUseUp,
  difficultyLabels,
  formatMinutes,
  totalMinutes,
  type RecipeCard as Card,
} from '@/features/recipes/browse';
import { categoryOf } from '@/features/recipes/match';
import type { StockItem } from '@/services/shopping';

import type { Sticker } from './meal-picture';
import { RecipePicture } from './recipe-picture';
import { ToBuy } from './to-buy';

/** Food from this kitchen that goes into the dish, for the edge of its photo. */
export const stickersOf = ({ match }: Pick<Card, 'match'>): Sticker[] =>
  match.ingredients
    .filter(({ status }) => status === 'have' || status === 'check' || status === 'short')
    // What is due soonest first, so it is never the one left out.
    .sort((a, b) => (a.daysLeft ?? 99) - (b.daysLeft ?? 99))
    .map((item) => ({ name: item.ingredient_name, missing: false }));

/**
 * A recipe at a glance: the dish, why it is suggested, how long it takes and what is at home. `lead` is
 * the one that suits best: larger, and beside its picture where there is room.
 */
export function RecipeCard(props: {
  card: Card;
  stock: readonly StockItem[];
  lead?: 'stacked' | 'beside';
  /** On a cuisine's page, where it counts. */
  cooked?: boolean;
}) {
  const { card, stock, lead, cooked } = props;
  const { recipe, match, lacks } = card;
  const missing = describeMissing(match.missing);
  const useUp = describeUseUp(match);
  return (
    <View role="listitem" style={styles.card}>
      <Touchable
        squish
        href={{ pathname: '/recipes/[id]', params: { id: recipe.id } }}
        baseStyle={[styles.link, lead === 'beside' && styles.beside]}
        hoverStyle={styles.active}
        pressedStyle={styles.active}
      >
        <View style={lead === 'beside' && styles.half}>
          <RecipePicture recipe={recipe} stickers={stickersOf(card)} ratio={lead ? 3 / 2 : 4 / 3} />
          {recipe.is_favorite && (
            <View role="img" aria-label="Saved" style={styles.saved}>
              <Bookmark size={16} color={colors.leaf} fill={colors.leaf} aria-hidden />
            </View>
          )}
        </View>
        <View style={[styles.text, lead === 'beside' && styles.besideText]}>
          <AppText variant={lead ? 'title' : 'heading'} numberOfLines={3}>
            {recipe.title}
          </AppText>
          {lead === 'beside' && <AppText numberOfLines={3}>{recipe.description}</AppText>}
          <AppText variant="label">
            {formatMinutes(totalMinutes(recipe))},{' '}
            {difficultyLabels[recipe.difficulty].toLowerCase()}
          </AppText>
          {cooked && (
            <View style={styles.cooked}>
              <AppText variant="label" color="leaf">
                You cooked this
              </AppText>
            </View>
          )}
          {useUp && (
            <View style={styles.useUp}>
              <AppText variant="label" color="night">
                {useUp}
              </AppText>
            </View>
          )}
          <View style={styles.line}>
            <Check size={18} strokeWidth={2.6} color={colors.leaf} aria-hidden />
            <AppText variant="strong" color="leaf" style={styles.fill}>
              {describeMatch(match)}
            </AppText>
          </View>
          {lacks.length > 0 && (
            <AppText variant="label">No {lacks[0]!.toLowerCase()} in your kitchen</AppText>
          )}
          {missing && (
            <ToBuy
              foods={match.missing.map(({ ingredient_name: name }) => ({
                name,
                category: categoryOf(name, stock),
              }))}
              text={missing}
            />
          )}
        </View>
      </Touchable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexGrow: 1 },
  link: { flexGrow: 1, borderRadius: radius.card },
  beside: { flexDirection: 'row', alignItems: 'center', gap: spacing.xl },
  half: { flex: 1.15, minWidth: 0 },
  besideText: { flex: 1, minWidth: 0, paddingTop: 0 },
  active: { opacity: 0.88 },
  text: { paddingTop: spacing.xl, paddingBottom: spacing.lg, gap: spacing.xs + 2 },
  line: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs + 2 },
  fill: { flex: 1 },
  useUp: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.orangeTint,
  },
  cooked: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.forestTint,
  },
  saved: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    padding: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.raised,
  },
});
