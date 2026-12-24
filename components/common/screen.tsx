import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, layout, spacing } from '@/constants/theme';

/**
 * A scrolling page. It sets margins and safe areas only: each screen chooses its own vertical
 * rhythm, so that no two share a skeleton.
 */
export function Screen(props: {
  /** Artwork that runs edge to edge, under the status bar. */
  image?: ReactNode;
  /** Two facing pages wide, for desktop. The pages fill the height and set their own margins. */
  spread?: boolean;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      style={styles.page}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        role="main"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scroll,
          !props.spread && { paddingBottom: insets.bottom + spacing.xxxl },
        ]}
      >
        {props.image}
        <View
          style={[
            styles.content,
            props.spread
              ? styles.spread
              : { paddingTop: props.image ? spacing.xl : insets.top + spacing.lg },
          ]}
        >
          {props.children}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  content: {
    width: '100%',
    maxWidth: layout.page,
    marginHorizontal: 'auto',
    paddingHorizontal: spacing.lg,
  },
  scroll: { flexGrow: 1 },
  spread: { flexGrow: 1, maxWidth: layout.spread },
});
