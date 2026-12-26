import { AppText } from '@/components/common/app-text';
import { ErrorState } from '@/components/common/feedback';
import { Grid } from '@/components/common/grid';
import { LoadingRows, Section } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { CuisineTile } from '@/components/cuisines/cuisine-tile';
import { useAccount } from '@/features/auth/use-account';
import { useCookedMeals } from '@/features/cooking/queries';
import { allCuisines, chosenCuisines, type KnownCuisine } from '@/features/cuisines/cuisine-of';
import { describeProgress, dishesOf, progressIn } from '@/features/cuisines/cuisines';
import { useRecipeCards } from '@/features/recipes/queries';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useClose } from '@/hooks/use-close';
import { useNow } from '@/hooks/use-now';
import { requestErrorMessage } from '@/utils/errors';

const COLUMNS = { mobile: 2, tablet: 3, desktop: 4 } as const;

/** Every cuisine, the chosen ones first. */
export default function CuisinesScreen() {
  const close = useClose('/recipes');
  const { today } = useNow();
  const { preferences } = useAccount();
  const { cards, isError, isFetching, retry } = useRecipeCards(today);
  const history = useCookedMeals().data ?? [];
  const columns = COLUMNS[useBreakpoint()];
  const chosen = chosenCuisines(preferences);
  const groups = [
    ['Your cuisines', chosen],
    [
      chosen.length > 0 ? 'More to discover' : 'All cuisines',
      allCuisines.filter((one) => !chosen.includes(one)),
    ],
  ] as const;

  const tile = (cuisine: KnownCuisine) => {
    const dishes = dishesOf(cards ?? [], cuisine.id);
    return (
      <CuisineTile
        key={cuisine.id}
        cuisine={cuisine}
        chosen={chosen.includes(cuisine)}
        detail={describeProgress(progressIn(dishes, history).done, dishes.length)}
      />
    );
  };

  return (
    <Screen wide title="Cuisines" onBack={close}>
      {cards ? (
        <>
          <AppText>
            Specialize in one or more. Their dishes come first in Recipes and on Today, and each has
            a page with what to keep at home and dishes from easy to hard.
          </AppText>
          {groups.map(
            ([title, list]) =>
              list.length > 0 && (
                <Section key={title} title={title}>
                  <Grid label={title} columns={columns}>
                    {list.map(tile)}
                  </Grid>
                </Section>
              ),
          )}
        </>
      ) : isError ? (
        <ErrorState
          message={requestErrorMessage('load your recipes')()}
          onRetry={retry}
          retrying={isFetching}
        />
      ) : (
        <LoadingRows count={5} />
      )}
    </Screen>
  );
}
