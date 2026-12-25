import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorState } from '@/components/common/feedback';
import { LoadingRows } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { useToast } from '@/components/common/toast';
import { IngredientForm } from '@/components/inventory/ingredient-form';
import { spacing } from '@/constants/theme';
import { normalizeBarcode } from '@/features/inventory/barcode';
import { emptyIngredient, type IngredientValues } from '@/features/inventory/ingredient-form';
import { storageLocations } from '@/features/inventory/options';
import { classifyFood } from '@/features/shopping/foods';
import { toScannedValues, type ProductMatch } from '@/features/inventory/product';
import { useProduct } from '@/features/inventory/queries';
import { useClose } from '@/hooks/use-close';

export default function NewIngredientScreen() {
  const params = useLocalSearchParams<{ barcode?: string; name?: string }>();
  const barcode = normalizeBarcode(params.barcode ?? '');
  const named = params.name?.trim().slice(0, 120) ?? '';
  const toast = useToast();
  const close = useClose('/kitchen');

  function handleSaved({ name, location }: IngredientValues) {
    toast(`${name} added to your ${storageLocations[location].label.toLowerCase()}`);
    close();
  }

  return (
    <Screen>
      <AppText variant="title" headingLevel={1}>
        Add ingredient
      </AppText>
      {barcode ? (
        <ScannedProduct key={barcode} barcode={barcode} onSaved={handleSaved} onCancel={close} />
      ) : (
        <>
          <View style={styles.otherWays}>
            <Button variant="text" label="Add several" href="/ingredients/several" replace />
            <Button variant="text" label="Scan barcode" href="/ingredients/scan" replace />
          </View>
          <IngredientForm
            keepDraft={named === ''}
            initial={named === '' ? emptyIngredient : namedIngredient(named)}
            onSaved={handleSaved}
            onCancel={close}
          />
        </>
      )}
    </Screen>
  );
}

function ScannedProduct(props: {
  barcode: string;
  onSaved: (values: IngredientValues) => void;
  onCancel: () => void;
}) {
  const query = useProduct(props.barcode);
  const [byHand, setByHand] = useState(false);

  if (query.isPending) return <LoadingRows count={6} />;
  if (query.isLoadingError && !byHand) {
    return (
      <>
        <ErrorState
          message="We couldn't look up this barcode."
          onRetry={() => query.refetch()}
          retrying={query.isFetching}
        />
        <Button variant="text" label="Enter details myself" onPress={() => setByHand(true)} />
      </>
    );
  }
  const match = query.data ?? null;
  return (
    <IngredientForm
      initial={toScannedValues(props.barcode, match)}
      nameHint={byHand ? undefined : describeMatch(match)}
      packageSize={match?.source === 'open_food_facts' ? match.product.packageSize : null}
      onSaved={props.onSaved}
      onCancel={props.onCancel}
    />
  );
}

/** Starts from a food someone named elsewhere, such as "Do you have?" on Recipes. */
function namedIngredient(name: string): IngredientValues {
  const kind = classifyFood(name);
  return {
    ...emptyIngredient,
    name,
    category: kind?.category ?? emptyIngredient.category,
    location: kind?.place ?? emptyIngredient.location,
  };
}

function describeMatch(match: ProductMatch | null): string {
  if (!match) return "We don't know this barcode yet. Name it once and we'll remember.";
  return match.source === 'history'
    ? 'Filled in from the last time you added it.'
    : 'From Open Food Facts, which anyone can edit. Check it against the package.';
}

const styles = StyleSheet.create({
  otherWays: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg },
});
