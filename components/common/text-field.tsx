import type { LucideIcon } from 'lucide-react-native';
import Eye from 'lucide-react-native/icons/eye';
import EyeOff from 'lucide-react-native/icons/eye-off';
import { useState, type ComponentRef, type Ref } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { colors, fonts, radius, spacing } from '@/constants/theme';

import { Field } from './field';
import { IconButton } from './icon-button';

export const inputStyle = {
  minHeight: 50,
  // Not paddingHorizontal: on the web it would win over the room made for an icon.
  paddingLeft: spacing.md,
  paddingRight: spacing.md,
  borderRadius: radius.control,
  borderWidth: 1,
  borderColor: colors.edge,
  backgroundColor: colors.raised,
  color: colors.ink,
  fontFamily: fonts.regular,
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
  /** Inside the field, before the text. */
  icon?: LucideIcon;
  /** On the dark camera screen. */
  onDark?: boolean;
  /** For long text: room for a whole recipe instead of a few lines. */
  tall?: boolean;
};

export function TextField({
  label,
  hideLabel,
  hint,
  error,
  password = false,
  icon: Icon,
  onDark,
  tall,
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
            tall && styles.tall,
            password && styles.withToggle,
            Icon && styles.withIcon,
            error && styles.invalid,
          ]}
        />
        {Icon && (
          <View pointerEvents="none" style={styles.icon}>
            <Icon size={20} color={colors.inkSoft} aria-hidden />
          </View>
        )}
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
  tall: { minHeight: 220 },
  onDark: { borderColor: colors.white },
  invalid: { borderColor: colors.rust },
  withIcon: { paddingLeft: 44 },
  icon: { position: 'absolute', left: 14, top: 15 },
  withToggle: { paddingRight: 52 },
  toggle: { position: 'absolute', right: 3, top: 3 },
});
