import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/constants/theme';
import { formatDay, toDateKey } from '@/utils/dates';

import { AppText } from './app-text';
import { Button } from './button';
import type { DateFieldProps } from './date-field';
import { Field } from './field';
import { inputStyle } from './text-field';

/**
 * Reads as words, opens the device's own date picker. The browser's date input lies transparent
 * over the text, so touch, keyboard and screen readers all use the real control.
 */
export function DateField({ label, hint, error, value, onChange }: DateFieldProps) {
  const input = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);

  function openPicker() {
    try {
      input.current?.showPicker();
    } catch {
      // Older browsers open it themselves, or take the date from the keyboard.
    }
  }

  return (
    <Field label={label} hint={hint} error={error}>
      <View style={[inputStyle, styles.box, error && styles.invalid, focused && styles.focused]}>
        <AppText color={value ? 'ink' : 'inkSoft'} style={styles.text} aria-hidden>
          {value ? formatDay(value, toDateKey(new Date())) : 'Choose a day'}
        </AppText>
        <input
          ref={input}
          type="date"
          aria-label={label}
          aria-invalid={Boolean(error)}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onClick={openPicker}
          onKeyDown={(event) => {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            openPicker();
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            margin: 0,
            padding: 0,
            border: 0,
            opacity: 0,
            fontSize: 16,
            cursor: 'pointer',
          }}
        />
      </View>
      {value !== '' && <Button variant="text" label="Clear date" onPress={() => onChange('')} />}
    </Field>
  );
}

const styles = StyleSheet.create({
  box: { justifyContent: 'center', paddingVertical: spacing.sm },
  text: { fontSize: 16 },
  invalid: { borderColor: colors.clay },
  focused: {
    outlineWidth: 3,
    outlineStyle: 'solid',
    outlineColor: colors.forest,
    outlineOffset: 2,
  },
});
