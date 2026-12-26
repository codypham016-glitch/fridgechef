import { brand } from '@/constants/brand';
import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ListCard, ListRow, Section } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { goalOptions } from '@/features/nutrition/goals';
import { useClose } from '@/hooks/use-close';

export default function NutritionScreen() {
  return (
    <Screen title="About nutrition" onBack={useClose('/profile')}>
      <Section title="Where the numbers come from" space="lg">
        <AppText>
          {brand.name} adds up the ingredients of a recipe with values for raw food from the US
          Department of Agriculture (FoodData Central, SR Legacy, 2018). AI writes many of the
          recipes, but never the numbers.
        </AppText>
      </Section>
      <Section title="What they leave out" space="lg">
        <AppText>
          They are estimates. Brands and sizes differ, and cooking changes food. An ingredient we
          have no value for is named and not guessed, and &quot;at least&quot; means the real value
          is higher. Salt you add to taste isn&apos;t counted.
        </AppText>
      </Section>
      <Section title="Calories and what you ate" space="lg">
        <AppText>
          Calories are worked out from protein, carbohydrates and fat: 4 for a gram of the first two
          and 9 for a gram of fat. For a scanned product they come from its label in Open Food
          Facts, which people fill in and which can be wrong. Foods and dishes you search for have
          the values and usual amounts of the USDA&apos;s FNDDS survey table. Reading a photo or a
          description only finds out what it is and how much, so check that. {brand.name} never says
          how much you should eat. If you want to compare a day with a number, it is one you choose.
          Exercise is not taken off what you ate.
        </AppText>
        <Button variant="text" label="What I ate" href="/diary" />
      </Section>
      <Section title="Food goals" space="lg">
        <ListCard label="Food goals">
          {goalOptions.map(({ value, label, about }) => (
            <ListRow key={value} title={label} detail={<AppText variant="fine">{about}</AppText>} />
          ))}
        </ListCard>
        <Button variant="text" label="Choose your goals" href="/settings/preferences" />
      </Section>
      <Section title="What food is good for" space="lg">
        <AppText>
          Every fact names its source: medical journals, the National Institutes of Health and other
          health authorities. We also say how sure it is. &quot;Seen in large studies&quot; means
          that people who eat it are healthier, which doesn&apos;t prove that the food is the
          reason. &quot;Early research&quot; means few people took part, or that it was tried once.
        </AppText>
        <Button
          variant="text"
          label="See what food is good for"
          href={{ pathname: '/recipes', params: { section: 'good' } }}
        />
      </Section>
      <Section title="If you have a medical condition" space="lg">
        <AppText>
          This is general information. It doesn&apos;t replace a diet from your doctor or dietitian,
          so follow their advice, also when a recipe here says something else. {brand.name}{' '}
          doesn&apos;t ask about conditions. You can enter allergies and foods to avoid.
        </AppText>
      </Section>
    </Screen>
  );
}
