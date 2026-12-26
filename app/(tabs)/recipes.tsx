import { useLocalSearchParams, useRouter } from 'expo-router';

import { Button } from '@/components/common/button';
import { PillTabs } from '@/components/common/pill-tabs';
import { TabScreen } from '@/components/common/tab-screen';
import { GoodForYou } from '@/components/good-for/good-for-you';
import { WeekPlan } from '@/components/planner/week-plan';
import { RecipeBrowser } from '@/components/recipes/recipe-browser';
import { views } from '@/features/recipes/browse';
import { useNow } from '@/hooks/use-now';
import { isDateKey } from '@/utils/dates';

const sections = [
  { value: 'ideas', label: 'Recipes' },
  { value: 'week', label: 'My week' },
  { value: 'good', label: 'Good for you' },
] as const;

/** Finding something to cook, planning when to cook it, and what food is good for. The section is in the address. */
export default function RecipesScreen() {
  const params = useLocalSearchParams<{
    section?: string;
    start?: string;
    view?: string;
    use?: string;
  }>();
  const router = useRouter();
  const { today } = useNow();
  const section = sections.find(({ value }) => value === params.section)?.value ?? 'ideas';
  const start = params.start && isDateKey(params.start) ? params.start : today;

  return (
    <TabScreen
      room="recipes"
      title={sections.find(({ value }) => value === section)!.label}
      actions={
        section === 'week' ? (
          <Button
            variant="accent"
            label="Plan for me"
            href={{ pathname: '/plan/generate', params: { start } }}
          />
        ) : section === 'good' ? null : (
          <>
            <Button variant="secondary" label="Add your own" href="/recipes/import" />
            <Button variant="accent" label="Find recipes" href="/recipes/find" />
          </>
        )
      }
      tools={
        <PillTabs
          label="Section"
          options={sections}
          value={section}
          onChange={(value) => router.setParams({ section: value, start: undefined })}
        />
      }
    >
      {section === 'week' ? (
        <WeekPlan
          start={start}
          today={today}
          onStartChange={(next) => router.setParams({ start: next === today ? undefined : next })}
        />
      ) : section === 'good' ? (
        <GoodForYou today={today} />
      ) : (
        <RecipeBrowser
          key={`${params.view} ${params.use}`}
          use={params.use}
          first={views.find(({ value }) => value === params.view)?.value}
        />
      )}
    </TabScreen>
  );
}
