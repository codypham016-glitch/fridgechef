import { useRouter } from 'expo-router';
import { Component, type ReactNode } from 'react';

import { isWeb } from '@/constants/theme';
import { reportError } from '@/services/error-reports';

import { Button } from './button';
import { ErrorState } from './feedback';
import { Screen } from './screen';

/**
 * Keeps a screen that can't be shown from taking the rest of the app with it. On the web each screen
 * is downloaded when it first opens, so this happens whenever the connection drops.
 */
export class ScreenBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidCatch(error: Error) {
    reportError(error);
  }

  retry = () => {
    if (!isWeb) this.setState({ failed: false });
    // A failed download is remembered until the page is loaded again, which needs a connection.
    else if (navigator.onLine) window.location.reload();
  };

  override render() {
    return this.state.failed ? <Failed onRetry={this.retry} /> : this.props.children;
  }
}

function Failed({ onRetry }: { onRetry: () => void }) {
  const router = useRouter();
  return (
    <Screen>
      {router.canGoBack() && <Button variant="text" label="Back" onPress={() => router.back()} />}
      <ErrorState
        message="This page didn't load. Check your connection and try again."
        onRetry={onRetry}
      />
    </Screen>
  );
}
