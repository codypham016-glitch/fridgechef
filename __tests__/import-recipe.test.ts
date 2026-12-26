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

describe('a recipe that is only written on the page', () => {
  // As organic-center.org writes it: no block for search engines, and a description that isn't a recipe.
  const cheesecake = `<html><head><title>Family-Favorite Cheesecake | The Organic Center</title>
    <meta name="description" content="Classic cheesecake is a staple. Organic" />
    <script>var x = "<h2>Ingredients</h2><ul><li>9 cups tracking</li></ul>";</script></head><body>
    <nav><ul><li>Recipes</li></ul></nav><!-- <h6>Ingredients</h6><ul><li>1 cup old</li></ul> -->
    <h5>The Recipe </h5><p>Thank you for sharing!</p>
    <h6>Ingredients </h6>
    <ul><li>2 1/2 cups graham cracker crumbs (about 40 squares)</li>
    <li>sugar (crust: 1/3 cup, filling: 1 1/2 cups, topping: 2 tbsp)</li>
    <li>three 8 oz packages Cream Cheese, softened </li>
    <li>vanilla extract (filling: 1 tsp, topping 1/2 tsp)</li></ul><h6>Instructions </h6>
    <ol><li>Combine the crumbs &amp; sugar. Bake at 350&deg; F.</li>
    <li>\n<p>Beat the cream cheese.</p>\n<p>Add <b>egg</b> yolks.</p>\n</li></ol></div>
    <div><span>Categories: </span><div>Desserts</div></div><ul><li>cheesecake</li></ul>
    <h2>Search form</h2><ul><li>Home</li></ul></body></html>`;

  it('is read by its headings', () => {
    expect(readRecipePage(cheesecake)).toMatchObject({
      title: 'Family-Favorite Cheesecake',
      ingredients: [
        '2 1/2 cups graham cracker crumbs (about 40 squares)',
        '1/3 cup sugar (crust)',
        '1 1/2 cups sugar (filling)',
        '2 tbsp sugar (topping)',
        'three 8 oz packages Cream Cheese, softened',
        '1 tsp vanilla extract (filling)',
        '1/2 tsp vanilla extract (topping)',
      ],
      steps: [
        'Combine the crumbs & sugar. Bake at 350° F.',
        'Beat the cream cheese. Add egg yolks.',
      ],
      text: null,
    });
  });

  it('keeps the parts of a recipe together, and steps that a photo splits', () => {
    const html = `<h2>Ingredients</h2><h3>For the dough</h3><ul><li>2 cups flour</li></ul>
      <p>For the sauce:</p><ul><li>1 cup tomatoes</li></ul><h2>Directions</h2>
      <ol><li>Knead.</li></ol><p>Like this.</p><ol start="2"><li>Bake.</li></ol>
      <h2>More recipes</h2><ol><li>Soup</li></ol>`;
    expect(readRecipePage(html)).toMatchObject({
      ingredients: ['2 cups flour', '1 cup tomatoes'],
      steps: ['Knead.', 'Bake.'],
    });
  });

  it('is read without lists, and stops where the recipe does', () => {
    const html = `<p>Yield: 6 servings</p><p><strong>Ingredients:</strong></p><p>2 eggs<br>1 cup milk</p>
      <p><strong>Method:</strong></p><p>1. Whisk it all.</p><p>2. Fry until golden.</p>
      <p>Tags: easy</p><p>Subscribe now</p>`;
    expect(readRecipePage(html)).toMatchObject({
      servings: 6,
      ingredients: ['2 eggs', '1 cup milk'],
      steps: ['Whisk it all.', 'Fry until golden.'],
    });
  });

  // As wpr.org and melskitchencafe.com lay theirs out.
  it('is read with ingredients as paragraphs, and with the site around it', () => {
    const html = `<header><nav><ul><li>Share</li></ul></nav></header><p>Makes 16 pancakes.</p>
      <p>We use pantry-friendly ingredients.</p><h2><strong>Ingredients</strong></h2>
      <p>2&nbsp;cups (10 ounces) flour</p><p>¼<strong>&nbsp;</strong>cup oil</p>
      <h2><strong>Instructions</strong></h2><ol> <li>Whisk.</li> <li>Cook.</li> </ol>
      <div><p><em>© Copyright 2026</em></p></div><h2>Related Stories</h2><ul><li>Fish</li></ul>`;
    expect(readRecipePage(html)).toMatchObject({
      servings: null,
      ingredients: ['2 cups (10 ounces) flour', '¼ cup oil'],
      steps: ['Whisk.', 'Cook.'],
    });
    const card = `<h2>Ingredients for Old-Fashioned Pancakes</h2><ul><li>flour</li></ul>
      <div><h3>Ingredients</h3><div><ul><li>2 ¼&#32;cups flour</li></ul></div></div>
      <div><label><input>Cook Mode</label>Prevent your screen from going dark</div>
      <div><h3>Instructions&nbsp;</h3><div><ul><li><div>Whisk. </div></li></ul></div></div>
      <div>Author: Mel</div><div>Method: Griddle</div><h3>Recommended Products</h3><div>Whisk</div>`;
    expect(readRecipePage(card)).toMatchObject({
      ingredients: ['2 ¼ cups flour'],
      steps: ['Whisk.'],
    });
  });

  it('prefers the list with amounts over an article about the ingredients', () => {
    const html = `<h2>Ingredients</h2><ul><li>Flour: any kind works</li><li>Eggs: large</li></ul>
      <h2>Tips</h2><p>Relax.</p><h2>Ingredients</h2><ul><li>2 cups flour</li><li>3 eggs</li></ul>
      <h2>Instructions</h2><ul><li>Mix.</li></ul>`;
    expect(readRecipePage(html)).toMatchObject({
      ingredients: ['2 cups flour', '3 eggs'],
      steps: ['Mix.'],
    });
  });

  it('is not made out of a page that has no recipe', () => {
    const html = `<title>Soap</title><h2>Ingredients</h2><ul><li>Water</li><li>Glycerin</li></ul>`;
    expect(readRecipePage(html)).toBeNull();
  });

  it('does not get slow on a broken page', () => {
    const start = Date.now();
    for (const part of ['<', '<!--', '<h2>Ingredients</h2><p>1 egg</p>', '<script>', '<li>']) {
      readRecipePage(part.repeat(Math.floor(300_000 / part.length)));
    }
    expect(Date.now() - start).toBeLessThan(5000);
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
    ['three 8 oz packages Cream Cheese, softened', 'Cream Cheese', 3, 'package'],
    ['1/3 cup sugar (crust)', 'Sugar', 0.333, 'cup'],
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
