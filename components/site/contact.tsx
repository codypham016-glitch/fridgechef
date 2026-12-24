import * as Linking from 'expo-linking';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { company } from '@/constants/company';
import { spacing } from '@/constants/theme';

/** Opens an email to support. The address is always readable, for devices without a mail app. */
export function Contact(props: { label: string; subject: string; body?: string }) {
  const [failed, setFailed] = useState(false);
  const { supportEmail } = company;
  if (!supportEmail) return <AppText>There is no support address yet.</AppText>;
  const query = [
    `subject=${encodeURIComponent(props.subject)}`,
    props.body && `body=${encodeURIComponent(props.body)}`,
  ]
    .filter(Boolean)
    .join('&');
  return (
    <View style={{ gap: spacing.sm, alignItems: 'flex-start' }}>
      <Button
        variant="secondary"
        label={props.label}
        onPress={() =>
          Linking.openURL(`mailto:${supportEmail}?${query}`).catch(() => setFailed(true))
        }
      />
      <AppText selectable>{failed ? `Write to ${supportEmail}` : supportEmail}</AppText>
    </View>
  );
}
