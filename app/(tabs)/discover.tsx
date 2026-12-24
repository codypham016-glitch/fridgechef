import Compass from 'lucide-react-native/icons/compass';

import { ComingSoon } from '@/components/common/coming-soon';

export default function DiscoverScreen() {
  return (
    <ComingSoon
      title="Discover"
      subtitle="Recipes that start with what you already have."
      icon={Compass}
      plans={[
        'Get recipe ideas from the ingredients in your kitchen',
        "See exactly what you have and what you're missing before you cook",
        'Put food that needs using first at the front of the queue',
      ]}
    />
  );
}
