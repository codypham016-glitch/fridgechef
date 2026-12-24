import { useState } from 'react';
import { View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorNote } from '@/components/common/feedback';
import { spacing } from '@/constants/theme';
import { authErrorMessage } from '@/features/auth/errors';
import { resendConfirmation } from '@/services/auth';

export function ResendConfirmation({ email }: { email: string }) {
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState<string | null>(null);

  async function send() {
    setState('sending');
    setError(null);
    try {
      await resendConfirmation(email);
      setState('sent');
    } catch (cause) {
      setError(authErrorMessage(cause));
      setState('idle');
    }
  }

  return (
    <View style={{ gap: spacing.md }}>
      {state === 'sent' && <AppText role="status">{`We sent another link to ${email}.`}</AppText>}
      {error && <ErrorNote>{error}</ErrorNote>}
      <Button
        label="Send the link again"
        loading={state === 'sending'}
        loadingLabel="Sending"
        onPress={send}
      />
    </View>
  );
}
