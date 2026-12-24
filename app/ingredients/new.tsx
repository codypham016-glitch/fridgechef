import { useLocalSearchParams } from 'expo-router';
import ScanBarcode from 'lucide-react-native/icons/scan-barcode';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/common/button';
import { ErrorState, Notice, Skeleton } from '@/components/common/feedback';
import { PageHeader, Screen } from '@/components/common/screen';
import { useToast } from '@/components/common/toast';
import { IngredientForm } from '@/components/inventory/ingredient-form';
import { normalizeBarcode } from '@/features/inventory/barcode';
import { emptyIngredient, type IngredientValues } from '@/features/inventory/ingredient-form';
import { storageLocations } from '@/features/inventory/options';
import { toScannedValues, type ProductMatch } from '@/features/inventory/product';
import { useProduct } from '@/features/inventory/queries';
import { useClose } from '@/hooks/use-close';

export default function NewIngredientScreen() {
  const params = useLocalSearchParams<{ barcode?: string }>();
  const barcode = normalizeBarcode(params.barcode ?? '');
  const toast = useToast();
  const close = useClose('/kitchen');

  function handleSaved({ name, location }: IngredientValues) {
    toast(`${name} added to your ${storageLocations[location].label.toLowerCase()}`);
    close();
  }

  return (
    <Screen narrow>
      <PageHeader
        title="Add ingredient"
        subtitle="Only the name is needed. Add the rest if it helps."
      />
      {barcode ? (
        <ScannedProduct key={barcode} barcode={barcode} onSaved={handleSaved} onCancel={close} />
      ) : (
        <>
          <Button
            variant="secondary"
            icon={ScanBarcode}
            label="Scan barcode instead"
            href="/ingredients/scan"
            replace
            style={styles.scan}
          />
          <IngredientForm initial={emptyIngredient} onSaved={handleSaved} onCancel={close} />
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

  if (query.isPending) return <Skeleton height={320} />;
  if (query.isError && !byHand) {
    return (
      <>
        <ErrorState
          message="We couldn't look up this barcode. Try again, or enter the details yourself."
          onRetry={() => query.refetch()}
          retrying={query.isFetching}
        />
        <Button
          variant="quiet"
          label="Enter details myself"
          onPress={() => setByHand(true)}
          style={styles.scan}
        />
      </>
    );
  }
  const match = query.data ?? null;
  return (
    <>
      {!byHand && <Notice tone={match ? 'success' : 'info'}>{describeMatch(match)}</Notice>}
      <IngredientForm
        initial={toScannedValues(props.barcode, match)}
        packageSize={match?.source === 'open_food_facts' ? match.product.packageSize : null}
        onSaved={props.onSaved}
        onCancel={props.onCancel}
      />
    </>
  );
}

function describeMatch(match: ProductMatch | null): string {
  if (!match) {
    return "We don't know this product. Enter its name once, and we'll fill it in the next time you scan it.";
  }
  return match.source === 'history'
    ? "You've added this before, so we filled in the same details."
    : 'Details from Open Food Facts, which anyone can edit. Check them against the package.';
}

const styles = StyleSheet.create({ scan: { alignSelf: 'flex-start' } });
