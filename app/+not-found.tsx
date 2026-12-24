import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Screen } from '@/components/common/screen';
import { spacing } from '@/constants/theme';

export default function NotFoundScreen() {
  return (
    <Screen>
      <AppText variant="title" headingLevel={1} style={{ marginVertical: spacing.xl }}>
        There&apos;s no page here
      </AppText>
      <Button label="Go to Kitchen" href="/" replace style={{ alignSelf: 'flex-start' }} />
    </Screen>
  );
}
