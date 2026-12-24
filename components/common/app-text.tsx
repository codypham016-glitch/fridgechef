import { Text, type TextProps } from 'react-native';

import { colors, typography } from '@/constants/theme';

export type AppTextProps = TextProps & {
  variant?: keyof typeof typography;
  color?: keyof typeof colors;
  /** Marks this as a heading for screen readers. Use 1 once per screen. */
  headingLevel?: 1 | 2 | 3;
};

export function AppText({
  variant = 'body',
  color = 'ink',
  headingLevel,
  style,
  ...props
}: AppTextProps) {
  return (
    <Text
      {...(headingLevel && { role: 'heading', 'aria-level': headingLevel })}
      {...props}
      style={[typography[variant], { color: colors[color] }, style]}
    />
  );
}
