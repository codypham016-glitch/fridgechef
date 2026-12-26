import { useLocalSearchParams } from 'expo-router';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/common/button';
import { ErrorNote } from '@/components/common/feedback';
import { Section } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { useToast } from '@/components/common/toast';
import { FactCards } from '@/components/good-for/fact-card';
import { GoodDishes } from '@/components/good-for/good-dishes';
import { FinePrint } from '@/components/good-for/good-for-you';
import { AddChips } from '@/components/shopping/add-chips';
import { factTopics, type FactTopic } from '@/constants/food-facts';
import { spacing } from '@/constants/theme';
import { useAccount } from '@/features/auth/use-account';
import { isHere, factsAbout, isTopic } from '@/features/good-for/good-for';
import { usableFoods } from '@/features/inventory/freshness';
import { matchKey } from '@/features/recipes/match';
import { chooseAisle } from '@/features/shopping/list';
import { useAddItem, useShoppingList, useStock } from '@/features/shopping/queries';
import { useRequestId } from '@/hooks/use-busy';
import { useClose } from '@/hooks/use-close';
import { useNow } from '@/hooks/use-now';
import { requestErrorMessage } from '@/utils/errors';

export default function GoodForScreen() {
  const { topic } = useLocalSearchParams<{ topic: string }>();
  const close = useClose({ pathname: '/recipes', params: { section: 'good' } });
  if (!isTopic(topic)) {
    return (
      <Screen title="There is no such page" onBack={close}>
        <Button
          label="See what food is good for"
          href={{ pathname: '/recipes', params: { section: 'good' } }}
          replace
          style={styles.start}
        />
      </Screen>
    );
  }
  const { title, about } = factTopics[topic];
  return (
    <Screen wide title={title} summary={about} onBack={close}>
      <TopicPage key={topic} topic={topic} />
    </Screen>
  );
}

function TopicPage({ topic }: { topic: FactTopic }) {
  const { preferences } = useAccount();
  const { today } = useNow();
  const stock = useStock().data;
  const facts = factsAbout(topic, preferences);
  const here = usableFoods(stock ?? [], today);
  const shown = facts.map((fact) => ({ fact, home: isHere(fact, here) }));
  const info = factTopics[topic];
  return (
    <>
      <FactCards label={info.title} facts={shown} />
      {stock && (
        <PutOnList names={shown.filter(({ home }) => !home).map(({ fact }) => fact.food)} />
      )}
      <GoodDishes title="Dishes with these" facts={facts} limit={6} today={today} />
      <FinePrint care={'care' in info ? info.care : undefined} />
    </>
  );
}

/** What isn't at home or on the list yet, to buy with one tap. */
function PutOnList({ names }: { names: readonly string[] }) {
  const list = useShoppingList().data;
  const stock = useStock().data ?? [];
  const add = useAddItem();
  const requests = useRequestId();
  const toast = useToast();
  if (!list) return null;
  const listed = new Set(list.map((item) => matchKey(item.ingredient_name)));
  const left = names.filter((name) => !listed.has(matchKey(name)));
  if (left.length === 0) return null;

  function put(name: string) {
    const aisle = chooseAisle(name, null, { purchases: [], stock });
    add.mutate(
      { name, quantity: null, unit: null, aisle, request: requests.idFor(name) },
      {
        onSuccess: () => {
          requests.done(name);
          toast(`${name} added to your list`);
        },
      },
    );
  }

  return (
    <Section title="Put some on your shopping list">
      <AddChips label="Put some on your shopping list" names={left} onAdd={put} />
      {add.isError && <ErrorNote>{requestErrorMessage('add that to your list')()}</ErrorNote>}
    </Section>
  );
}

const styles = StyleSheet.create({
  start: { alignSelf: 'flex-start', marginTop: spacing.xl },
});
