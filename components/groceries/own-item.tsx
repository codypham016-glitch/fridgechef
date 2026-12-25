import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { TextField } from '@/components/common/text-field';
import { colors, radius, spacing } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';

/** For anything the list doesn't have, in someone's own words. */
export function OwnItem(props: {
  title?: string;
  /** What was searched for, to start with. */
  start?: string;
  autoFocus?: boolean;
  onPick: (name: string, brand: string | null) => void;
}) {
  const wide = useBreakpoint() !== 'mobile';
  const [name, setName] = useState(props.start ?? '');
  const [brand, setBrand] = useState('');
  const [error, setError] = useState<string>();

  function pick() {
    if (name.trim() === '') return setError('Write what it is.');
    props.onPick(name.trim(), brand.trim() || null);
    setName('');
    setBrand('');
  }

  return (
    <View role="region" aria-label="Type your own" style={styles.card}>
      <AppText variant="heading" headingLevel={2}>
        {props.title ?? 'Not here? Type your own'}
      </AppText>
      <View style={[styles.fields, wide && styles.line]}>
        <View style={wide && styles.name}>
          <TextField
            label="What is it?"
            placeholder="Grandma’s chili, purple yam jam"
            autoFocus={props.autoFocus}
            maxLength={120}
            value={name}
            error={error}
            onChangeText={(text) => {
              setName(text);
              setError(undefined);
            }}
            onSubmitEditing={pick}
          />
        </View>
        <View style={wide && styles.brand}>
          <TextField
            label="Brand, if it matters"
            maxLength={60}
            autoCorrect={false}
            value={brand}
            onChangeText={setBrand}
            onSubmitEditing={pick}
          />
        </View>
      </View>
      <Button variant="secondary" label="Pick this" onPress={pick} style={styles.button} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.lg,
    gap: spacing.md,
    borderRadius: radius.card,
    backgroundColor: colors.raised,
  },
  fields: { gap: spacing.md },
  line: { flexDirection: 'row' },
  name: { flex: 2, minWidth: 0 },
  brand: { flex: 1, minWidth: 0 },
  button: { alignSelf: 'flex-start' },
});
