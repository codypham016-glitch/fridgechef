import { View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { ChefSays } from '@/components/common/chef';
import { Button } from '@/components/common/button';
import { Screen } from '@/components/common/screen';
import { spacing } from '@/constants/theme';

export default function NotFoundScreen() {
  return (
    <Screen>
      <View style={{ marginVertical: spacing.xl }}>
        <ChefSays mood="worried">
          <AppText variant="title" headingLevel={1}>
            There&apos;s no page here
          </AppText>
        </ChefSays>
      </View>
      <Button label="Go to Kitchen" href="/" replace style={{ alignSelf: 'flex-start' }} />
    </Screen>
  );
}
