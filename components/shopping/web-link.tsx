import { Linking } from 'react-native';

import { Button } from '@/components/common/button';
import { useToast } from '@/components/common/toast';

/** Opens a page outside the app: a new tab on the web, the browser or the maps app on a phone. */
export function WebLink({ label, subject, url }: { label: string; subject: string; url: string }) {
  const toast = useToast();
  return (
    <Button
      variant="text"
      label={label}
      subject={subject}
      onPress={() =>
        Linking.openURL(url).catch(() => toast("We couldn't open that page.", { tone: 'error' }))
      }
    />
  );
}
