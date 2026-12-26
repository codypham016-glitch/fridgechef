import { Screen } from '@/components/common/screen';
import { KrogerSales } from '@/components/shopping/kroger-sales';
import { StoresNear } from '@/components/shopping/stores-near';
import { useClose } from '@/hooks/use-close';

/**
 * What stores around have on offer now. Only Kroger lets apps show its prices, and not beside those of
 * other stores, so this page never shows anyone's own prices or US averages.
 */
export default function DealsScreen() {
  const close = useClose('/shopping');
  return (
    <Screen title="Deals near you" onBack={close}>
      <StoresNear>
        <KrogerSales />
      </StoresNear>
    </Screen>
  );
}
