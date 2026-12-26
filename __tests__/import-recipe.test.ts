import {
  draftFromPage,
  linkIn,
  parseIngredient,
  parseRecipeText,
  recipeDraftSchema,
  timerIn,
  toOwnRecipe,
} from '@/features/recipes/import';
import {
  isPrivateAddress,
  minutesOf,
  readRecipePage,
  toPageUrl,
} from '@/supabase/functions/_shared/recipe-page';

const page = (data: unknown) =>
  `<html><head><title>Site</title><script type="application/ld+json">${JSON.stringify(data)}</script></head></html>`;

describe('a recipe on a web page', () => {
  const recipe = {
    '@type': ['Recipe', 'NewsArticle'],
    name: 'Tomato &amp; Bean Soup',
    recipeYield: ['4', '4 servings'],
    prepTime: 'PT10M',
    totalTime: 'PT1H',
    recipeIngredient: ['2 (14 oz) cans tomatoes', '1 cup <b>beans</b>'],
    recipeInstructions: [
      { '@type': 'HowToSection', itemListElement: [{ '@type': 'HowToStep', text: 'Heat it.' }] },
      { '@type': 'HowToStep', text: 'Simmer for 20 minutes.' },
    ],
  };

  it('is read from the block for search engines, wherever it is nested', () => {
    const found = readRecipePage(page({ '@graph': [{ '@type': 'WebPage' }, recipe] }));
    expect(found).toMatchObject({
      title: 'Tomato & Bean Soup',
      servings: 4,
      prep_minutes: 10,
      cook_minutes: 50,
      ingredients: ['2 (14 oz) cans tomatoes', '1 cup beans'],
      steps: ['Heat it.', 'Simmer for 20 minutes.'],
      text: null,
    });
  });

  it('skips a broken block and splits steps written as one text', () => {
    const html =
      '<script type="application/ld+json">{oops</script>' +
      page([{ ...recipe, recipeInstructions: '1. Chop.\n2. Fry.' }]);
    expect(readRecipePage(html)?.steps).toEqual(['Chop.', 'Fry.']);
  });

  it('falls back to what the page says about itself, and never makes something up', () => {
    const html = `<meta property="og:title" content="Best soup"><meta content="Ingredients: 2 eggs" property="og:description">`;
    expect(readRecipePage(html)).toMatchObject({ title: 'Best soup', text: 'Ingredients: 2 eggs' });
    expect(readRecipePage('<html><title>Hi</title></html>')).toBeNull();
  });

  it('reads times', () => {
    expect(minutesOf('PT1H30M')).toBe(90);
    expect(minutesOf('P0DT0H45M')).toBe(45);
    expect(minutesOf('45 minutes')).toBeNull();
  });
});

describe('which addresses the server opens', () => {
  it('only opens ordinary web pages', () => {
    expect(toPageUrl('http://www.budgetbytes.com/soup#top')?.href).toBe(
      'https://www.budgetbytes.com/soup',
    );
    for (const bad of [
      'file:///etc/passwd',
      'https://127.0.0.1/',
      'https://[::1]/',
      'https://2130706433/',
      'https://0x7f.1/',
      'https://localhost/',
      'https://db.internal/',
      'https://site.com:8443/',
      'nonsense',
    ]) {
      expect([bad, toPageUrl(bad)]).toEqual([bad, null]);
    }
  });

  it('refuses names that lead into a private network', () => {
    for (const inside of [
      '10.0.0.1',
      '127.0.0.1',
      '169.254.169.254',
      '172.20.0.1',
      '192.168.1.1',
      '100.64.0.1',
      '::1',
      'fd00::1',
      'fe80::1',
      '::ffff:10.0.0.1',
      '64:ff9b::a00:1',
      '2002:7f00:1::',
    ]) {
      expect([inside, isPrivateAddress(inside)]).toEqual([inside, true]);
    }
    expect(isPrivateAddress('93.184.216.34')).toBe(false);
    expect(isPrivateAddress('2606:2800:220:1::1')).toBe(false);
  });
});

describe('an ingredient line', () => {
  it.each([
    ['2 (14 oz) cans diced tomatoes, drained', 'Diced tomatoes', 2, 'can'],
    ['1½ cups all-purpose flour', 'All-purpose flour', 1.5, 'cup'],
    ['- 2 tablespoons olive oil', 'Olive oil', 2, 'tbsp'],
    ['2-3 cloves garlic, minced', 'Garlic', 2, 'clove'],
    ['200g spaghetti', 'Spaghetti', 200, 'g'],
    ['3 eggs', 'Eggs', 3, null],
    ['⅓ cup milk', 'Milk', 0.333, 'cup'],
    ['Salt to taste', 'Salt', null, null],
    ['1/2 teaspoon salt', 'Salt', 0.5, 'tsp'],
  ])('%s', (line, name, quantity, unit) => {
    expect(parseIngredient(line)).toMatchObject({ ingredient_name: name, quantity, unit });
  });

  it('knows what can be left out', () => {
    expect(parseIngredient('Parsley, for garnish')?.is_essential).toBe(false);
    expect(parseIngredient('---')).toBeNull();
  });
});

describe('a copied recipe', () => {
  it('is split by its headings', () => {
    const draft = parseRecipeText(
      'Creamy Pasta 🍝\nServes 2\n\nIngredients:\n• 200g pasta\n• 1 cup cream\n\nMethod\n1. Boil the pasta for 10 minutes.\n2) Stir in the cream.\n\nNotes\nKeeps two days.',
    );
    expect(draft).toMatchObject({
      title: 'Creamy Pasta',
      servings: 2,
      ingredients: '200g pasta\n1 cup cream',
      steps: 'Boil the pasta for 10 minutes.\nStir in the cream.',
    });
  });

  it('reads a caption that runs on', () => {
    const draft = parseRecipeText(
      'Easy egg wrap! #breakfast #easy Ingredients: 2 eggs, 1 tortilla, 1 handful spinach Instructions: Beat the eggs. Fry them for 2 minutes. Roll it up. #foodtok',
    );
    expect(draft.title).toBe('Easy egg wrap!');
    expect(draft.ingredients.split('\n')).toEqual(['2 eggs', '1 tortilla', '1 handful spinach']);
    expect(draft.steps.split('\n')).toHaveLength(3);
  });

  it('works without headings', () => {
    const draft = parseRecipeText(
      'Toast\n2 slices bread\n1 tbsp butter\nToast the bread.\nButter it.',
    );
    expect(draft.ingredients).toBe('2 slices bread\n1 tbsp butter');
    expect(draft.steps).toBe('Toast the bread.\nButter it.');
  });

  it('leaves the lists empty when there is no recipe in it', () => {
    expect(parseRecipeText('Look at this amazing dinner')).toMatchObject({
      ingredients: '',
      steps: '',
    });
  });
});

describe('saving it', () => {
  it('finds timers in the steps', () => {
    expect(timerIn('Bake for 25 to 30 minutes')).toBe(1500);
    expect(timerIn('Rest 1 hour')).toBe(3600);
    expect(timerIn('Heat to 350 degrees')).toBeNull();
  });

  it('keeps the link and marks the recipe as saved', () => {
    const draft = draftFromPage({
      url: 'https://site.com/soup',
      recipe: {
        title: 'Soup',
        description: '',
        ingredients: ['2 cups stock', '1 onion'],
        steps: ['Simmer for 20 minutes.'],
        servings: 60,
        prep_minutes: 5,
        cook_minutes: 20,
        text: null,
      },
    });
    expect(recipeDraftSchema.safeParse(draft).success).toBe(true);
    let id = 0;
    const recipe = toOwnRecipe(draft, () => String(id++));
    expect(recipe).toMatchObject({
      title: 'Soup',
      servings: 20,
      cook_minutes: 25,
      is_favorite: true,
      source_url: 'https://site.com/soup',
      steps: [{ timer_seconds: 1200 }],
    });
    expect(recipe.ingredients.map((item) => item.ingredient_name)).toEqual(['Stock', 'Onion']);
  });

  it('tells a shared link from a pasted recipe', () => {
    expect(linkIn('Check this out https://vm.tiktok.com/abc/')).toBe('https://vm.tiktok.com/abc/');
    expect(linkIn('Soup\n2 eggs\nhttps://site.com')).toBeNull();
    expect(linkIn('2 eggs')).toBeNull();
  });
});
