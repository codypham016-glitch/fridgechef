import { colors } from '@/constants/theme';

import type { DateFieldProps } from './date-field';
import { Field } from './field';
import { inputStyle } from './text-field';

/** The browser's own date control: keyboard, screen reader and locale support come with it. */
export function DateField({ label, hint, error, value, onChange }: DateFieldProps) {
  const { paddingHorizontal, ...style } = inputStyle;
  return (
    <Field label={label} hint={hint} error={error}>
      <input
        type="date"
        aria-label={label}
        aria-invalid={Boolean(error)}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        style={{
          ...style,
          padding: `0 ${paddingHorizontal}px`,
          boxSizing: 'border-box',
          width: '100%',
          borderStyle: 'solid',
          borderColor: error ? colors.danger : colors.controlBorder,
        }}
      />
    </Field>
  );
}
