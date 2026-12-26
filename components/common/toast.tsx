import CircleAlert from 'lucide-react-native/icons/circle-alert';
import CircleCheck from 'lucide-react-native/icons/circle-check';
import { createContext, use, useCallback, useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, floatShadow, isWeb, MIN_TOUCH_TARGET, radius, spacing } from '@/constants/theme';
import { BAR_HEIGHT } from '@/hooks/use-bar-clearance';
import { useBreakpoint } from '@/hooks/use-breakpoint';

import { AppText } from './app-text';
import { Appear } from './motion';
import { Touchable } from './touchable';

const VISIBLE_MS = 4000;
/** Longer when there is something to press. */
const ACTION_VISIBLE_MS = 10_000;
/** Keeps messages above the bottom tabs on phones. */
const TAB_BAR_CLEARANCE = BAR_HEIGHT + spacing.xl;

type ToastOptions = {
  action?: { label: string; onPress: () => void };
  /** Only for failures with no screen left to show them on. */
  tone?: 'success' | 'error';
};
type ShowToast = (message: string, options?: ToastOptions) => void;

const ToastContext = createContext<ShowToast | null>(null);

/** Short confirmations that something worked. Other errors belong next to what failed. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<({ id: number; message: string } & ToastOptions) | null>(null);
  const insets = useSafeAreaInsets();
  const mobile = useBreakpoint() === 'mobile';

  const show = useCallback<ShowToast>((message, options) => {
    setToast((previous) => ({ ...options, id: (previous?.id ?? 0) + 1, message }));
    // Browsers announce the live region below.
    if (!isWeb) AccessibilityInfo.announceForAccessibility(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), toast.action ? ACTION_VISIBLE_MS : VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  const action = toast?.action;
  const Icon = toast?.tone === 'error' ? CircleAlert : CircleCheck;

  return (
    <ToastContext value={show}>
      {children}
      <View
        role="status"
        aria-live="polite"
        pointerEvents="box-none"
        style={[
          styles.region,
          { bottom: insets.bottom + (mobile ? TAB_BAR_CLEARANCE : spacing.lg) },
        ]}
      >
        {toast && (
          <Appear key={toast.id} style={styles.toast}>
            <Icon size={20} color={colors.raised} aria-hidden />
            <AppText variant="strong" color="raised" style={styles.message}>
              {toast.message}
            </AppText>
            {action && (
              <Touchable
                accessibilityRole="button"
                accessibilityLabel={action.label}
                onPress={() => {
                  setToast(null);
                  action.onPress();
                }}
                baseStyle={styles.action}
                hoverStyle={styles.actionHover}
                pressedStyle={styles.actionHover}
              >
                <AppText variant="strong" color="raised" style={styles.actionText}>
                  {action.label}
                </AppText>
              </Touchable>
            )}
          </Appear>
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
    backgroundColor: colors.ink,
    ...floatShadow,
  },
  message: { flexShrink: 1 },
  action: {
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    marginVertical: -spacing.sm,
    marginRight: -spacing.sm,
  },
  actionHover: { opacity: 0.85 },
  actionText: { textDecorationLine: 'underline' },
});
