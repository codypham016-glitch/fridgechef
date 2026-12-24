import X from 'lucide-react-native/icons/x';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, MIN_TOUCH_TARGET, radius, spacing } from '@/constants/theme';
import { uniqueTags } from '@/utils/text';

import { AppText } from './app-text';
import { Button } from './button';
import { TextField } from './text-field';
import { Touchable } from './touchable';

/** Free-text list. Commas and Enter both add, and leaving the field keeps what was typed. */
export function TagInput(props: {
  label: string;
  hint?: string;
  placeholder?: string;
  value: readonly string[];
  onChange: (value: string[]) => void;
}) {
  const [draft, setDraft] = useState('');

  function commit() {
    if (draft.trim()) props.onChange(uniqueTags([...props.value, ...draft.split(',')]));
    setDraft('');
  }

  return (
    <View style={styles.container}>
      <View style={styles.entry}>
        <View style={styles.input}>
          <TextField
            label={props.label}
            hint={props.hint}
            placeholder={props.placeholder}
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={commit}
            onBlur={commit}
            submitBehavior="submit"
            maxLength={200}
            autoCapitalize="none"
          />
        </View>
        <Button variant="secondary" label="Add" onPress={commit} />
      </View>
      {props.value.length > 0 && (
        <View style={styles.tags}>
          {props.value.map((tag) => (
            <Touchable
              key={tag}
              accessibilityRole="button"
              accessibilityLabel={`Remove ${tag}`}
              onPress={() => props.onChange(props.value.filter((value) => value !== tag))}
              baseStyle={styles.tag}
              hoverStyle={styles.tagActive}
            >
              <AppText>{tag}</AppText>
              <X size={16} color={colors.ink} aria-hidden />
            </Touchable>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  entry: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
  input: { flex: 1 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tag: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.md + 2,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.forest,
    backgroundColor: colors.forestTint,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tagActive: { opacity: 0.7 },
});
