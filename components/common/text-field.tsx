import Eye from 'lucide-react-native/icons/eye';
import EyeOff from 'lucide-react-native/icons/eye-off';
import { useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { colors, fonts, radius, spacing } from '@/constants/theme';

import { Field } from './field';
import { IconButton } from './icon-button';

export const inputStyle = {
  height: 50,
  paddingHorizontal: spacing.lg - 2,
  borderRadius: radius.control,
  borderWidth: 1.5,
  borderColor: colors.controlBorder,
  backgroundColor: colors.surface,
  color: colors.ink,
  fontFamily: fonts.body,
  fontSize: 16,
} as const;

type TextFieldProps = Omit<TextInputProps, 'style' | 'secureTextEntry'> & {
  label: string;
  hint?: string;
  error?: string;
  password?: boolean;
};

export function TextField({ label, hint, error, password = false, ...input }: TextFieldProps) {
  const [visible, setVisible] = useState(false);
  return (
    <Field label={label} hint={hint} error={error}>
      <View>
        <TextInput
          {...input}
          aria-label={label}
          aria-invalid={Boolean(error)}
          secureTextEntry={password && !visible}
          placeholderTextColor={colors.inkMuted}
          style={[
            inputStyle,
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
  multiline: { height: 104, paddingVertical: spacing.md, textAlignVertical: 'top' },
  invalid: { borderColor: colors.danger },
  withToggle: { paddingRight: 52 },
  toggle: { position: 'absolute', right: 3, top: 3 },
});
