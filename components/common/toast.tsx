import CircleCheck from 'lucide-react-native/icons/circle-check';
import { createContext, use, useCallback, useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, isWeb, radius, shadows, spacing } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';

import { AppText } from './app-text';

const VISIBLE_MS = 4000;
/** Keeps messages above the bottom tabs on phones. */
const TAB_BAR_CLEARANCE = 76;

const ToastContext = createContext<((message: string) => void) | null>(null);

/** Short confirmations that something worked. Errors belong next to what failed instead. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const insets = useSafeAreaInsets();
  const mobile = useBreakpoint() === 'mobile';

  const show = useCallback((message: string) => {
    setToast((previous) => ({ id: (previous?.id ?? 0) + 1, message }));
    // Browsers announce the live region below.
    if (!isWeb) AccessibilityInfo.announceForAccessibility(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext value={show}>
      {children}
      <View
        role="status"
        aria-live="polite"
        pointerEvents="none"
        style={[
          styles.region,
          { bottom: insets.bottom + (mobile ? TAB_BAR_CLEARANCE : spacing.xl) },
        ]}
      >
        {toast && (
          <View key={toast.id} style={styles.toast}>
            <CircleCheck size={20} color={colors.onForestMuted} aria-hidden />
            <AppText variant="label" color="onForest" style={styles.message}>
              {toast.message}
            </AppText>
          </View>
        )}
      </View>
    </ToastContext>
  );
}

export function useToast() {
  const show = use(ToastContext);
  if (!show) throw new Error('useToast must be used inside ToastProvider');
  return show;
}

const styles = StyleSheet.create({
  region: { position: 'absolute', left: spacing.lg, right: spacing.lg, alignItems: 'center' },
  toast: {
    maxWidth: 440,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.control,
    backgroundColor: colors.forestDeep,
    ...shadows.toast,
  },
  message: { flexShrink: 1 },
});
