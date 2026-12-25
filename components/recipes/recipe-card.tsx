import Bookmark from 'lucide-react-native/icons/bookmark';
import Check from 'lucide-react-native/icons/check';
import Clock from 'lucide-react-native/icons/clock';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Touchable } from '@/components/common/touchable';
import { colors, radius, spacing } from '@/constants/theme';
import {
  describeMatch,
  describeMissing,
  difficultyLabels,
  formatMinutes,
  totalMinutes,
  type RecipeCard as Card,
} from '@/features/recipes/browse';
import { categoryOf } from '@/features/recipes/match';
import type { StockItem } from '@/services/shopping';

import { RecipePicture } from './recipe-picture';
import { ToBuy } from './to-buy';

/** A recipe at a glance: what goes in, how long it takes, and what is already at home. */
export function RecipeCard({ card, stock }: { card: Card; stock: readonly StockItem[] }) {
  const { recipe, match, lacks } = card;
  const missing = describeMissing(match.missing);
  const soon = match.usesSoon[0];
  return (
    <View role="listitem" style={styles.card}>
      <Touchable
        squish
        href={{ pathname: '/recipes/[id]', params: { id: recipe.id } }}
        baseStyle={styles.link}
        hoverStyle={styles.active}
        pressedStyle={styles.active}
      >
        <RecipePicture recipe={recipe} stock={stock} height={150} />
        <View style={styles.text}>
          <AppText variant="heading" numberOfLines={3}>
            {recipe.title}
          </AppText>
          <View style={styles.line}>
            <Clock size={16} color={colors.inkSoft} aria-hidden />
            <AppText variant="label">{formatMinutes(totalMinutes(recipe))}</AppText>
            <AppText variant="label">{difficultyLabels[recipe.difficulty]}</AppText>
          </View>
          <View style={styles.match}>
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
        </View>
        {/* After the text, so screen readers start with the name. */}
        <View style={styles.badges}>
          {soon ? (
            <View style={styles.soon}>
              <AppText variant="label" color="night" numberOfLines={1}>
                Use soon: {soon}
              </AppText>
            </View>
          ) : (
            <View />
          )}
          {recipe.is_favorite && (
            <View role="img" aria-label="Saved" style={styles.saved}>
              <Bookmark size={16} color={colors.leaf} fill={colors.leaf} aria-hidden />
            </View>
          )}
        </View>
      </Touchable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexGrow: 1,
    borderRadius: radius.card,
    backgroundColor: colors.raised,
    overflow: 'hidden',
  },
  link: { flexGrow: 1 },
  active: { opacity: 0.9 },
  text: { flexGrow: 1, padding: spacing.lg, gap: spacing.xs + 2 },
  line: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  match: { marginTop: spacing.xs, gap: spacing.xs },
  fill: { flex: 1 },
  badges: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    right: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  soon: {
    flexShrink: 1,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.orange,
  },
  saved: { padding: 6, borderRadius: radius.pill, backgroundColor: colors.raised },
});
