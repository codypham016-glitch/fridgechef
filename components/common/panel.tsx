import type { Href } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, MIN_TOUCH_TARGET, radius, shadows, spacing } from '@/constants/theme';

import { AppText } from './app-text';
import { Touchable } from './touchable';

/** White container. Give it a title when it is a section of a screen. */
export function Panel(props: {
  title?: string;
  link?: { label: string; href: Href };
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  return (
    <View
      role={props.title ? 'region' : undefined}
      aria-label={props.title}
      style={[styles.panel, props.style]}
    >
      {props.title && (
        <View style={styles.header}>
          <AppText variant="title" headingLevel={2} style={styles.title}>
            {props.title}
          </AppText>
          {props.link && <TextLink {...props.link} />}
        </View>
      )}
      {props.children}
    </View>
  );
}

export function TextLink(props: { label: string; href: Href; replace?: boolean }) {
  return (
    <Touchable
      href={props.href}
      replace={props.replace}
      baseStyle={styles.link}
      hoverStyle={styles.linkHover}
      pressedStyle={styles.linkHover}
    >
      <AppText variant="label" color="forest" style={styles.linkText}>
        {props.label}
      </AppText>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: colors.surface,
    borderRadius: radius.panel,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    gap: spacing.lg,
    ...shadows.panel,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: MIN_TOUCH_TARGET,
  },
  title: { flex: 1 },
  link: {
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    marginHorizontal: -spacing.sm,
    borderRadius: radius.small,
  },
  linkHover: { backgroundColor: colors.sage },
  linkText: { textDecorationLine: 'underline' },
});
