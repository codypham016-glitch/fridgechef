import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Section } from '@/components/common/list';
import { FoodPicture } from '@/components/inventory/food-picture';
import { factTopics } from '@/constants/food-facts';
import { spacing } from '@/constants/theme';
import { factsOfFood, goodInDish, saltTip, type NamedFact } from '@/features/good-for/good-for';
import { categoryOf } from '@/features/inventory/starters';
import type { Recipe } from '@/services/recipes';

import { SourceLine } from './fact-card';

/** What in a dish is good for what. Shows nothing for a dish that isn't one to encourage. */
export function GoodInIt({ recipe }: { recipe: Recipe }) {
  const facts = goodInDish(recipe, 3);
  if (facts.length === 0) return null;
  const tip = saltTip(recipe);
  return (
    <Facts title="Good for you" facts={facts}>
      {tip && <AppText variant="strong">Make it even better: {tip}</AppText>}
    </Facts>
  );
}

/** What one food in the kitchen is good for. */
export function FoodFacts({ name }: { name: string }) {
  const facts = factsOfFood(name).map((fact) => ({ fact, name }));
  return facts.length > 0 ? <Facts title="What it's good for" facts={facts} /> : null;
}

function Facts(props: { title: string; facts: readonly NamedFact[]; children?: React.ReactNode }) {
  return (
    <Section title={props.title}>
      <View style={styles.part}>
        <View role="list" aria-label={props.title} style={styles.list}>
          {props.facts.map(({ fact, name }) => (
            <View key={fact.id} role="listitem" style={styles.fact}>
              <FoodPicture name={name} category={categoryOf(name)} size={56} />
              <View style={styles.text}>
                <AppText variant="strong">
                  {name}, {factTopics[fact.topic].title.replace('Good', 'good')}
                </AppText>
                <AppText>{fact.text}</AppText>
                <SourceLine {...fact} subject={name} />
              </View>
            </View>
          ))}
        </View>
        {props.children}
        <Button
          variant="text"
          label="More about what food is good for"
          href={{ pathname: '/recipes', params: { section: 'good' } }}
        />
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  part: { gap: spacing.md },
  list: { gap: spacing.md },
  fact: { flexDirection: 'row', gap: spacing.md },
  text: { flex: 1, minWidth: 0 },
});
