import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { spacing } from '@/constants/theme';

import { AppText } from './app-text';

/** Label, optional hint and error around any form control. */
export function Field(props: {
  label: string;
  hint?: string;
  error?: string;
  /** For groups of options, where the label names the whole group. */
  group?: 'group' | 'radiogroup';
  children: ReactNode;
}) {
  return (
    <View role={props.group} aria-label={props.group && props.label} style={styles.field}>
      <View>
        <AppText variant="label" aria-hidden={Boolean(props.group)}>
          {props.label}
        </AppText>
        {props.hint && (
          <AppText variant="caption" color="inkMuted">
            {props.hint}
          </AppText>
        )}
      </View>
      {props.children}
      {props.error && (
        <AppText variant="captionStrong" color="danger" role="alert">
          {props.error}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({ field: { gap: spacing.sm } });
