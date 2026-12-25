import { useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, View, type TextInput } from 'react-native';

import { Button } from '@/components/common/button';
import { TextField } from '@/components/common/text-field';
import { spacing } from '@/constants/theme';
import { parseEntry, type Entry } from '@/features/shopping/entry';

import { AddChips } from './add-chips';

/** Write a line and press Enter, or pick a suggestion. Ready for the next line straight away. */
export function AddLine(props: {
  suggest: (typed: string) => string[];
  /** Resolves to whether it was saved. */
  onAdd: (entry: Entry) => Promise<boolean>;
}) {
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const [text, setText] = useState('');
  const [error, setError] = useState<string>();
  const entry = parseEntry(text);
  const suggestions = props.suggest(entry.name);

  async function add(chosen: Entry) {
    input.current?.focus();
    if (chosen.name === '') return setError('Write what you need.');
    if (chosen.name.length > 120) return setError('Use 120 characters or fewer.');
    setText('');
    const added = await props.onAdd(chosen);
    // Give the words back, unless something else is being written by now.
    if (!added) setText((current) => current || text);
  }

  return (
    <View style={styles.container}>
      <View style={styles.line}>
        <View style={styles.input}>
          <TextField
            ref={input}
            hideLabel
            onDark
            label="Add an item"
            placeholder="Type anything, like 2 cartons milk"
            value={text}
            onChangeText={(value) => {
              setText(value);
              setError(undefined);
            }}
            error={error}
            autoCorrect={false}
            enterKeyHint="done"
            // Keeps the keyboard open for the next item. The web only knows the older name.
            submitBehavior="submit"
            blurOnSubmit={false}
            onSubmitEditing={() => add(entry)}
          />
        </View>
        <Button variant="accent" label="Add" onPress={() => add(entry)} />
      </View>
      {suggestions.length > 0 && (
        <AddChips
          label="Suggestions"
          names={suggestions}
          onAdd={(name) => add({ ...entry, name })}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  line: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  input: { flex: 1, minWidth: 0 },
});
