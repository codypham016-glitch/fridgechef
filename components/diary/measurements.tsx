import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Disclosure } from '@/components/common/disclosure';
import { ErrorNote } from '@/components/common/feedback';
import { ListCard, ListRow, Section } from '@/components/common/list';
import { TextField } from '@/components/common/text-field';
import { useToast } from '@/components/common/toast';
import { spacing } from '@/constants/theme';
import {
  describeWeightChange,
  measurementsSchema,
  readMeasurements,
  waistIn,
  waistUnit,
  weighedDays,
  weightIn,
  weightUnit,
  type Measures,
} from '@/features/diary/body';
import { useBodyDays, useSaveMeasurements } from '@/features/diary/queries';
import { useForm } from '@/hooks/use-form';
import type { BodyDay } from '@/services/body-log';
import { formatDate, type DateKey } from '@/utils/dates';
import { requestErrorMessage } from '@/utils/errors';

import { WeightLine } from './weight-line';

/** Weight and waist, for people who want to keep them. No goal and no judgment. */
export function Measurements(props: { day: DateKey; last: DateKey; measures: Measures }) {
  const { day, last, measures } = props;
  const days = useBodyDays(last);
  const [open, setOpen] = useState(false);
  const [listed, setListed] = useState(false);
  if (!days.data) return null;
  const today = days.data.find((one) => one.day === day);
  const weighed = weighedDays(days.data);
  const latest = weighed.at(-1);
  const change = describeWeightChange(weighed, measures);
  const measured = days.data.filter((one) => one.weight_kg !== null || one.waist_cm !== null);

  return (
    <Section title="Weight and waist">
      {latest && (
        <View style={styles.latest}>
          <AppText variant="heading">
            {weightIn(latest.kg, measures)} {weightUnit(measures)}
          </AppText>
          {change && <AppText>{change}</AppText>}
          <WeightLine weighed={weighed} measures={measures} />
        </View>
      )}
      <Disclosure
        label={today?.weight_kg || today?.waist_cm ? 'Change this day' : 'Write it down'}
        open={open}
        onToggle={() => setOpen(!open)}
      >
        <MeasureForm
          key={`${day} ${measures} ${today?.weight_kg} ${today?.waist_cm}`}
          day={day}
          measures={measures}
          known={today}
          onDone={() => setOpen(false)}
        />
      </Disclosure>
      {measured.length > 1 && (
        <Disclosure
          label="All of them"
          value={String(measured.length)}
          open={listed}
          onToggle={() => setListed(!listed)}
        >
          <ListCard label="Weight and waist by day">
            {[...measured].reverse().map((one) => (
              <ListRow
                key={one.day}
                title={formatDate(one.day, { month: 'long', day: 'numeric' })}
                end={
                  <AppText variant="label" color="ink">
                    {[
                      one.weight_kg !== null &&
                        `${weightIn(one.weight_kg, measures)} ${weightUnit(measures)}`,
                      one.waist_cm !== null &&
                        `${waistIn(one.waist_cm, measures)} ${waistUnit(measures)} waist`,
                    ]
                      .filter(Boolean)
                      .join(', ')}
                  </AppText>
                }
              />
            ))}
          </ListCard>
        </Disclosure>
      )}
    </Section>
  );
}

function MeasureForm(props: {
  day: DateKey;
  measures: Measures;
  known: BodyDay | undefined;
  onDone: () => void;
}) {
  const { day, measures, known } = props;
  const save = useSaveMeasurements();
  const toast = useToast();
  const form = useForm({
    schema: measurementsSchema(measures),
    initial: {
      weight: known?.weight_kg ? String(weightIn(known.weight_kg, measures)) : '',
      waist: known?.waist_cm ? String(waistIn(known.waist_cm, measures)) : '',
    },
    describeError: requestErrorMessage('save this'),
    onSubmit: async (values) => {
      await save.mutateAsync({ day, ...readMeasurements(values, measures) });
      toast('Saved');
      props.onDone();
    },
  });
  return (
    <>
      <View style={styles.two}>
        <View style={styles.half}>
          <TextField
            label={`Weight, ${weightUnit(measures)}`}
            inputMode="decimal"
            value={form.values.weight}
            onChangeText={(value) => form.set('weight', value)}
            error={form.errors.weight}
            onSubmitEditing={form.submit}
          />
        </View>
        <View style={styles.half}>
          <TextField
            label={`Waist, ${waistUnit(measures)}`}
            inputMode="decimal"
            value={form.values.waist}
            onChangeText={(value) => form.set('waist', value)}
            error={form.errors.waist}
            onSubmitEditing={form.submit}
          />
        </View>
      </View>
      {form.formError && <ErrorNote>{form.formError}</ErrorNote>}
      <Button
        variant="secondary"
        label="Save measurements"
        loading={form.submitting}
        loadingLabel="Saving"
        onPress={form.submit}
        style={styles.start}
      />
    </>
  );
}

const styles = StyleSheet.create({
  latest: { gap: spacing.xs, marginBottom: spacing.lg },
  two: { flexDirection: 'row', gap: spacing.md },
  half: { flex: 1, minWidth: 0 },
  start: { alignSelf: 'flex-start' },
});
