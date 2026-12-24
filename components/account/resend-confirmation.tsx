import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/common/button';
import { Notice } from '@/components/common/feedback';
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
      {state === 'sent' && <Notice tone="success">{`We sent another link to ${email}.`}</Notice>}
      {error && <Notice tone="error">{error}</Notice>}
      <Button
        variant="secondary"
        label="Send the link again"
        loading={state === 'sending'}
        loadingLabel="Sending"
        onPress={send}
      />
    </View>
  );
}
