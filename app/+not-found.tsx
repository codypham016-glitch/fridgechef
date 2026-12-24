import { Button } from '@/components/common/button';
import { PageHeader, Screen } from '@/components/common/screen';

export default function NotFoundScreen() {
  return (
    <Screen narrow>
      <PageHeader
        title="Page not found"
        subtitle="The address may be mistyped, or the page has moved."
      />
      <Button label="Go to Home" href="/" replace />
    </Screen>
  );
}
