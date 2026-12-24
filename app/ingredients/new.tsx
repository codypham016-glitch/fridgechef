import { PageHeader, Screen } from '@/components/common/screen';
import { useToast } from '@/components/common/toast';
import { IngredientForm } from '@/components/inventory/ingredient-form';
import { storageLocations } from '@/features/inventory/options';
import { useClose } from '@/hooks/use-close';

export default function NewIngredientScreen() {
  const toast = useToast();
  const close = useClose('/kitchen');
  return (
    <Screen narrow>
      <PageHeader
        title="Add ingredient"
        subtitle="Only the name is needed. Add the rest if it helps."
      />
      <IngredientForm
        existing={null}
        onCancel={close}
        onSaved={({ name, location }) => {
          toast(`${name} added to your ${storageLocations[location].label.toLowerCase()}`);
          close();
        }}
      />
    </Screen>
  );
}
