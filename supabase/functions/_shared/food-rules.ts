// Which foods break which allergy or diet, judged by name. The server drops recipes that fail, and
// the app checks saved ones again. Pure rules with no imports, so the app and its tests share them.
//
// A name can't prove that food is safe: brands differ and traces aren't listed. So these rules lean
// towards refusing too much, and nothing built on them may claim that food is free of an allergen.

/** The same word for "Tomatoes", "tomato" and "TOMATO". */
export function singularWord(word: string): string {
  if (word.length <= 3 || /(ss|us)$/.test(word)) return word;
  if (/(cook|brown|smooth)ies$/.test(word)) return word.slice(0, -1);
  if (word.endsWith('ies')) return `${word.slice(0, -3)}y`;
  if (/(sh|ch|x|ss|o)es$/.test(word)) return word.slice(0, -2);
  return word.endsWith('s') ? word.slice(0, -1) : word;
}

/** Lowercase, unaccented, singular words with a space on both ends, so whole words can be found. */
function normalize(text: string): string {
  const words = text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .match(/[\p{L}\p{N}]+/gu);
  return ` ${(words ?? []).map(singularWord).join(' ')} `;
}

const list = (names: string) => names.split(',').map((name) => normalize(name));

type Group = { has: string[]; not: string[] };

/** `not` holds names that contain one of the words but are something else. */
const group = (has: string, not = ''): Group => ({
  has: list(has),
  not: not ? list(not).sort((a, b) => b.length - a.length) : [],
});

const VEGAN_LABELS = ['vegan', 'plant based'];

const groups = {
  milk: group(
    'milk, butter, cream, cheese, yogurt, yoghurt, buttermilk, ghee, whey, casein, caseinate, curd, custard, kefir, dairy, half and half, creme, creme fraiche, mascarpone, ricotta, mozzarella, parmesan, parmigiano, pecorino, cheddar, feta, brie, camembert, gouda, gruyere, halloumi, paneer, provolone, asiago, monterey jack, pepper jack, colby, manchego, burrata, queso, cotija, quark, skyr, labneh, tzatziki, bechamel, alfredo, ranch, pesto, caesar dressing, ice cream, gelato, dulce de leche, milk chocolate, white chocolate, nutella, caramel, toffee, brioche, croissant, naan, buttercream, ganache, lactose, raita, lassi, carbonara, queso fresco, stroganoff',
    'almond milk, oat milk, soy milk, soya milk, coconut milk, rice milk, cashew milk, hemp milk, pea milk, hazelnut milk, nut milk, coconut cream, cream of coconut, oat cream, soy cream, cashew cream, cream of tartar, peanut butter, almond butter, cashew butter, nut butter, sunflower butter, sunflower seed butter, seed butter, sesame butter, cocoa butter, shea butter, apple butter, butter bean, butter lettuce, butter gem, coconut yogurt, coconut yoghurt, soy yogurt, soya yogurt, oat yogurt, almond yogurt, cashew cheese, nut cheese, bean curd, tofu curd',
  ),
  egg: group(
    'egg, mayonnaise, mayo, aioli, meringue, custard, hollandaise, bearnaise, frittata, omelette, omelet, quiche, eggnog, albumen, tartar sauce, caesar dressing, ranch, brioche, challah, carbonara, lemon curd, marshmallow, ladyfinger, souffle, egg wash, remoulade, thousand island, coleslaw, french toast, ramen noodle',
    'egg replacer, flax egg, egg substitute, egg plant',
  ),
  fish: group(
    'fish, salmon, tuna, cod, tilapia, halibut, trout, bass, snapper, mackerel, sardine, anchovy, herring, haddock, pollock, catfish, swordfish, mahi, grouper, flounder, sole, perch, pike, monkfish, eel, unagi, carp, whitefish, seabass, branzino, barramundi, caviar, roe, bonito, dashi, fish sauce, worcestershire, caesar dressing, caesar salad, surimi, imitation crab, lox, gravlax, kimchi, furikake, puttanesca, tapenade, nuoc mam, xo sauce, seafood',
  ),
  shellfish: group(
    'shellfish, shrimp, prawn, crab, lobster, crayfish, crawfish, langoustine, scampi, krill, clam, mussel, oyster, scallop, squid, calamari, octopus, cuttlefish, snail, escargot, abalone, conch, cockle, whelk, oyster sauce, shrimp paste, belacan, kimchi, surimi, paella, xo sauce, thai curry paste, red curry paste, green curry paste, seafood, laksa',
    'oyster mushroom, king oyster mushroom',
  ),
  treeNut: group(
    'nut, almond, walnut, pecan, cashew, pistachio, hazelnut, filbert, macadamia, brazil nut, pine nut, pignoli, chestnut, coconut, praline, marzipan, frangipane, nougat, nutella, gianduja, amaretto, amaretti, pesto, baklava, romesco, dukkah, granola, trail mix, muesli, mole',
    'water chestnut, nut free, pea nut',
  ),
  peanut: group(
    'peanut, nut, groundnut, satay, kung pao, gado gado, mole, trail mix',
    'pine nut, brazil nut, macadamia nut, cashew nut, water chestnut, nut milk',
  ),
  wheat: group(
    'wheat, flour, bread, breadcrumb, bread crumb, crumb, panko, pasta, spaghetti, penne, macaroni, fettuccine, fettuccini, linguine, linguini, lasagna, lasagne, rigatoni, fusilli, farfalle, orzo, orecchiette, tagliatelle, pappardelle, ziti, rotini, vermicelli, angel hair, ravioli, tortellini, gnocchi, noodle, ramen, udon, soba, ladyfinger, couscous, bulgur, farro, spelt, semolina, durum, seitan, kamut, einkorn, freekeh, tortilla, wrap, pita, naan, bagel, bun, roll, toast, crouton, cracker, pretzel, pie crust, pastry, phyllo, filo, puff pastry, pizza, dough, cake, cookie, biscuit, muffin, pancake, waffle, croissant, brioche, sourdough, baguette, ciabatta, focaccia, sandwich, burger, dumpling, wonton, gyoza, potsticker, spring roll, egg roll, soy sauce, shoyu, teriyaki, hoisin, oyster sauce, ponzu, roux, bechamel, gravy, beer, tempura, batter, falafel, crumpet, scone, matzo, graham cracker, wheat germ, bran, cereal, stuffing, meatball, meatloaf, quesadilla, burrito, malt',
    'almond flour, coconut flour, rice flour, chickpea flour, gram flour, corn flour, cornflour, masa flour, tapioca flour, potato flour, oat flour, buckwheat flour, cassava flour, corn tortilla, corn tostada, rice noodle, rice vermicelli, glass noodle, cellophane noodle, sweet potato noodle, zucchini noodle, shirataki noodle, kelp noodle, rice cracker, rice cake, corn cake, lettuce wrap, rice paper roll, rice paper wrap, rice bran, oat bran, ginger beer, root beer',
  ),
  gluten: group(
    'barley, rye, triticale, malt, malt vinegar, seitan, beer, ale, stout, lager',
    'ginger ale, ginger beer, root beer',
  ),
  soy: group(
    'soy, soya, soybean, tofu, tempeh, edamame, miso, natto, tamari, shoyu, teriyaki, hoisin, ponzu, okara, yuba, bean curd, soy sauce, oyster sauce, tvp, textured vegetable protein, gochujang, doenjang, black bean sauce, sriracha mayo, vegetable protein, worcestershire',
  ),
  sesame: group(
    'sesame, tahini, tahina, hummus, houmous, halva, halvah, zaatar, za atar, everything bagel, benne, gomasio, furikake, dukkah, baba ganoush, baba ghanoush, falafel, bulgogi',
  ),
  meat: group(
    'meat, beef, steak, veal, lamb, mutton, goat, venison, bison, rabbit, chicken, turkey, duck, goose, quail, poultry, liver, kidney, tripe, oxtail, brisket, rib, sirloin, ribeye, chuck, meatball, meatloaf, burger, bolognese, bone broth, bone marrow, gelatin, gelatine, marshmallow, tallow, suet, schmaltz, duck fat, jerky, pastrami, corned beef, bresaola, demi glace, sausage, hot dog, frankfurter',
    'kidney bean, cauliflower steak, cabbage steak, mushroom steak, veggie burger, vegetable burger, bean burger, black bean burger, lentil burger, mushroom burger, goat cheese, celery rib, rib of celery, rib celery, coconut meat, nut meat, vegetarian sausage, veggie sausage, chicken of the wood',
  ),
  pork: group(
    'pork, ham, bacon, pancetta, prosciutto, salami, pepperoni, chorizo, lard, guanciale, speck, mortadella, capicola, soppressata, sausage, bratwurst, kielbasa, andouille, hot dog, frankfurter, carnitas, gammon, spam, nduja, crackling, gelatin, gelatine, marshmallow, carbonara',
    'turkey bacon, beef bacon, turkey ham, turkey sausage, chicken sausage, beef sausage, lamb sausage, beef hot dog, turkey hot dog, turkey pepperoni, beef pepperoni, beef salami, coconut bacon, vegetarian sausage, veggie sausage, veggie bacon',
  ),
  alcohol: group(
    'alcohol, wine, beer, ale, stout, lager, rum, vodka, whiskey, whisky, bourbon, brandy, cognac, sherry, port, marsala, vermouth, sake, mirin, tequila, gin, liqueur, kahlua, amaretto, champagne, prosecco, cider, triple sec, cointreau, limoncello, shaoxing',
    'wine vinegar, red wine vinegar, white wine vinegar, rice wine vinegar, champagne vinegar, sherry vinegar, cider vinegar, apple cider vinegar, ginger ale, ginger beer, root beer, apple cider, port salut',
  ),
  honey: group('honey, honeycomb, beeswax, royal jelly', 'honeydew, honey dew'),
  finless: group(
    'catfish, eel, unagi, shark, swordfish, monkfish, sturgeon, caviar, turbot, skate',
  ),
  carbs: group(
    'rice, pasta, spaghetti, penne, macaroni, noodle, ramen, bread, breadcrumb, panko, bun, roll, bagel, pita, naan, tortilla, potato, flour, sugar, couscous, quinoa, oat, oatmeal, cereal, granola, corn, cornmeal, polenta, cracker, honey, maple syrup, jam, juice, gnocchi, bulgur, farro, barley, orzo, chip',
    'cauliflower rice, riced cauliflower, rice vinegar, rice wine vinegar, almond flour, coconut flour, zucchini noodle, shirataki noodle, kelp noodle, hearts of palm pasta, lemon juice, lime juice, sugar snap pea, sugar free, corned beef, baby corn, peppercorn, sugar substitute',
  ),
} satisfies Record<string, Group>;

type GroupName = keyof typeof groups;

/** Words that promise a food is made without a group: "vegan butter", "gluten-free pasta". */
const freeLabels: Partial<Record<GroupName, readonly string[]>> = {
  milk: [...VEGAN_LABELS, 'dairy free', 'non dairy', 'nondairy', 'milk free'],
  egg: [...VEGAN_LABELS, 'egg free', 'eggless'],
  fish: VEGAN_LABELS,
  shellfish: VEGAN_LABELS,
  wheat: ['gluten free', 'wheat free'],
  gluten: ['gluten free'],
  meat: [...VEGAN_LABELS, 'vegetarian', 'meatless', 'meat free'],
  pork: [...VEGAN_LABELS, 'vegetarian', 'meatless', 'meat free', 'pork free'],
  honey: ['vegan'],
  alcohol: ['alcohol free', 'non alcoholic', 'nonalcoholic'],
  soy: ['soy free'],
  peanut: ['peanut free', 'nut free'],
  treeNut: ['nut free'],
};

/** Foods whose names are also things a cook does, as in "roll it out" or "wrap in foil". */
const actions = new Set(
  list('roll, wrap, toast, batter, bass, sole, perch, pike, skate, port, rib, chip'),
);

/** What each suggested allergy and diet rules out. */
const restrictions: Record<string, readonly GroupName[]> = {
  milk: ['milk'],
  egg: ['egg'],
  fish: ['fish'],
  shellfish: ['shellfish'],
  'tree nut': ['treeNut'],
  peanut: ['peanut'],
  wheat: ['wheat'],
  soy: ['soy'],
  sesame: ['sesame'],

  vegetarian: ['meat', 'pork', 'fish', 'shellfish'],
  vegan: ['meat', 'pork', 'fish', 'shellfish', 'milk', 'egg', 'honey'],
  pescatarian: ['meat', 'pork'],
  halal: ['pork', 'alcohol'],
  kosher: ['pork', 'shellfish', 'finless'],
  'gluten free': ['wheat', 'gluten'],
  'dairy free': ['milk'],
  'low carb': ['carbs'],
};

/** Other ways people write an allergy. One nut or shellfish stands for all of them, to be careful. */
const alsoWritten: Record<string, readonly GroupName[]> = {
  dairy: ['milk'],
  lactose: ['milk'],
  casein: ['milk'],
  gluten: ['wheat', 'gluten'],
  celiac: ['wheat', 'gluten'],
  coeliac: ['wheat', 'gluten'],
  nut: ['treeNut', 'peanut'],
  almond: ['treeNut'],
  walnut: ['treeNut'],
  pecan: ['treeNut'],
  cashew: ['treeNut'],
  pistachio: ['treeNut'],
  hazelnut: ['treeNut'],
  macadamia: ['treeNut'],
  'brazil nut': ['treeNut'],
  'pine nut': ['treeNut'],
  groundnut: ['peanut'],
  seafood: ['fish', 'shellfish'],
  crustacean: ['shellfish'],
  mollusk: ['shellfish'],
  shrimp: ['shellfish'],
  prawn: ['shellfish'],
  crab: ['shellfish'],
  lobster: ['shellfish'],
  soya: ['soy'],
  soybean: ['soy'],
  tahini: ['sesame'],
  alcohol: ['alcohol'],
  pork: ['pork'],
  'red meat': ['meat', 'pork'],
};

const key = (restriction: string) => normalize(restriction).trim();

function rulesFor(restriction: string): readonly GroupName[] | null {
  const name = key(restriction).replace(/ (allergy|allergie|intolerance)$/, '');
  if (Object.hasOwn(restrictions, name)) return restrictions[name]!;
  return Object.hasOwn(alsoWritten, name) ? alsoWritten[name]! : null;
}

type Place = 'ingredient' | 'step';

/** The most telling name in the text that belongs to a group, or null. */
function findIn(text: string, name: GroupName, place: Place = 'ingredient'): string | null {
  const { has, not } = groups[name];
  let rest = text;
  for (const phrase of not) rest = rest.split(phrase).join(' _ ');
  const labels = freeLabels[name]?.join('|');
  const found = has.filter((food) => {
    if (place === 'step' && actions.has(food)) return false;
    if (!rest.includes(food)) return false;
    if (!labels) return true;
    // "vegan cream cheese" is fine, "vegan soup with cheese" is not.
    const labeled = new RegExp(
      ` (?:${labels})(?: (?!(?:with|and|or|in|on|plus) )[^ ]+){0,2}${food}`,
      'g',
    );
    return rest
      .replace(labeled, ' _ ')
      .replace(new RegExp(` (?:${labels}) `, 'g'), ' _ ')
      .includes(food);
  });
  // "soy sauce" says more than "soy".
  return found.sort((a, b) => b.length - a.length)[0]?.trim() ?? null;
}

export type CheckedRecipe = {
  title: string;
  ingredients: readonly { name: string; swap: string | null }[];
  steps: readonly string[];
};

/** Something in a recipe that goes against what a person told us. */
export type Conflict = { restriction: string; found: string };

/**
 * Everything in a recipe that breaks these allergies and diets. It reads the title and steps too,
 * because "finish with butter" counts even when butter isn't in the list.
 */
export function findConflicts(recipe: CheckedRecipe, limits: readonly string[]): Conflict[] {
  const foods = recipe.ingredients
    .flatMap(({ name, swap }) => (swap ? [name, swap] : [name]))
    .map(normalize);
  const prose = [recipe.title, ...recipe.steps].map(normalize);

  const search = (group: GroupName): string | null => {
    for (const food of foods) {
      const found = findIn(food, group);
      if (found) return found;
    }
    // With oat milk in the list, "add the milk" means the oat milk.
    for (const text of prose) {
      const found = findIn(text, group, 'step');
      if (found && !foods.some((food) => food.includes(` ${found} `))) return found;
    }
    return null;
  };
  const searchWord = (word: string) =>
    [...foods, ...prose].some((text) => text.includes(word)) ? word.trim() : null;

  return limits.flatMap((restriction) => {
    const name = key(restriction);
    const rules = rulesFor(restriction);
    let found: string | null = null;
    if (rules) {
      for (const rule of rules) found ??= search(rule);
      // Kosher cooking also keeps meat and milk apart.
      if (!found && name === 'kosher') {
        const meat = search('meat');
        const milk = search('milk');
        if (meat && milk) found = `${meat} with ${milk}`;
      }
    } else if (name && !UNCHECKED_DIETS.includes(name)) {
      found = searchWord(` ${name} `);
    }
    return found ? [{ restriction, found }] : [];
  });
}

/** Foods a person would rather not eat. Matches whole words in the title and the ingredients. */
export function findDisliked(recipe: CheckedRecipe, dislikes: readonly string[]): string[] {
  const texts = [recipe.title, ...recipe.ingredients.map((item) => item.name)].map(normalize);
  return dislikes.filter((food) => {
    const word = normalize(food);
    return word.trim() !== '' && texts.some((text) => text.includes(word));
  });
}

/** Goals that no ingredient name can confirm. */
const UNCHECKED_DIETS = ['high protein'];

/** How well a restriction can be checked: by its foods, only by its own name, or not at all. */
export function checkability(restriction: string): 'foods' | 'name' | 'none' {
  if (rulesFor(restriction)) return 'foods';
  return UNCHECKED_DIETS.includes(key(restriction)) ? 'none' : 'name';
}
