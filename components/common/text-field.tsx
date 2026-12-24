import Eye from 'lucide-react-native/icons/eye';
import EyeOff from 'lucide-react-native/icons/eye-off';
import { useState, type ComponentRef, type Ref } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { colors, fonts, radius, spacing } from '@/constants/theme';

import { Field } from './field';
import { IconButton } from './icon-button';

export const inputStyle = {
  minHeight: 50,
  paddingHorizontal: spacing.md,
  borderRadius: radius.control,
  borderWidth: 1,
  borderColor: colors.inkSoft,
  backgroundColor: 'transparent',
  color: colors.ink,
  fontFamily: fonts.body,
  /** Smaller, and iOS zooms the page when the input is focused. */
  fontSize: 16,
} as const;

type TextFieldProps = Omit<TextInputProps, 'style' | 'secureTextEntry'> & {
  ref?: Ref<ComponentRef<typeof TextInput>>;
  label: string;
  hideLabel?: boolean;
  hint?: string;
  error?: string;
  password?: boolean;
  /** On the dark camera screen. */
  onDark?: boolean;
};

export function TextField({
  label,
  hideLabel,
  hint,
  error,
  password = false,
  onDark,
  ...input
}: TextFieldProps) {
  const [visible, setVisible] = useState(false);
  return (
    <Field label={label} hideLabel={hideLabel} hint={hint} error={error} onDark={onDark}>
      <View>
        <TextInput
          {...input}
          aria-label={label}
          aria-invalid={Boolean(error)}
          secureTextEntry={password && !visible}
          placeholderTextColor={colors.inkSoft}
          style={[
            inputStyle,
            onDark && styles.onDark,
            input.multiline && styles.multiline,
            password && styles.withToggle,
            error && styles.invalid,
          ]}
        />
        {password && (
          <View style={styles.toggle}>
            <IconButton
              icon={visible ? EyeOff : Eye}
              label={visible ? 'Hide password' : 'Show password'}
              onPress={() => setVisible(!visible)}
            />
          </View>
        )}
      </View>
    </Field>
  );
}

const styles = StyleSheet.create({
  multiline: { minHeight: 104, paddingVertical: spacing.md, textAlignVertical: 'top' },
  onDark: { color: colors.paper, borderColor: colors.paper },
  invalid: { borderColor: colors.clay },
  withToggle: { paddingRight: 52 },
  toggle: { position: 'absolute', right: 3, top: 3 },
});
