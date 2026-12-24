import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { spacing } from '@/constants/theme';

import { AppText } from './app-text';

/** Label, optional fine print and error around any form control. */
export function Field(props: {
  label: string;
  hideLabel?: boolean;
  hint?: string;
  error?: string;
  onDark?: boolean;
  /** For groups of options, where the label names the whole group. */
  group?: 'group' | 'radiogroup';
  children: ReactNode;
}) {
  return (
    <View role={props.group} aria-label={props.group && props.label} style={styles.field}>
      {!props.hideLabel && (
        <AppText
          variant="strong"
          aria-hidden={Boolean(props.group)}
          color={props.onDark ? 'raised' : 'ink'}
        >
          {props.label}
        </AppText>
      )}
      {props.children}
      {props.hint && <AppText variant="fine">{props.hint}</AppText>}
      {props.error && (
        <AppText color={props.onDark ? 'raised' : 'clay'} role="alert">
          {props.error}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({ field: { gap: spacing.sm } });
