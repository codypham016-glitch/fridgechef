import CalendarDays from 'lucide-react-native/icons/calendar-days';

import { ComingSoon } from '@/components/common/coming-soon';

export default function PlannerScreen() {
  return (
    <ComingSoon
      title="Meal Planner"
      subtitle="A week of meals that share ingredients."
      icon={CalendarDays}
      plans={[
        'Schedule breakfast, lunch and dinner across the week',
        'Fill a week from what you own, your budget and your schedule',
        'Turn the plan into a shopping list of only what you need',
      ]}
    />
  );
}
