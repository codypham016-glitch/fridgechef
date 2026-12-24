import { useLocalSearchParams } from 'expo-router';
import SearchX from 'lucide-react-native/icons/search-x';

import { Button } from '@/components/common/button';
import { EmptyState, ErrorState, Notice, Skeleton } from '@/components/common/feedback';
import { Panel } from '@/components/common/panel';
import { PageHeader, Screen } from '@/components/common/screen';
import { useToast } from '@/components/common/toast';
import { IngredientForm } from '@/components/inventory/ingredient-form';
import { IngredientOutcome } from '@/components/inventory/ingredient-outcome';
import { describeDate, freshnessStatus } from '@/features/inventory/freshness';
import { storageLocations } from '@/features/inventory/options';
import { useIngredient } from '@/features/inventory/queries';
import { useClose } from '@/hooks/use-close';
import { useNow } from '@/hooks/use-now';
import type { Ingredient } from '@/services/inventory';
import { requestErrorMessage } from '@/utils/errors';

export default function IngredientScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useIngredient(id);

  return (
    <Screen narrow>
      {query.isPending ? (
        <>
          <PageHeader title="Ingredient" />
          <Skeleton height={320} />
        </>
      ) : query.isError ? (
        <>
          <PageHeader title="Ingredient" />
          <ErrorState
            message={requestErrorMessage('load this ingredient')()}
            onRetry={() => query.refetch()}
            retrying={query.isFetching}
          />
        </>
      ) : query.data === null ? (
        <Panel>
          <EmptyState
            icon={SearchX}
            title="This isn't in your kitchen"
            message="It may have been used up or removed."
          >
            <Button label="Go to My Kitchen" href="/kitchen" replace />
          </EmptyState>
        </Panel>
      ) : (
        <IngredientDetails key={query.data.id} ingredient={query.data} />
      )}
    </Screen>
  );
}

function IngredientDetails({ ingredient }: { ingredient: Ingredient }) {
  const toast = useToast();
  const close = useClose('/kitchen');
  const { today } = useNow();
  const date = ingredient.expiration_date;
  const place = storageLocations[ingredient.storage_location].label;

  return (
    <>
      <PageHeader
        title={ingredient.name}
        subtitle={date ? `${place} · ${describeDate(date, today)}` : place}
      />
      {date && freshnessStatus(date, today) === 'past' && (
        <Notice tone="warning">
          The date you recorded has gone by. It is not a safety verdict, so check the food and its
          label. When in doubt, throw it out.
        </Notice>
      )}
      <IngredientOutcome ingredient={ingredient} onDone={close} />
      <IngredientForm
        existing={ingredient}
        onCancel={close}
        onSaved={({ name }) => {
          toast(`${name} updated`);
          close();
        }}
      />
    </>
  );
}
