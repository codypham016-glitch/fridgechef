import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Section } from '@/components/common/list';
import { useAccount } from '@/features/auth/use-account';
import { mealAt, totalOf } from '@/features/diary/diary';
import { useDiaryWeek } from '@/features/diary/queries';
import type { DateKey } from '@/utils/dates';

import { DayBlock, DayTotalFigure } from './day-total';
import { QuickWays } from './quick-ways';

/** The day so far, and the ways to add to it. Before anything is written down it only offers to start. */
export function TodayEaten({ today }: { today: DateKey }) {
  const { preferences } = useAccount();
  const { data } = useDiaryWeek(today);
  if (!data) return null;
  const entries = data.filter((entry) => entry.eaten_on === today);
  return (
    <Section
      title="Eaten today"
      space="none"
      aside={<Button variant="text" label="My day" subject="what I ate" href="/diary" />}
    >
      <DayBlock>
        {entries.length > 0 ? (
          <DayTotalFigure
            total={totalOf(entries)}
            daily={preferences.daily_calories}
            targets={preferences}
          />
        ) : (
          <AppText>Keep track of calories, protein, carbs and fat, if you like to.</AppText>
        )}
        <QuickWays meal={mealAt(new Date().getHours())} />
      </DayBlock>
    </Section>
  );
}
