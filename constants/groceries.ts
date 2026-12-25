import type { IngredientCategory, StorageLocation } from '@/services/inventory';
import type { Aisle } from '@/services/shopping';

/**
 * The groceries people can pick from: foods, their types, and brands that make them.
 *
 * - One type to a line, with its drawing from `food-art.ts` after a bar. Without one, it has a drawing
 *   in `food-drawings.ts` under its own name. No two types may look the same; a test checks that.
 * - `same`: any of these will do where a recipe asks for the food itself. Whole milk is milk. Oat milk
 *   is not, and neither is anything that would matter to someone with an allergy or a diet. A name
 *   says which food, where that isn't the one it is listed under.
 * - Brands are names only, for the ones that sell that kind of food in the United States. No logos and
 *   no package artwork. The list is a shortcut: people can write any other brand.
 */
export type GrocerySet = {
  brands?: string;
  same?: true | string;
  place?: StorageLocation;
  items: string;
};
export type GroceryFood = {
  name: string;
  aisle: Aisle;
  category: IngredientCategory;
  /** Null for what isn't food. */
  place: StorageLocation | null;
  /** The type whose drawing stands for all of them, when the food has none by its own name. */
  picture?: string;
  sets: readonly GrocerySet[];
};
export type GroceryShelf = { id: string; label: string; foods: readonly GroceryFood[] };

const fruit = { aisle: 'produce', category: 'fruits', place: 'refrigerator' } as const;
const counterFruit = { ...fruit, place: 'pantry' } as const;
const vegetable = { aisle: 'produce', category: 'vegetables', place: 'refrigerator' } as const;
const rootCellar = { ...vegetable, place: 'pantry' } as const;
const dairy = { aisle: 'dairy', category: 'dairy', place: 'refrigerator' } as const;
const meat = { aisle: 'meat_seafood', category: 'meat', place: 'refrigerator' } as const;
const seafood = { aisle: 'meat_seafood', category: 'seafood', place: 'refrigerator' } as const;
const bakery = { aisle: 'bakery', category: 'bread', place: 'pantry' } as const;
const grain = { aisle: 'pantry', category: 'grains', place: 'pantry' } as const;
const pasta = { aisle: 'pantry', category: 'pasta', place: 'pantry' } as const;
const shelf = { aisle: 'pantry', category: 'other', place: 'pantry' } as const;
const sauce = { aisle: 'pantry', category: 'condiments', place: 'pantry' } as const;
const spice = { aisle: 'pantry', category: 'spices', place: 'pantry' } as const;
const snack = { aisle: 'pantry', category: 'snacks', place: 'pantry' } as const;
const drink = { aisle: 'pantry', category: 'beverages', place: 'pantry' } as const;
const coldDrink = { ...drink, place: 'refrigerator' } as const;
const frozen = { aisle: 'frozen', category: 'frozen_foods', place: 'freezer' } as const;
const deli = { aisle: 'produce', category: 'other', place: 'refrigerator' } as const;
const household = { aisle: 'other', category: 'other', place: null } as const;

export const groceryShelves: readonly GroceryShelf[] = [
  {
    id: 'dairy',
    label: 'Dairy and eggs',
    foods: [
      {
        name: 'Milk',
        ...dairy,
        sets: [
          {
            same: true,
            brands: 'Horizon Organic, Organic Valley, Fairlife, Lactaid, Maple Hill, Hood, Dean’s',
            items: `Whole milk | jug white red
              2% milk | jug white blue
              1% milk | jug white lime
              Skim milk | jug white pink
              Lactose-free milk | carton white teal heart`,
          },
          {
            brands: 'Horizon Organic, Fairlife, TruMoo, Nesquik, Organic Valley',
            items: `Chocolate milk
              Strawberry milk | juice pink red strawberry`,
          },
          {
            brands: 'Oatly, Califia Farms, Planet Oat, Chobani, Silk, Minor Figures',
            items: `Oat milk | carton sky sand oat`,
          },
          {
            brands: 'Almond Breeze, Silk, Califia Farms, Elmhurst 1925, Three Trees',
            items: `Almond milk | carton cream brown almond
              Vanilla almond milk | carton butter brown vanilla`,
          },
          {
            brands: 'Silk, Westsoy, Edensoy, Pacific Foods',
            items: `Soy milk | carton mint green soy`,
          },
          {
            brands: 'So Delicious, Silk, Califia Farms',
            items: `Coconut milk drink | carton white cocoa coconut`,
          },
          {
            brands: 'Elmhurst 1925, Forager Project, Silk',
            items: `Cashew milk | carton cream orange cashew`,
          },
          {
            brands: 'Rice Dream, Pacific Foods',
            items: `Rice milk | carton white navy rice`,
          },
          { brands: 'Ripple', items: `Pea milk | carton white green pea` },
          { brands: 'Milkadamia', items: `Macadamia milk | carton blush brown nut` },
          { brands: 'Meyenberg', items: `Goat milk | carton white gray drop` },
        ],
      },
      {
        name: 'Eggs',
        ...dairy,
        category: 'eggs',
        sets: [
          {
            same: true,
            brands:
              'Vital Farms, Eggland’s Best, Pete and Gerry’s, Happy Egg Co., Nellie’s, Organic Valley',
            items: `Large eggs | egg white gray
              Extra large eggs | egg white blue
              Brown eggs | egg sand gray
              Free-range eggs | egg sand green
              Pasture-raised eggs | egg apricot forest leaf
              Organic eggs | egg cream lime leaf`,
          },
          {
            brands: 'Egg Beaters, Bob Evans, AllWhites',
            items: `Liquid egg whites | carton white yellow egg
              Hard-boiled eggs | dish sky yellow egg`,
          },
          { items: `Quail eggs | egg cream cocoa` },
          { brands: 'JUST Egg', items: `Plant-based egg | bottle yellow green pea` },
        ],
      },
      {
        name: 'Butter',
        ...dairy,
        sets: [
          {
            same: true,
            brands:
              'Land O’Lakes, Kerrygold, Challenge, Tillamook, Vital Farms, Plugrá, Organic Valley, Cabot',
            items: `Unsalted butter | block butter sky
              Salted butter | block butter navy
              Irish butter | block yellow green
              Cultured butter | block butter teal`,
          },
          {
            brands: 'Land O’Lakes, Kerrygold',
            items: `Spreadable butter | dish yellow blue butter
              Whipped butter | tub butter navy butter`,
          },
          {
            brands: 'Earth Balance, Miyoko’s, Country Crock',
            items: `Vegan butter | dish mint green leaf
              Margarine`,
          },
          { brands: '4th & Heart, Ancient Organics', items: 'Ghee' },
        ],
      },
      {
        name: 'Yogurt',
        ...dairy,
        sets: [
          {
            same: true,
            brands: 'Stonyfield, Dannon, Brown Cow, Nancy’s, Wallaby, Siggi’s',
            items: `Plain yogurt | tub white blue
              Whole milk yogurt | tub cream red drop`,
          },
          {
            brands: 'Chobani, Fage, Oikos, Stonyfield, Wallaby, Siggi’s',
            items: `Greek yogurt
              Vanilla Greek yogurt | tub butter navy vanilla`,
          },
          {
            brands: 'Yoplait, Chobani, Dannon, Noosa, Stonyfield, Tillamook, Siggi’s',
            items: `Vanilla yogurt | tub butter orange vanilla
              Strawberry yogurt | tub blush red strawberry
              Blueberry yogurt | tub lilac navy blueberry
              Peach yogurt | tub apricot orange peach
              Raspberry yogurt | tub pink rose raspberry
              Cherry yogurt | tub blush plum cherry
              Lemon yogurt | tub butter yellow lemon
              Honey yogurt | tub cream yellow honey
              Coconut yogurt | tub white cocoa coconut`,
          },
          { brands: 'Siggi’s, Icelandic Provisions', items: `Skyr | tub sky navy snow` },
          {
            brands: 'Silk, Kite Hill, So Delicious, Forager Project',
            items: `Almond milk yogurt | tub sand brown almond
              Oat milk yogurt | tub sky brown oat`,
          },
          {
            brands: 'Chobani, Danimals, Siggi’s, Lifeway',
            items: `Drinkable yogurt | juice pink navy raspberry
              Kefir`,
          },
          { brands: 'Yoplait, Stonyfield, Siggi’s', items: `Yogurt tubes | sticks pink plum` },
        ],
      },
      {
        name: 'Cheddar',
        ...dairy,
        sets: [
          {
            same: true,
            brands: 'Tillamook, Cabot, Cracker Barrel, Kraft, Sargento, Kerrygold, Dubliner',
            items: `Mild cheddar | block apricot red
              Sharp cheddar | block orange black
              Extra sharp cheddar | block orange plum
              White cheddar | block cream forest
              Aged cheddar | wedge apricot cocoa
              Shredded cheddar | bag orange red cheese
              Sliced cheddar | slices orange apricot`,
          },
        ],
      },
      {
        name: 'Mozzarella',
        ...dairy,
        sets: [
          {
            same: true,
            brands: 'BelGioioso, Galbani, Polly-O, Sargento, Kraft, Organic Valley',
            items: `Fresh mozzarella
              Low-moisture mozzarella | block white red
              Shredded mozzarella | bag white red cheese
              Mozzarella pearls | balls white sky`,
          },
          { brands: 'BelGioioso, Galbani', items: 'Burrata' },
        ],
      },
      {
        name: 'Cheese',
        ...dairy,
        picture: 'Swiss cheese',
        sets: [
          {
            brands: 'BelGioioso, Sartori, Kraft, Sargento',
            items: `Parmesan | wedge butter brown
              Grated parmesan | spice butter green cheese
              Romano | wedge cream black
              Pecorino
              Asiago
              Shredded Italian blend | bag cream green cheese`,
          },
          {
            brands: 'Sargento, Tillamook, Boar’s Head, Kraft, Finlandia',
            items: `Swiss cheese | holes butter apricot
              Provolone | rounds cream sand
              Colby Jack | block apricot cream
              Monterey Jack | block white blue
              Pepper Jack | slices cream red chili
              Muenster | slices white orange
              Havarti | slices butter cream
              Gouda | wheel yellow red
              Smoked gouda | wheel butter brown
              Edam | wheel butter orange`,
          },
          {
            brands: 'Kraft, Velveeta, Borden, Tillamook',
            items: `American cheese | slices yellow orange
              Processed cheese | long yellow red cheese`,
          },
          {
            brands: 'Président, Boursin, Cypress Grove, Vermont Creamery, Laura Chenel, Athenos',
            items: `Brie | wheel cream white
              Camembert | wheel white sand
              Goat cheese | sticks white teal
              Feta
              Feta crumbles | dish white navy cheese
              Blue cheese
              Gorgonzola
              Garlic and herb cheese | tub white green garlic
              Halloumi
              Gruyère | wedge yellow sand
              Manchego | wedge butter black
              Fontina
              Paneer | cubes white cream`,
          },
          {
            brands: 'Cacique, El Mexicano, V&V Supremo, Tillamook, Sargento',
            items: `Queso fresco | wheel white green
              Cotija
              Oaxaca cheese
              Shredded Mexican blend | bag yellow green cheese`,
          },
          {
            brands: 'Frigo, Sargento, Horizon Organic, Babybel, The Laughing Cow',
            items: `String cheese | sticks white blue
              Mini cheese wheels | trio red white
              Spreadable cheese wedges | wheel white blue`,
          },
          { brands: 'BelGioioso, Galbani, Calabro', items: 'Ricotta\nMascarpone' },
          {
            brands: 'Daiya, Violife, Miyoko’s, Follow Your Heart',
            items: `Vegan cheese | slices cream green leaf`,
          },
        ],
      },
      {
        name: 'Cream cheese',
        ...dairy,
        sets: [
          {
            same: true,
            brands: 'Philadelphia, Organic Valley, Nancy’s, Tillamook',
            items: `Plain cream cheese | long white blue
              Whipped cream cheese | dish white blue
              Light cream cheese | long white sky drop`,
          },
          {
            brands: 'Philadelphia, Kite Hill, Miyoko’s',
            items: `Chive cream cheese | dish white green onion
              Strawberry cream cheese | dish blush pink strawberry
              Neufchâtel | long cream teal`,
          },
        ],
      },
      {
        name: 'Cottage cheese',
        ...dairy,
        sets: [
          {
            same: true,
            brands: 'Good Culture, Daisy, Breakstone’s, Knudsen, Friendship',
            items: `Whole milk cottage cheese | tub white red cheese
              Low-fat cottage cheese | tub white teal cheese`,
          },
          { items: `Pineapple cottage cheese | tub white yellow pineapple` },
        ],
      },
      {
        name: 'Cream',
        ...dairy,
        sets: [
          {
            brands: 'Horizon Organic, Organic Valley, Land O’Lakes, Darigold',
            items: `Heavy cream | carton cream red
              Whipping cream | carton cream plum
              Half and half | carton cream navy
              Light cream | carton cream teal
              Crème fraîche`,
          },
          {
            brands: 'Daisy, Breakstone’s, Organic Valley',
            items: `Sour cream\nLight sour cream | dish sky white drop`,
          },
          {
            brands: 'Coffee mate, International Delight, Califia Farms, Chobani, Nutpods',
            items: `Vanilla creamer | juice cream brown vanilla
              Hazelnut creamer | juice cream green nut
              Caramel creamer | juice sand red caramel
              Oat creamer | juice cream navy oat`,
          },
          { brands: 'Reddi-wip, Cabot, So Delicious', items: `Whipped cream | spice white red` },
          { items: 'Buttermilk\nEggnog | carton butter green egg' },
        ],
      },
    ],
  },
  {
    id: 'fruit',
    label: 'Fruit',
    foods: [
      {
        name: 'Apples',
        ...fruit,
        sets: [
          {
            same: true,
            items: `Gala apples
              Fuji apples
              Honeycrisp apples
              Granny Smith apples
              Golden Delicious apples
              Red Delicious apples
              Pink Lady apples`,
          },
        ],
      },
      {
        name: 'Bananas',
        ...counterFruit,
        sets: [{ brands: 'Chiquita, Dole, Del Monte', items: 'Bananas\nPlantains' }],
      },
      {
        name: 'Oranges',
        ...fruit,
        sets: [
          {
            same: true,
            brands: 'Sunkist',
            items: `Navel oranges | trio orange green
              Blood oranges
              Cara Cara oranges`,
          },
          {
            brands: 'Cuties, Halos, Sunkist',
            items: `Mandarins | trio apricot forest
              Clementines | balls orange lime
              Tangerines | ovals orange green`,
          },
        ],
      },
      {
        name: 'Citrus',
        ...fruit,
        picture: 'Limes',
        sets: [
          {
            brands: 'Sunkist, Limoneira',
            items: `Lemons
              Meyer lemons | ovals yellow green
              Limes
              Key limes | balls lime sand
              Grapefruit
              Pomelo | trio lime forest
              Kumquats | balls orange sand`,
          },
        ],
      },
      {
        name: 'Berries',
        ...fruit,
        sets: [
          {
            brands: 'Driscoll’s, Naturipe, Wish Farms',
            items: `Strawberries
              Blueberries
              Raspberries
              Blackberries
              Golden raspberries
              Cranberries
              Mixed berries | balls plum red`,
          },
        ],
      },
      {
        name: 'Grapes',
        ...fruit,
        sets: [
          { same: true, items: `Red grapes\nGreen grapes\nBlack grapes` },
          { items: `Cotton Candy grapes | balls mint pink` },
        ],
      },
      {
        name: 'Pears',
        ...fruit,
        sets: [
          {
            same: true,
            items: `Bartlett pears | ovals lime brown
              Bosc pears
              Anjou pears
              Red pears`,
          },
          { items: 'Asian pears' },
        ],
      },
      {
        name: 'Peaches and plums',
        ...counterFruit,
        picture: 'Peaches',
        sets: [
          {
            items: `Peaches
              White peaches
              Nectarines
              Plums
              Red plums
              Apricots
              Pluots | trio rose green
              Cherries
              Rainier cherries`,
          },
        ],
      },
      {
        name: 'Melon',
        ...fruit,
        sets: [
          {
            items: `Watermelon
              Yellow watermelon
              Cantaloupe
              Honeydew
              Cut melon | dish orange lime`,
          },
        ],
      },
      {
        name: 'Tropical fruit',
        ...counterFruit,
        picture: 'Pineapple',
        sets: [
          {
            brands: 'Dole, Del Monte',
            items: `Pineapple
              Mangoes
              Papaya
              Kiwis
              Golden kiwis
              Dragon fruit
              Passion fruit
              Guava
              Lychee
              Rambutan
              Star fruit
              Jackfruit
              Durian
              Mangosteen
              Coconut`,
          },
        ],
      },
      {
        name: 'Avocados',
        ...counterFruit,
        sets: [
          {
            same: true,
            brands: 'Avocados From Mexico, Mission',
            items: `Hass avocados | ovals forest brown
              Mini avocados | trio forest brown`,
          },
          { brands: 'Wholly, Good Foods, Sabra', items: `Guacamole | dish lime forest avocado` },
        ],
      },
      {
        name: 'More fruit',
        ...fruit,
        picture: 'Pomegranate',
        sets: [
          {
            items: `Pomegranate
              Persimmons
              Figs
              Green figs
              Dates
              Quince | trio yellow green
              Rhubarb | sticks rose green
              Gooseberries
              Fruit salad | bowl red sky`,
          },
        ],
      },
    ],
  },
  {
    id: 'vegetables',
    label: 'Vegetables',
    foods: [
      {
        name: 'Tomatoes',
        ...rootCellar,
        sets: [
          {
            same: true,
            brands: 'NatureSweet, Sunset',
            items: `Beefsteak tomatoes
              Roma tomatoes | ovals red green
              Tomatoes on the vine | trio red green
              Heirloom tomatoes
              Yellow tomatoes`,
          },
          {
            brands: 'NatureSweet, Sunset',
            items: `Cherry tomatoes | balls red green
              Grape tomatoes | balls rose sky
              Tomatillos`,
          },
        ],
      },
      {
        name: 'Potatoes',
        ...rootCellar,
        sets: [
          {
            same: true,
            brands: 'The Little Potato Company, Green Giant, Tasteful Selections',
            items: `Russet potatoes
              Yukon Gold potatoes
              Red potatoes
              Baby potatoes | sack cream red potato
              Fingerling potatoes
              Purple potatoes`,
          },
          { items: 'Sweet potatoes\nJapanese sweet potatoes\nYams | ovals brown orange' },
        ],
      },
      {
        name: 'Onions',
        ...rootCellar,
        sets: [
          {
            same: true,
            items: `Yellow onions
              White onions
              Red onions
              Sweet onions`,
          },
          { items: 'Shallots | ovals rose brown\nPearl onions | balls white lilac' },
          { items: 'Green onions\nLeeks\nChives', place: 'refrigerator' },
        ],
      },
      {
        name: 'Garlic',
        ...rootCellar,
        sets: [
          {
            brands: 'Christopher Ranch, Spice World',
            items: `Garlic bulbs
              Peeled garlic | jar cream green garlic
              Minced garlic | jar butter black garlic`,
          },
        ],
      },
      {
        name: 'Bell peppers',
        ...vegetable,
        sets: [
          {
            same: true,
            items: `Red bell peppers
              Green bell peppers
              Yellow bell peppers
              Orange bell peppers
              Mini sweet peppers | sack yellow red pepper`,
          },
        ],
      },
      {
        name: 'Hot peppers',
        ...vegetable,
        picture: 'Serrano peppers',
        sets: [
          {
            items: `Jalapeños
              Serrano peppers
              Habaneros
              Poblanos
              Thai chilies
              Shishito peppers
              Anaheim peppers
              Banana peppers`,
          },
        ],
      },
      {
        name: 'Salad greens',
        ...vegetable,
        picture: 'Spring mix',
        sets: [
          {
            brands: 'Earthbound Farm, Taylor Farms, Dole, Fresh Express, Organicgirl',
            items: `Romaine lettuce | bunch lime cream
              Iceberg lettuce
              Butter lettuce | bunch mint lime
              Red leaf lettuce | bunch plum green
              Spring mix | dish mint white leaf
              Arugula
              Watercress | bunch forest cream
              Radicchio
              Endive
              Frisée`,
          },
          {
            brands: 'Taylor Farms, Dole, Fresh Express',
            items: `Caesar salad kit | bag green yellow cheese
              Chopped salad kit | bag green orange carrot
              Coleslaw mix | bag mint plum carrot`,
          },
        ],
      },
      {
        name: 'Spinach',
        ...vegetable,
        sets: [
          {
            same: true,
            brands: 'Earthbound Farm, Organicgirl, Taylor Farms, Dole',
            items: `Baby spinach | dish green white leaf\nBunched spinach | bunch green rose`,
          },
        ],
      },
      {
        name: 'Cooking greens',
        ...vegetable,
        picture: 'Kale',
        sets: [
          {
            items: `Kale
              Lacinato kale | bunch forest lime
              Collard greens
              Swiss chard | bunch green red
              Rainbow chard | bunch green yellow
              Mustard greens | bunch lime green
              Bok choy
              Napa cabbage
              Green cabbage
              Red cabbage
              Savoy cabbage`,
          },
        ],
      },
      {
        name: 'Broccoli and cauliflower',
        ...vegetable,
        picture: 'Broccoli',
        sets: [
          {
            brands: 'Green Giant, Taylor Farms, Mann’s',
            items: `Broccoli
              Broccoli florets | bag mint green broccoli
              Broccolini | bunch forest green
              Cauliflower
              Cauliflower florets | dish white lime
              Brussels sprouts
              Romanesco | trio lime green`,
          },
        ],
      },
      {
        name: 'Carrots',
        ...vegetable,
        sets: [
          {
            same: true,
            brands: 'Bolthouse Farms, Grimmway Farms',
            items: `Whole carrots
              Baby carrots | bag orange green carrot
              Purple carrots
              Shredded carrots | dish apricot orange carrot`,
          },
        ],
      },
      {
        name: 'Cucumbers and squash',
        ...vegetable,
        picture: 'Zucchini',
        sets: [
          {
            items: `Cucumbers
              English cucumbers
              Persian cucumbers
              Zucchini
              Yellow squash`,
          },
          {
            place: 'pantry',
            items: `Butternut squash
              Acorn squash
              Spaghetti squash | ovals yellow brown
              Pumpkin`,
          },
        ],
      },
      {
        name: 'Mushrooms',
        ...vegetable,
        sets: [
          {
            same: true,
            brands: 'Monterey, Giorgio, Phillips',
            items: `White mushrooms
              Cremini mushrooms
              Portobello mushrooms
              Sliced mushrooms | dish cream navy mushroom`,
          },
          { items: 'Shiitake\nOyster mushrooms\nEnoki\nMorels' },
        ],
      },
      {
        name: 'Roots',
        ...vegetable,
        picture: 'Beets',
        sets: [
          {
            items: `Beets
              Golden beets
              Radishes
              Daikon
              Turnips
              Parsnips
              Rutabaga | trio plum cream
              Celery root
              Kohlrabi
              Jicama
              Ginger
              Turmeric root
              Horseradish`,
          },
        ],
      },
      {
        name: 'Green vegetables',
        ...vegetable,
        picture: 'Green beans',
        sets: [
          {
            items: `Green beans
              Asparagus
              White asparagus | sticks cream lime
              Snap peas
              Snow peas
              Celery
              Celery hearts | sticks lime cream
              Artichokes
              Okra
              Fennel
              Eggplant
              White eggplant
              Corn on the cob
              Baby corn
              Edamame
              Bean sprouts | sprouts yellow cream
              Alfalfa sprouts | sprouts green mint`,
          },
        ],
      },
      {
        name: 'Fresh herbs',
        ...vegetable,
        picture: 'Basil',
        sets: [
          {
            items: `Basil
              Cilantro
              Parsley
              Mint
              Dill
              Thyme
              Rosemary
              Sage
              Tarragon
              Lemongrass
              Curry leaves`,
          },
        ],
      },
    ],
  },
  {
    id: 'meat',
    label: 'Meat',
    foods: [
      {
        name: 'Chicken',
        ...meat,
        sets: [
          {
            same: true,
            brands: 'Perdue, Tyson, Foster Farms, Bell & Evans, Just Bare, Springer Mountain Farms',
            items: `Chicken breast | breast blush white
              Chicken thighs | thighs blush white
              Chicken drumsticks | drumsticks apricot white
              Chicken wings | wings apricot blush
              Chicken tenders | fingers blush rose
              Whole chicken | whole cream sky`,
          },
          {
            brands: 'Perdue, Tyson, Foster Farms',
            items: `Ground chicken | mince blush sky chicken
              Rotisserie chicken | whole brown black
              Chicken sausage | links apricot green
              Grilled chicken strips | bag apricot navy chicken`,
          },
        ],
      },
      {
        name: 'Beef',
        ...meat,
        sets: [
          {
            brands: 'Laura’s Lean, Pre, Certified Angus Beef',
            items: `Ground beef | mince red white meat
              Lean ground beef | mince red green meat
              Beef patties | patties rose cocoa
              Stew beef | cubes red blush
              Beef roast | block red cream
              Brisket | block cocoa red
              Short ribs | tbone rose cream
              Shaved beef | rounds rose blush`,
          },
          { brands: 'Boar’s Head, Freirich', items: `Corned beef | block rose pink` },
        ],
      },
      {
        name: 'Steak',
        ...meat,
        sets: [
          {
            same: true,
            brands: 'Certified Angus Beef, Pre',
            items: `Ribeye steak | steak red cream
              Sirloin steak | steak rose sand
              New York strip steak
              Filet mignon | patties red cream
              T-bone steak | tbone red cream
              Flank steak | breast red rose
              Skirt steak | strips red rose`,
          },
        ],
      },
      {
        name: 'Pork',
        ...meat,
        sets: [
          {
            brands: 'Smithfield, Niman Ranch, Hormel, Prairie Fresh',
            items: `Pork chops | chop pink cream
              Pork tenderloin | breast pink rose
              Pork shoulder | whole pink sky
              Pork belly | strips pink cream
              Ground pork | mince pink sky pig
              Pork ribs
              Baby back ribs | tbone pink cream
              Pulled pork | dish brown red pig`,
          },
        ],
      },
      {
        name: 'Bacon',
        ...meat,
        sets: [
          {
            same: true,
            brands: 'Oscar Mayer, Hormel Black Label, Wright, Smithfield, Applegate',
            items: `Smoked bacon | strips rose cream
              Thick-cut bacon | strips red cream
              Maple bacon | strips brown apricot`,
          },
          {
            brands: 'Butterball, Oscar Mayer, Applegate',
            items: `Turkey bacon | strips brown rose
              Canadian bacon | rounds pink rose
              Pancetta
              Bacon bits | jar rose red pig`,
          },
        ],
      },
      {
        name: 'Sausages and hot dogs',
        ...meat,
        picture: 'Sausage',
        sets: [
          {
            brands: 'Johnsonville, Jimmy Dean, Hillshire Farm, Aidells, Premio',
            items: `Italian sausage | links rose green
              Hot Italian sausage | links red orange
              Bratwurst | links cream brown
              Breakfast sausage | links brown cocoa
              Smoked sausage | links rose cocoa
              Kielbasa | links brown rose
              Andouille | links cocoa red
              Chorizo`,
          },
          {
            brands: 'Oscar Mayer, Nathan’s Famous, Ball Park, Hebrew National, Applegate',
            items: `Beef hot dogs | links red rose
              Turkey hot dogs | links apricot rose
              Corn dogs | sticks apricot brown`,
          },
        ],
      },
      {
        name: 'Deli meat',
        ...meat,
        sets: [
          {
            brands: 'Boar’s Head, Hillshire Farm, Oscar Mayer, Applegate, Dietz & Watson',
            items: `Sliced turkey | rounds cream apricot
              Sliced ham | rounds pink blush
              Honey ham | slices pink yellow honey
              Roast beef | rounds rose brown
              Sliced chicken | slices cream sand chicken
              Bologna | rounds pink red
              Pastrami | rounds rose black
              Salami
              Genoa salami | rounds red white
              Pepperoni | rounds red orange
              Prosciutto
              Mortadella | rounds pink white`,
          },
        ],
      },
      {
        name: 'Turkey',
        ...meat,
        sets: [
          {
            brands: 'Butterball, Jennie-O, Honeysuckle White',
            items: `Ground turkey | mince apricot white meat
              Turkey breast | breast apricot cream
              Whole turkey | whole brown sky
              Turkey burgers | patties apricot brown`,
          },
        ],
      },
      {
        name: 'Lamb and more',
        ...meat,
        picture: 'Lamb chops',
        sets: [
          {
            items: `Lamb chops | chop rose white
              Ground lamb | mince rose sand meat
              Leg of lamb | drumsticks rose cream
              Veal
              Duck
              Bison | mince brown sky meat
              Venison
              Rabbit`,
          },
        ],
      },
      {
        name: 'Meat-free',
        ...deli,
        picture: 'Tofu',
        sets: [
          {
            brands: 'House Foods, Nasoya, Hodo, Wildwood',
            items: `Firm tofu | block white green
              Silken tofu | long white green soy
              Fried tofu | cubes sand butter
              Tempeh`,
          },
          {
            brands: 'Impossible, Beyond Meat, Gardein, MorningStar Farms, Lightlife, Field Roast',
            items: `Plant-based burgers | patties brown green
              Plant-based ground | mince brown green leaf
              Plant-based sausage | links brown lime
              Veggie burgers | patties orange green
              Seitan | cubes brown sand`,
          },
        ],
      },
    ],
  },
  {
    id: 'seafood',
    label: 'Fish and seafood',
    foods: [
      {
        name: 'Salmon',
        ...seafood,
        sets: [
          {
            same: true,
            items: `Atlantic salmon | fillet apricot cream
              Sockeye salmon | fillet red apricot
              Salmon steaks | steak apricot cream`,
          },
          {
            brands: 'Echo Falls, Ducktrap, Acme',
            items: `Smoked salmon | strips apricot orange\nLox | slices apricot orange fish`,
          },
        ],
      },
      {
        name: 'Fish',
        ...seafood,
        sets: [
          {
            items: `Cod | fillet white sky
              Tilapia
              Halibut
              Haddock
              Trout
              Catfish
              Flounder
              Mahi mahi | fillet blush rose
              Tuna steaks | steak rose red
              Swordfish
              Sea bass
              Snapper | fillet pink rose
              Mackerel
              Whole sardines | links blue gray`,
          },
        ],
      },
      {
        name: 'Shrimp',
        ...seafood,
        sets: [
          {
            same: true,
            items: `Raw shrimp | dish sky navy shrimp
              Cooked shrimp | dish blush rose shrimp
              Jumbo shrimp | dish white orange shrimp`,
          },
        ],
      },
      {
        name: 'Shellfish',
        ...seafood,
        picture: 'Lobster',
        sets: [
          {
            items: `Crab
              Crab meat | tub white red shrimp
              Imitation crab | sticks white red
              Lobster
              Scallops
              Mussels
              Clams
              Oysters
              Squid
              Octopus`,
          },
        ],
      },
    ],
  },
  {
    id: 'bakery',
    label: 'Bread and bakery',
    foods: [
      {
        name: 'Bread',
        ...bakery,
        picture: 'White bread',
        sets: [
          {
            same: true,
            brands: 'Dave’s Killer Bread, Nature’s Own, Sara Lee, Pepperidge Farm, Arnold, Wonder',
            items: `White bread | slice brown cream
              Whole wheat bread | slice cocoa sand
              Multigrain bread | loaf brown green wheat
              Sourdough | boule sand cream
              Rye bread | boule cocoa sand
              Oat bread | loaf sand sky oat
              Honey wheat bread | loaf brown yellow honey
              Brioche loaf | loaf apricot butter
              Potato bread | loaf butter red potato`,
          },
          {
            brands: 'Canyon Bakehouse, Schär, Udi’s',
            items: `Gluten-free bread | loaf butter teal rice`,
          },
          {
            brands: 'La Brea Bakery, Pepperidge Farm',
            items: `Baguette | baguette sand cream
              Ciabatta | hotdogbun cream sand
              Focaccia | flatbread butter green
              Raisin bread | slice brown sand grape
              Garlic bread | slice brown butter garlic
              Texas toast | slice sand butter`,
          },
        ],
      },
      {
        name: 'Buns and rolls',
        ...bakery,
        picture: 'Burger buns',
        sets: [
          {
            brands: 'Martin’s, Sara Lee, Pepperidge Farm, Ball Park, King’s Hawaiian',
            items: `Burger buns | bun apricot cream
              Brioche buns | bun brown butter
              Sesame buns | bun apricot green seeds
              Hot dog buns | hotdogbun sand cream
              Dinner rolls | rolls apricot cream
              Hawaiian rolls | rolls brown butter
              Slider buns | rolls sand white
              Hoagie rolls | hotdogbun apricot butter`,
          },
        ],
      },
      {
        name: 'Tortillas and wraps',
        ...bakery,
        picture: 'Flour tortillas',
        sets: [
          {
            brands: 'Mission, Guerrero, La Banderita, Siete, Old El Paso',
            items: `Flour tortillas | stack cream sand
              Corn tortillas | stack yellow apricot
              Whole wheat tortillas | stack sand brown
              Spinach wraps | stack mint green
              Taco shells | triangles yellow apricot
              Tostadas | roundcrackers yellow apricot`,
          },
          { brands: 'Mission, Ortega', items: `Low-carb tortillas | stack butter brown` },
        ],
      },
      {
        name: 'Flatbreads',
        ...bakery,
        picture: 'Naan',
        sets: [
          {
            brands: 'Stonefire, Toufayan, Joseph’s, Papa Pita',
            items: `Naan | flatbread cream brown
              Garlic naan | flatbread cream green
              Pita | flatbread sand butter
              Whole wheat pita | flatbread brown sand
              Lavash | stack sand cream`,
          },
          {
            brands: 'Boboli',
            items: `Pizza crust | flatbread apricot red\nPizza dough | boule cream white`,
          },
        ],
      },
      {
        name: 'Bagels',
        ...bakery,
        sets: [
          {
            same: true,
            brands: 'Thomas’, Dave’s Killer Bread, Einstein Bros., Sara Lee',
            items: `Plain bagels | bagel sand sand
              Everything bagels | bagel apricot black
              Sesame bagels | bagel sand cream
              Cinnamon raisin bagels | bagel brown cocoa
              Blueberry bagels | bagel sand navy`,
          },
        ],
      },
      {
        name: 'Breakfast bakery',
        ...bakery,
        picture: 'Croissants',
        sets: [
          {
            brands: 'Thomas’, Entenmann’s, Little Debbie, Hostess',
            items: `Croissants | croissant apricot butter
              Chocolate croissants | croissant brown cocoa
              English muffins | sandwich sand cream
              Blueberry muffins | muffin sand navy blueberry
              Chocolate chip muffins | muffin sand cocoa
              Banana nut muffins | muffin brown yellow nut
              Bran muffins | muffin brown green
              Cinnamon rolls | nests sand brown
              Glazed donuts | ring sand cream
              Chocolate donuts | ring brown cocoa
              Strawberry donuts | ring sand pink
              Danish pastries | flatbread apricot pink
              Scones | triangles sand cream`,
          },
        ],
      },
      {
        name: 'Cakes and pies',
        ...bakery,
        picture: 'Birthday cake',
        sets: [
          {
            brands: 'Entenmann’s, Sara Lee, Marie Callender’s, Pillsbury',
            items: `Birthday cake | cake butter pink cherry
              Chocolate cake | cake cocoa brown
              Carrot cake | cake apricot white carrot
              Cheesecake | cake cream red strawberry
              Pound cake | loaf butter butter
              Brownies | cubes cocoa brown
              Cupcakes | muffin pink sky
              Apple pie | pie sand brown
              Pumpkin pie | pie sand orange
              Cherry pie | pie sand red
              Pie crust | pie sand cream`,
          },
        ],
      },
    ],
  },
  {
    id: 'breakfast',
    label: 'Breakfast',
    foods: [
      {
        name: 'Cereal',
        ...grain,
        picture: 'Honey oat cereal',
        sets: [
          {
            brands: 'General Mills, Kellogg’s, Post, Quaker, Kashi, Cascadian Farm, Magic Spoon',
            items: `Corn flakes | box white green corn
              Oat rings | box yellow orange oat
              Honey oat cereal | box yellow brown honey
              Rice cereal | box sky navy rice
              Bran flakes | box lilac plum wheat
              Raisin bran | box plum yellow grape
              Shredded wheat | box red brown wheat
              Cinnamon cereal | box sand red
              Chocolate cereal | box brown cocoa chocolate
              Fruity cereal | box red blue star
              Marshmallow cereal | box pink plum star
              Strawberry cereal | box blush red strawberry`,
          },
        ],
      },
      {
        name: 'Granola',
        ...grain,
        sets: [
          {
            same: true,
            brands: 'Bear Naked, Nature Valley, Purely Elizabeth, KIND, Cascadian Farm',
            items: `Honey almond granola | pouch yellow brown almond
              Maple granola | pouch apricot red maple
              Chocolate granola | pouch brown cocoa chocolate
              Berry granola | pouch lilac navy blueberry
              Coconut granola | pouch sky cocoa coconut`,
          },
          { brands: 'Bob’s Red Mill, Alpen', items: `Muesli | pouch mint green oat` },
        ],
      },
      {
        name: 'Oats',
        ...grain,
        sets: [
          {
            same: true,
            brands: 'Quaker, Bob’s Red Mill, McCann’s, One Degree',
            items: `Rolled oats | can blue red oat
              Quick oats | can butter blue oat
              Steel-cut oats | can green cream oat
              Gluten-free oats | pouch cream teal oat`,
          },
          {
            brands: 'Quaker, Nature’s Path, Kodiak',
            items: `Instant oatmeal | box cream blue oat
              Maple oatmeal | box apricot red maple
              Apple cinnamon oatmeal | box mint red apple
              Overnight oats | jar cream teal oat`,
          },
          {
            brands: 'Cream of Wheat, Quaker',
            items: `Hot wheat cereal | box red black wheat\nGrits | pouch white red corn`,
          },
        ],
      },
      {
        name: 'Pancakes and waffles',
        ...grain,
        picture: 'Pancake mix',
        sets: [
          {
            brands: 'Krusteaz, Kodiak, Bisquick, Pearl Milling Company, Birch Benders',
            items: `Pancake mix | box yellow blue butter
              Buttermilk pancake mix | box sky blue drop
              Protein pancake mix | box brown black bolt
              Waffle mix | pouch yellow red honey`,
          },
        ],
      },
      {
        name: 'Syrup',
        ...sauce,
        sets: [
          {
            brands: 'Butternut Mountain Farm, Crown Maple, Mrs. Butterworth’s, Log Cabin',
            items: `Maple syrup
              Pancake syrup | bottle brown red butter
              Sugar-free syrup | bottle brown sky drop`,
          },
          {
            brands: 'Hershey’s, Ghirardelli, Torani, Smucker’s',
            items: `Chocolate syrup | squeeze cocoa brown chocolate
              Caramel sauce | squeeze brown butter caramel
              Strawberry syrup | squeeze pink red strawberry
              Vanilla syrup | bottle butter cream vanilla
              Agave`,
          },
        ],
      },
      {
        name: 'Jam and spreads',
        ...sauce,
        picture: 'Strawberry jam',
        sets: [
          {
            brands: 'Smucker’s, Bonne Maman, Welch’s, Polaner, Crofter’s',
            items: `Strawberry jam | jar red pink strawberry
              Raspberry jam | jar rose plum raspberry
              Grape jelly | jar plum lilac grape
              Blueberry jam | jar navy blue blueberry
              Apricot jam | jar apricot orange peach
              Orange marmalade | jar orange green orange
              Fig jam | jar plum brown
              Apple butter | jar brown red apple`,
          },
          { brands: 'Nutella, Nocciolata', items: `Hazelnut spread | jar cocoa white nut` },
          { brands: 'Lotus Biscoff', items: `Cookie butter | jar sand red cookie` },
          { brands: 'Fluff, Jet-Puffed', items: `Marshmallow spread | jar white blue star` },
        ],
      },
      {
        name: 'Nut butter',
        ...sauce,
        picture: 'Peanut butter',
        sets: [
          {
            same: 'peanut butter',
            brands: 'Jif, Skippy, Justin’s, Smucker’s, Peter Pan, Teddie, Crazy Richard’s',
            items: `Creamy peanut butter | jar sand red peanut
              Crunchy peanut butter | jar brown blue peanut
              Natural peanut butter | jar sand green peanut
              Honey peanut butter | jar apricot yellow honey`,
          },
          {
            brands: 'Justin’s, Barney Butter, MaraNatha, Once Again',
            items: `Almond butter | jar brown sand almond
              Cashew butter | jar cream orange cashew
              Sunflower seed butter | jar brown yellow seeds`,
          },
        ],
      },
      {
        name: 'Honey',
        ...sauce,
        sets: [
          {
            same: true,
            brands: 'Nature Nate’s, Local Hive, Sue Bee, Burleson’s',
            items: `Clover honey | squeeze yellow orange honey
              Raw honey | jar yellow sand honey
              Manuka honey | jar orange black honey
              Honeycomb | cubes yellow butter`,
          },
          { brands: 'Mike’s Hot Honey', items: `Hot honey | squeeze orange red chili` },
        ],
      },
    ],
  },
  {
    id: 'grains',
    label: 'Pasta, rice and grains',
    foods: [
      {
        name: 'Pasta',
        ...pasta,
        sets: [
          {
            same: true,
            brands: 'Barilla, De Cecco, Rummo, Ronzoni, Garofalo, Rao’s, La Molisana',
            items: `Spaghetti | strands butter red
              Angel hair | strands cream sky
              Linguine | strands yellow green
              Fettuccine | nests butter yellow
              Penne | tubes butter yellow
              Rigatoni | ridged butter yellow
              Ziti | tubes cream sand
              Macaroni | elbows yellow butter
              Fusilli | spirals butter yellow
              Rotini | spirals apricot butter
              Farfalle | bows butter yellow
              Shells | shells butter yellow
              Orecchiette | knots cream butter
              Orzo | grains cream navy
              Bucatini | strands sand navy
              Pappardelle | nests yellow apricot
              Ditalini | ridged cream sand
              Whole wheat pasta | strands brown green`,
          },
          { brands: 'Barilla, De Cecco', items: 'Lasagna sheets' },
          {
            brands: 'Banza, Barilla, Jovial, Tolerant',
            items: `Gluten-free pasta | tubes white teal
              Chickpea pasta | spirals orange sand
              Lentil pasta | spirals rose orange`,
          },
          {
            brands: 'Giovanni Rana, Buitoni, Rummo',
            place: 'refrigerator',
            items: `Ravioli | pillows butter white
              Spinach ravioli | pillows butter green
              Tortellini | knots yellow sand
              Gnocchi | nuggets cream sand`,
          },
        ],
      },
      {
        name: 'Boxed pasta',
        ...pasta,
        picture: 'Mac and cheese',
        sets: [
          {
            brands: 'Kraft, Annie’s, Velveeta, Goodles, Banza',
            items: `Mac and cheese | box blue yellow cheese
              White cheddar mac | box lilac white cheese
              Shells and cheese | box yellow red cheese
              Pasta salad mix | box green red olive`,
          },
        ],
      },
      {
        name: 'Noodles',
        ...pasta,
        sets: [
          {
            brands: 'Maruchan, Nissin, Nongshim, Sapporo Ichiban, Indomie, Samyang',
            items: `Chicken ramen | bag yellow orange noodle
              Beef ramen | bag red black noodle
              Spicy ramen | bag black red chili
              Cup noodles | tub white red noodle`,
          },
          {
            brands: 'Ka-Me, Annie Chun’s, A Taste of Thai, Hakubaku',
            items: `Ramen noodles
              Udon
              Soba
              Rice noodles
              Egg noodles | nests yellow butter
              Lo mein noodles | nests sand butter
              Glass noodles | strands white teal
              Rice paper | stack white sky`,
          },
        ],
      },
      {
        name: 'Rice',
        ...grain,
        sets: [
          {
            same: true,
            brands: 'Mahatma, Royal, Ben’s Original, Lundberg, Riceland, Goya',
            items: `White rice | sack white red rice
              Long-grain rice | sack white orange rice
              Jasmine rice | sack white green rice
              Basmati rice | sack butter plum rice`,
          },
          {
            brands: 'Lundberg, Botan, Kokuho Rose, Nishiki, RiceSelect',
            items: `Brown rice | sack sand brown rice
              Sushi rice | sack white black rice
              Arborio rice | sack cream navy rice
              Wild rice | sack cocoa brown rice
              Black rice | sack black plum rice`,
          },
          {
            brands: 'Ben’s Original, Seeds of Change, Minute, Rice-A-Roni, Near East',
            items: `Microwave rice | pouch orange red rice
              Spanish rice mix | box orange red rice
              Rice pilaf mix | box butter green rice
              Cauliflower rice | frost white green rice`,
          },
        ],
      },
      {
        name: 'Grains',
        ...grain,
        picture: 'Quinoa',
        sets: [
          {
            brands: 'Bob’s Red Mill, Ancient Harvest, Near East, RiceSelect',
            items: `Quinoa
              Red quinoa
              Couscous
              Pearl couscous | grains white navy
              Bulgur
              Farro
              Barley
              Millet
              Buckwheat
              Polenta
              Freekeh | grains lime brown`,
          },
        ],
      },
      {
        name: 'Flour',
        ...grain,
        sets: [
          {
            same: true,
            brands: 'King Arthur, Gold Medal, Pillsbury, Bob’s Red Mill',
            items: `All-purpose flour | sack white blue wheat`,
          },
          {
            brands: 'King Arthur, Gold Medal, Bob’s Red Mill, Swans Down',
            items: `Bread flour | sack cream orange wheat
              Whole wheat flour | sack sand green wheat
              Cake flour | box pink red
              Self-rising flour | sack white yellow wheat
              Gluten-free flour | pouch white teal rice
              Almond flour | pouch cream brown almond
              Coconut flour | pouch white cocoa coconut
              Oat flour | pouch cream blue oat
              Rice flour | pouch white navy rice
              Cornmeal
              Masa harina | sack yellow green corn
              Semolina | sack yellow brown wheat`,
          },
        ],
      },
      {
        name: 'Breadcrumbs',
        ...grain,
        sets: [
          {
            same: true,
            brands: 'Progresso, 4C, Kikkoman, Ian’s',
            items: `Plain breadcrumbs | can sand blue wheat
              Italian breadcrumbs | can sand green leaf
              Panko | box white red wheat`,
          },
          {
            brands: 'Stove Top, Pepperidge Farm, Fresh Gourmet',
            items: `Stuffing mix | box red yellow leaf\nCroutons | cubes sand cream`,
          },
        ],
      },
    ],
  },
  {
    id: 'cans',
    label: 'Cans, soups and beans',
    foods: [
      {
        name: 'Canned tomatoes',
        ...shelf,
        category: 'vegetables',
        sets: [
          {
            same: true,
            brands: 'Muir Glen, Hunt’s, Cento, Bianco DiNapoli, San Marzano, Red Gold, Contadina',
            items: `Diced tomatoes | can red green tomato
              Crushed tomatoes | can red yellow tomato
              Whole peeled tomatoes | can white red tomato
              Fire-roasted tomatoes | can black red flame
              Tomatoes with chilies | can red green chili`,
          },
        ],
      },
      {
        name: 'Beans',
        ...shelf,
        picture: 'Black beans',
        sets: [
          {
            brands: 'Goya, Bush’s, S&W, Eden Foods, Westbrae Natural, La Preferida',
            items: `Black beans | can black white bean
              Kidney beans | can rose white bean
              Pinto beans | can sand red bean
              Cannellini beans | can cream navy bean
              Great Northern beans | can white blue bean
              Navy beans | can white navy bean
              Chickpeas | can butter blue bean
              Lima beans | can mint green bean
              Black-eyed peas | can cream black bean
              Baked beans | can brown yellow bean
              Refried beans | can brown red bean
              Chili beans | can red black chili`,
          },
          {
            brands: 'Goya, Rancho Gordo, Bob’s Red Mill, Camellia',
            items: `Dried black beans | bag black white bean
              Dried pinto beans | bag sand red bean
              Dried chickpeas | bag butter blue bean
              Split peas | bag lime green pea`,
          },
        ],
      },
      {
        name: 'Lentils',
        ...shelf,
        sets: [
          {
            same: true,
            brands: 'Bob’s Red Mill, Goya, Palouse Brand, Tasty Bite',
            items: `Brown lentils | bag brown sand bean
              Green lentils
              Red lentils
              Black lentils`,
          },
        ],
      },
      {
        name: 'Canned vegetables',
        ...shelf,
        category: 'vegetables',
        picture: 'Canned corn',
        sets: [
          {
            brands: 'Del Monte, Green Giant, Libby’s, Roland, Mezzetta, Reese',
            items: `Canned corn | can yellow green corn
              Creamed corn | can cream yellow corn
              Canned green beans | can green yellow pea
              Canned peas | can lime green pea
              Canned carrots | can orange green carrot
              Canned beets | can plum white
              Canned pumpkin | can orange black pumpkin
              Canned mushrooms | can cream brown mushroom
              Artichoke hearts | jar lime green leaf
              Roasted red peppers | jar red black flame
              Sun-dried tomatoes | jar rose yellow tomato
              Hearts of palm
              Water chestnuts
              Bamboo shoots`,
          },
        ],
      },
      {
        name: 'Canned fruit',
        ...shelf,
        category: 'fruits',
        picture: 'Canned peaches',
        sets: [
          {
            brands: 'Del Monte, Dole, Libby’s, Mott’s, GoGo squeeZ, Musselman’s',
            items: `Canned peaches | can apricot green peach
              Canned pineapple | can yellow green pineapple
              Canned pears | can lime white
              Mandarin orange cups | tub apricot green orange
              Fruit cocktail | can pink green cherry
              Fruit cups | tub sky green peach
              Applesauce | jar butter red apple
              Applesauce pouches | pouch lime red apple
              Cranberry sauce | can red white cranberry`,
          },
        ],
      },
      {
        name: 'Canned fish',
        ...shelf,
        category: 'seafood',
        picture: 'Canned tuna',
        sets: [
          {
            same: true,
            brands: 'StarKist, Bumble Bee, Wild Planet, Chicken of the Sea, Safe Catch',
            items: `Canned tuna | flat sky navy fish
              Albacore tuna | flat white navy fish
              Tuna in olive oil | flat butter green oil
              Tuna pouches | pouch sky navy fish`,
          },
          {
            brands: 'Wild Planet, King Oscar, Season, Fishwife, Cento',
            items: `Canned salmon | flat blush red fish
              Sardines | flat gray red fish
              Anchovies | flat yellow red fish
              Canned clams | flat sky gray
              Canned crab | flat white red shrimp`,
          },
        ],
      },
      {
        name: 'Canned meat',
        ...shelf,
        category: 'meat',
        picture: 'Luncheon meat',
        sets: [
          {
            brands: 'Spam, Hormel, Swanson, Libby’s',
            items: `Luncheon meat | can navy yellow pig
              Canned chicken | flat cream yellow chicken
              Canned chili | can red white meat
              Corned beef hash | can green red meat`,
          },
        ],
      },
      {
        name: 'Soup',
        ...shelf,
        sets: [
          {
            brands: 'Campbell’s, Progresso, Amy’s, Pacific Foods, Rao’s, Wolfgang Puck',
            items: `Chicken noodle soup | can red white noodle
              Tomato soup | can red cream tomato
              Cream of mushroom soup | can cream red mushroom
              Cream of chicken soup | can cream orange chicken
              Vegetable soup | can green red carrot
              Minestrone
              Clam chowder | can white blue fish
              Lentil soup | can sand green bean
              Butternut squash soup | carton apricot orange pumpkin
              Split pea soup | can lime black pea
              Miso soup | bowl sand red`,
          },
        ],
      },
      {
        name: 'Broth',
        ...shelf,
        sets: [
          {
            brands:
              'Swanson, Pacific Foods, Kettle & Fire, Better Than Bouillon, Knorr, College Inn',
            items: `Chicken broth | carton yellow red chicken
              Low-sodium chicken broth | carton yellow sky chicken
              Beef broth | carton rose black meat
              Vegetable broth | carton lime green carrot
              Bone broth | carton apricot cocoa meat
              Mushroom broth | carton sand black mushroom
              Bouillon cubes | cubes yellow brown
              Bouillon paste | jar brown black chicken`,
          },
        ],
      },
      {
        name: 'Coconut milk',
        ...shelf,
        sets: [
          {
            same: true,
            brands: 'Thai Kitchen, Goya, Chaokoh, Native Forest, Aroy-D',
            items: `Full-fat coconut milk | can white brown coconut
              Light coconut milk | can white teal coconut`,
          },
          { items: 'Coconut cream' },
        ],
      },
    ],
  },
  {
    id: 'sauces',
    label: 'Sauces and oils',
    foods: [
      {
        name: 'Pasta sauce',
        ...sauce,
        sets: [
          {
            brands: 'Rao’s, Prego, Classico, Bertolli, Newman’s Own, Barilla, Victoria',
            items: `Marinara | jar red green tomato
              Tomato basil sauce | jar red lime leaf
              Roasted garlic sauce | jar red white garlic
              Arrabbiata | jar red black chili
              Meat sauce | jar rose brown meat
              Vodka sauce | jar apricot red tomato
              Alfredo sauce | jar cream blue cheese
              Pesto | jar green yellow leaf
              Red pesto | jar orange green tomato
              Pizza sauce | jar red orange pizza`,
          },
          {
            brands: 'Hunt’s, Cento, Mutti, Contadina, Muir Glen',
            items: `Tomato sauce | can red black tomato
              Tomato paste | tube red white tomato
              Tomato purée | bottle red green tomato`,
          },
        ],
      },
      {
        name: 'Ketchup',
        ...sauce,
        sets: [
          {
            same: true,
            brands: 'Heinz, Hunt’s, Primal Kitchen, Sir Kensington’s, Annie’s',
            items: `Classic ketchup | squeeze red white tomato
              No-sugar ketchup | squeeze red green tomato`,
          },
          { items: `Curry ketchup | squeeze orange yellow tomato` },
        ],
      },
      {
        name: 'Mustard',
        ...sauce,
        sets: [
          {
            brands: 'French’s, Grey Poupon, Gulden’s, Maille, Inglehoffer',
            items: `Yellow mustard | squeeze yellow red
              Dijon mustard | jar butter black
              Whole grain mustard | jar sand yellow seeds
              Honey mustard | squeeze yellow brown honey
              Spicy brown mustard | squeeze brown yellow chili`,
          },
        ],
      },
      {
        name: 'Mayonnaise',
        ...sauce,
        sets: [
          {
            same: true,
            brands: 'Hellmann’s, Best Foods, Duke’s, Kewpie, Kraft, Sir Kensington’s, Chosen Foods',
            items: `Classic mayonnaise | jar white navy egg
              Light mayonnaise | jar white sky egg
              Japanese mayonnaise | squeeze cream red egg
              Avocado oil mayonnaise | jar mint green avocado`,
          },
          {
            brands: 'Follow Your Heart, Hellmann’s, Sir Kensington’s',
            items: `Vegan mayo | jar white green leaf
              Garlic aioli | jar cream yellow garlic
              Spicy mayo | squeeze apricot red chili
              Tartar sauce | squeeze white green fish`,
          },
        ],
      },
      {
        name: 'Salad dressing',
        ...sauce,
        picture: 'Ranch dressing',
        sets: [
          {
            brands:
              'Hidden Valley, Ken’s, Newman’s Own, Wish-Bone, Kraft, Primal Kitchen, Marzetti',
            items: `Ranch dressing | bottle white green leaf
              Caesar dressing | bottle cream black cheese
              Italian dressing | bottle butter red leaf
              Balsamic vinaigrette | bottle cocoa butter grape
              Blue cheese dressing | bottle white blue cheese
              Honey mustard dressing | bottle yellow brown honey
              Thousand Island dressing | bottle apricot red tomato
              Greek dressing | bottle butter navy olive
              Sesame ginger dressing | bottle sand orange ginger`,
          },
        ],
      },
      {
        name: 'Hot sauce',
        ...sauce,
        sets: [
          {
            brands: 'Tabasco, Cholula, Frank’s RedHot, Tapatío, Crystal, Valentina, Huy Fong',
            items: `Cayenne hot sauce | bottle orange red chili
              Mexican hot sauce | bottle red brown chili
              Louisiana hot sauce | bottle red blue chili
              Green hot sauce | bottle lime green chili
              Habanero hot sauce | bottle yellow orange flame
              Chipotle hot sauce | bottle brown black flame
              Buffalo sauce | squeeze orange red flame
              Sriracha
              Sambal oelek`,
          },
          { brands: 'Fly By Jing, Lao Gan Ma, Momofuku', items: `Chili crisp | jar red red chili` },
        ],
      },
      {
        name: 'Salsa',
        ...sauce,
        sets: [
          {
            same: true,
            brands: 'Pace, Tostitos, Herdez, Newman’s Own, Mateo’s, Frontera',
            items: `Mild salsa | jar red green chili
              Medium salsa | jar red yellow chili
              Hot salsa | jar red brown flame
              Salsa verde | jar lime green chili
              Mango salsa | jar orange green mango
              Corn salsa | jar yellow green corn
              Pico de gallo | dish red green tomato`,
          },
          {
            brands: 'Tostitos, Fritos, Ro-Tel',
            items: `Queso dip | jar yellow orange cheese
              Enchilada sauce | can red orange chili
              Taco sauce | bottle orange green tomato`,
          },
        ],
      },
      {
        name: 'Dips',
        ...deli,
        picture: 'Hummus',
        sets: [
          {
            brands: 'Sabra, Cedar’s, Ithaca, Hope, Boar’s Head',
            items: `Hummus
              Garlic hummus | dish sand red garlic
              Red pepper hummus | dish apricot red chili
              Tzatziki | dish white teal
              Baba ganoush | dish sand plum
              Spinach dip | dish cream green leaf
              French onion dip | dish cream brown onion
              Buffalo chicken dip | dish apricot orange chicken`,
          },
        ],
      },
      {
        name: 'Barbecue and steak sauce',
        ...sauce,
        picture: 'Barbecue sauce',
        sets: [
          {
            brands: 'Sweet Baby Ray’s, Stubb’s, Kraft, KC Masterpiece, Bull’s-Eye',
            items: `Barbecue sauce | bottle cocoa red flame
              Honey barbecue sauce | bottle brown yellow honey
              Hickory barbecue sauce | bottle cocoa black flame
              Carolina barbecue sauce | bottle yellow black flame`,
          },
          {
            brands: 'A.1., Lea & Perrins, Heinz',
            items: `Steak sauce | bottle cocoa white meat
              Worcestershire sauce | bottle cocoa orange
              Gravy | jar brown yellow meat
              Horseradish sauce`,
          },
        ],
      },
      {
        name: 'Asian sauces',
        ...sauce,
        picture: 'Soy sauce',
        sets: [
          {
            brands: 'Kikkoman, San-J, Lee Kum Kee, Pearl River Bridge, Bragg',
            items: `Soy sauce
              Low-sodium soy sauce | bottle cocoa green soy
              Tamari
              Coconut aminos | bottle brown white coconut
              Teriyaki
              Hoisin
              Oyster sauce
              Fish sauce
              Ponzu | bottle cocoa lime lemon
              Sweet chili sauce
              Stir-fry sauce | bottle brown green ginger
              Peanut sauce | bottle sand red peanut`,
          },
          {
            brands: 'Mae Ploy, Thai Kitchen, Maya Kaimal, Patak’s, Mother-in-Law’s',
            items: `Gochujang
              Miso
              Red curry paste | tub red black chili
              Green curry paste | tub green black chili
              Yellow curry paste | tub yellow black chili
              Tikka masala sauce | jar orange red flame
              Butter chicken sauce | jar apricot yellow chicken
              Mirin
              Wasabi`,
          },
        ],
      },
      {
        name: 'Olive oil',
        ...sauce,
        sets: [
          {
            same: true,
            brands: 'California Olive Ranch, Bertolli, Colavita, Filippo Berio, Graza, Pompeian',
            items: `Extra virgin olive oil | bottle green black olive
              Light olive oil | bottle lime cream olive`,
          },
        ],
      },
      {
        name: 'Cooking oil',
        ...sauce,
        picture: 'Vegetable oil',
        sets: [
          {
            brands: 'Crisco, Wesson, Mazola, Chosen Foods, Nutiva, Spectrum',
            items: `Vegetable oil | juice yellow green oil
              Canola oil | juice yellow yellow oil
              Corn oil | juice yellow red corn
              Avocado oil | bottle lime green avocado
              Coconut oil | jar white green coconut
              Sunflower oil
              Peanut oil | juice butter brown peanut
              Grapeseed oil
              Sesame oil | bottle brown yellow seeds
              Truffle oil
              Shortening | can blue white`,
          },
          { brands: 'Pam, Crisco', items: `Cooking spray | spice yellow red oil` },
        ],
      },
      {
        name: 'Vinegar',
        ...sauce,
        sets: [
          {
            brands: 'Heinz, Bragg, Pompeian, Marukan, Colavita',
            items: `White vinegar | juice sky red drop
              Apple cider vinegar | bottle orange yellow apple
              Balsamic vinegar | bottle cocoa plum grape
              Balsamic glaze | squeeze cocoa plum grape
              Red wine vinegar | bottle rose plum grape
              White wine vinegar | bottle cream lime grape
              Rice vinegar | bottle cream orange rice
              Malt vinegar | bottle brown red wheat`,
          },
        ],
      },
      {
        name: 'Pickles and olives',
        ...sauce,
        picture: 'Dill pickles',
        sets: [
          {
            brands: 'Vlasic, Mt. Olive, Claussen, Grillo’s, Bubbies',
            items: `Dill pickles | jar lime green
              Bread and butter pickles | jar lime yellow
              Pickle relish | squeeze green yellow
              Pickled jalapeños | jar lime red chili
              Pepperoncini | jar yellow green chili
              Sauerkraut
              Kimchi`,
          },
          {
            brands: 'Lindsay, Mezzetta, Pearls, DeLallo',
            items: `Green olives | jar lime red olive
              Kalamata olives | jar plum green olive
              Black olives | can black red olive
              Capers | jar green white seeds`,
          },
        ],
      },
    ],
  },
  {
    id: 'baking',
    label: 'Spices and baking',
    foods: [
      {
        name: 'Salt and pepper',
        ...spice,
        picture: 'Sea salt',
        sets: [
          {
            brands: 'Morton, Diamond Crystal, Maldon, McCormick, Celtic Sea Salt',
            items: `Table salt | can navy white salt
              Sea salt | grinder white blue salt
              Kosher salt | box white red salt
              Pink salt | grinder pink black salt
              Black pepper | spice black red pepper
              Peppercorns | grinder black gray pepper
              White pepper | spice cream gray pepper
              Garlic salt | spice white green garlic`,
          },
        ],
      },
      {
        name: 'Spices',
        ...spice,
        picture: 'Paprika',
        sets: [
          {
            brands:
              'McCormick, Simply Organic, Badia, Morton & Bassett, Spice Islands, Frontier Co-op',
            items: `Cinnamon | spice brown red
              Cumin | spice sand green seeds
              Paprika | spice red black pepper
              Smoked paprika | spice red brown flame
              Chili powder | spice rose red chili
              Cayenne | spice red orange chili
              Red pepper flakes | spice orange red flame
              Garlic powder | spice butter green garlic
              Onion powder | spice cream plum onion
              Turmeric | spice yellow orange
              Ginger powder | spice sand yellow ginger
              Curry powder | spice yellow green leaf
              Garam masala | spice brown yellow seeds
              Nutmeg | spice brown green nut
              Cloves | spice cocoa red
              Allspice | spice cocoa yellow
              Cardamom | spice mint green seeds
              Coriander | spice sand lime seeds
              Saffron
              Star anise
              Vanilla beans`,
          },
        ],
      },
      {
        name: 'Dried herbs',
        ...spice,
        picture: 'Dried oregano',
        sets: [
          {
            brands: 'McCormick, Simply Organic, Badia, Spice Islands',
            items: `Dried oregano | spice green red leaf
              Dried basil | spice green white leaf
              Dried thyme | spice mint red leaf
              Dried rosemary | spice forest white leaf
              Dried parsley | spice lime green leaf
              Dried dill | spice lime yellow leaf
              Bay leaves
              Italian seasoning | spice green orange tomato`,
          },
        ],
      },
      {
        name: 'Seasoning mixes',
        ...spice,
        picture: 'Taco seasoning',
        sets: [
          {
            brands: 'McCormick, Old El Paso, Old Bay, Lawry’s, Tajín, Goya, Siete, Hidden Valley',
            items: `Taco seasoning | pouch yellow red chili
              Fajita seasoning | pouch orange green chili
              Ranch seasoning | pouch white green leaf
              Seafood seasoning | spice yellow navy shrimp
              Everything bagel seasoning | spice cream black seeds
              Cajun seasoning | spice orange green chili
              Steak seasoning | spice black yellow meat
              Lemon pepper | spice yellow black lemon
              Chili lime seasoning | spice orange lime lime
              Adobo seasoning | spice apricot blue garlic
              Gravy mix | pouch brown yellow meat
              Onion soup mix | box cream red onion`,
          },
        ],
      },
      {
        name: 'Sugar',
        ...shelf,
        sets: [
          {
            same: true,
            brands: 'Domino, C&H, Imperial, Florida Crystals',
            items: `White sugar | sack white pink salt
              Cane sugar | sack cream green salt`,
          },
          {
            brands: 'Domino, C&H, Wholesome, Sugar In The Raw',
            items: `Light brown sugar | pouch sand yellow salt
              Dark brown sugar | pouch brown yellow salt
              Powdered sugar | box white pink salt
              Raw sugar | box brown green salt
              Coconut sugar | pouch sand cocoa coconut`,
          },
          {
            brands: 'Splenda, Truvia, Stevia In The Raw, Swerve, Lakanto',
            items: `Stevia
              Monk fruit sweetener | pouch mint orange leaf
              Sucralose | box yellow blue star
              Corn syrup
              Molasses`,
          },
        ],
      },
      {
        name: 'Baking basics',
        ...shelf,
        picture: 'Baking powder',
        sets: [
          {
            brands: 'Clabber Girl, Rumford, Arm & Hammer, Fleischmann’s, Red Star, Argo, Knox',
            items: `Baking powder | can red white
              Baking soda | box orange yellow
              Active dry yeast | jar cream orange wheat
              Instant yeast | pouch red yellow wheat
              Cornstarch | box yellow navy corn
              Gelatin
              Cream of tartar | spice white plum`,
          },
          {
            brands: 'Nielsen-Massey, McCormick, Simply Organic, Rodelle',
            items: `Vanilla extract
              Almond extract | bottle cream brown almond
              Peppermint extract | bottle mint red mint
              Food coloring | tubes red blue
              Sprinkles | spice pink sky star`,
          },
        ],
      },
      {
        name: 'Baking chocolate',
        ...shelf,
        picture: 'Chocolate chips',
        sets: [
          {
            brands: 'Nestlé Toll House, Ghirardelli, Guittard, Hershey’s, Enjoy Life, Baker’s',
            items: `Semi-sweet chocolate chips | bag yellow brown chocolate
              Dark chocolate chips | bag cocoa black chocolate
              Milk chocolate chips | bag brown sand chocolate
              White chocolate chips | bag cream yellow chocolate
              Butterscotch chips | bag apricot brown caramel
              Peanut butter chips | bag apricot orange peanut
              Baking chocolate bar | bar cocoa white
              Cocoa powder | can cocoa brown chocolate`,
          },
        ],
      },
      {
        name: 'Baking mixes',
        ...shelf,
        picture: 'Yellow cake mix',
        sets: [
          {
            brands: 'Betty Crocker, Duncan Hines, Pillsbury, Ghirardelli, King Arthur, Jiffy',
            items: `Yellow cake mix | box yellow red egg
              Chocolate cake mix | box cocoa red chocolate
              White cake mix | box white blue vanilla
              Brownie mix | box brown red chocolate
              Cookie mix | pouch red blue cookie
              Cornbread mix | box blue white corn
              Muffin mix | box sky red blueberry
              Pudding mix | box butter red vanilla
              Gelatin dessert | box red white cherry`,
          },
          {
            brands: 'Betty Crocker, Duncan Hines, Pillsbury',
            items: `Vanilla frosting | tub cream blue vanilla
              Chocolate frosting | tub cocoa blue chocolate
              Pie filling | can red pink cherry`,
          },
        ],
      },
      {
        name: 'Canned milk',
        ...shelf,
        category: 'dairy',
        picture: 'Condensed milk',
        sets: [
          {
            brands: 'Eagle Brand, Carnation, Nestlé La Lechera, PET',
            items: `Condensed milk | can sky red drop
              Evaporated milk | can white red drop
              Powdered milk | pouch white blue drop
              Dulce de leche | can brown sky caramel`,
          },
        ],
      },
      {
        name: 'Refrigerated dough',
        ...shelf,
        aisle: 'dairy',
        category: 'bread',
        place: 'refrigerator',
        picture: 'Biscuit dough',
        sets: [
          {
            brands: 'Pillsbury, Nestlé Toll House, Immaculate',
            items: `Biscuit dough | can blue yellow butter
              Crescent roll dough | can navy orange wheat
              Cinnamon roll dough | can navy cream
              Cookie dough | dish sand yellow cookie`,
          },
        ],
      },
    ],
  },
  {
    id: 'snacks',
    label: 'Snacks and sweets',
    foods: [
      {
        name: 'Chips',
        ...snack,
        picture: 'Potato chips',
        sets: [
          {
            brands: 'Lay’s, Ruffles, Kettle Brand, Cape Cod, Pringles, Utz, Wise',
            items: `Potato chips | chips yellow butter
              Ridged potato chips | bag blue red waves
              Sour cream and onion chips | bag green yellow onion
              Barbecue chips | bag brown black flame
              Salt and vinegar chips | bag sky white salt
              Cheddar chips | bag apricot yellow cheese
              Jalapeño chips | bag forest black chili
              Kettle chips | bag cream black potato
              Sweet potato chips | chips orange apricot`,
          },
          {
            brands: 'Tostitos, Doritos, Mission, Late July, Siete, Santitas, On The Border',
            items: `Tortilla chips | triangles yellow butter
              Nacho cheese tortilla chips | triangles orange red
              Blue corn tortilla chips | triangles navy blue
              Corn chips | bag yellow red corn`,
          },
          {
            brands: 'Cheetos, Pirate’s Booty, Smartfood, SunChips, PopCorners, Hippeas, Terra',
            items: `Cheese puffs | puffs orange apricot
              White cheddar puffs | puffs cream butter
              Whole grain chips | bag brown green wheat
              Vegetable chips | chips rose lime
              Pita chips | triangles sand brown
              Plantain chips | bag lime yellow banana
              Seaweed snacks | crackers forest green`,
          },
        ],
      },
      {
        name: 'Popcorn and pretzels',
        ...snack,
        picture: 'Butter popcorn',
        sets: [
          {
            brands: 'Smartfood, SkinnyPop, Orville Redenbacher’s, Pop Secret, Boom Chicka Pop',
            items: `Butter popcorn | popcorn red butter
              White cheddar popcorn | popcorn black cream
              Kettle corn | popcorn blue cream
              Caramel popcorn | popcorn brown apricot
              Popcorn kernels | jar yellow red corn`,
          },
          {
            brands: 'Snyder’s of Hanover, Rold Gold, Utz, Snack Factory',
            items: `Pretzels | pretzel brown white
              Pretzel sticks | sticksnack brown red
              Chocolate pretzels | pretzel cocoa sand
              Peanut butter pretzels | nuggets brown white`,
          },
        ],
      },
      {
        name: 'Crackers',
        ...snack,
        sets: [
          {
            brands:
              'Nabisco, Kellogg’s, Keebler, Mary’s Gone Crackers, Simple Mills, Back to Nature',
            items: `Butter crackers | roundcrackers apricot red
              Saltines | crackers cream white
              Wheat crackers | crackers brown sand
              Cheese crackers | cheeseSquares orange apricot
              Graham crackers | crackers sand brown
              Oyster crackers | balls cream blue
              Rice crackers | roundcrackers white black
              Seed crackers | crackers brown green
              Almond flour crackers | crackers butter apricot
              Water crackers | roundcrackers cream sky
              Rice cakes | sandwich white cream
              Animal crackers | box red yellow paw`,
          },
        ],
      },
      {
        name: 'Cookies',
        ...snack,
        sets: [
          {
            brands:
              'Oreo, Chips Ahoy!, Pepperidge Farm, Tate’s Bake Shop, Newtons, Keebler, Partake',
            items: `Chocolate chip cookies | cookies sand cocoa
              Double chocolate cookies | cookies brown cream
              Chocolate sandwich cookies | sandwich cocoa white
              Vanilla sandwich cookies | sandwich butter cream
              Oatmeal raisin cookies | cookies brown plum
              Peanut butter cookies | cookies apricot brown
              Sugar cookies | cookies cream pink
              Shortbread | fingers butter brown
              Gingersnaps | cookies brown orange
              Fig bars | cubes sand plum
              Vanilla wafers | nuggets butter apricot
              Biscotti | fingers sand cocoa`,
          },
        ],
      },
      {
        name: 'Chocolate',
        ...snack,
        sets: [
          {
            brands: 'Hershey’s, Lindt, Ghirardelli, Cadbury, Dove, Tony’s Chocolonely, Godiva',
            items: `Milk chocolate | bar brown sky
              Dark chocolate | bar cocoa black
              White chocolate | bar cream butter
              Almond chocolate | bar brown yellow almond
              Sea salt chocolate | bar cocoa teal salt
              Mint chocolate | bar cocoa mint mint
              Orange chocolate | bar cocoa orange orange
              Hazelnut chocolate | bar brown green nut`,
          },
          {
            brands: 'Reese’s, M&M’s, Snickers, Kit Kat, Twix, Milky Way, Ferrero Rocher',
            items: `Peanut butter cups | muffin cocoa orange
              Chocolate candies | bag cocoa yellow star
              Caramel bars | snackbar cocoa red caramel
              Wafer bars | snackbar brown red cookie
              Chocolate truffles | balls cocoa yellow`,
          },
        ],
      },
      {
        name: 'Candy',
        ...snack,
        sets: [
          {
            brands:
              'Haribo, Skittles, Starburst, Sour Patch Kids, Jolly Rancher, Twizzlers, Albanese',
            items: `Gummy candy | gummies red yellow
              Sour candy | gummies lime pink
              Fruit chews | candy pink yellow
              Hard candy | candy red white
              Licorice | sticksnack red pink
              Caramels | candy brown butter
              Breath mints | candy white mint
              Marshmallows | marshmallows white cream
              Jelly beans | balls pink sky
              Lollipops | sticks sky pink
              Chewing gum | long mint teal mint`,
          },
        ],
      },
      {
        name: 'Bars',
        ...snack,
        picture: 'Granola bars',
        sets: [
          {
            brands: 'Nature Valley, KIND, Clif Bar, Larabar, RXBAR, Quaker, Quest, Made Good',
            items: `Granola bars | snackbar sand green oat
              Chewy granola bars | snackbar sand yellow chocolate
              Nut bars | snackbar brown black almond
              Protein bars | snackbar cocoa navy bolt
              Fruit and nut bars | snackbar rose plum cherry
              Peanut butter bars | snackbar apricot orange peanut
              Breakfast bars | snackbar sand red strawberry
              Rice crispy treats | snackbar cream blue star
              Fruit leather | strips red plum
              Fruit snacks | pouch pink plum grape`,
          },
        ],
      },
      {
        name: 'Nuts',
        ...snack,
        picture: 'Almonds',
        sets: [
          {
            brands: 'Blue Diamond, Planters, Wonderful, Emerald, Diamond of California, Fisher',
            items: `Almonds
              Smoked almonds | can red black almond
              Cashews
              Peanuts
              Honey roasted peanuts | jar yellow blue peanut
              Pistachios
              Walnuts
              Pecans
              Hazelnuts
              Macadamia
              Brazil nuts
              Pine nuts
              Mixed nuts | can blue yellow nut
              Trail mix | pouch green brown peanut`,
          },
        ],
      },
      {
        name: 'Seeds',
        ...snack,
        picture: 'Pumpkin seeds',
        sets: [
          {
            brands: 'Bob’s Red Mill, Navitas, David, Manitoba Harvest, Spectrum',
            items: `Sunflower seeds | bag yellow black seeds
              Pumpkin seeds
              Chia seeds
              Flax seeds
              Hemp seeds
              Sesame seeds
              Poppy seeds`,
          },
          { brands: 'Soom, Seed + Mill, Joyva', items: 'Tahini' },
        ],
      },
      {
        name: 'Dried fruit',
        ...snack,
        picture: 'Raisins',
        sets: [
          {
            brands: 'Sun-Maid, Ocean Spray, Sunsweet, Mariani, Crispy Green',
            items: `Raisins | box red yellow grape
              Golden raisins | box yellow green grape
              Dried cranberries | pouch red navy cranberry
              Dried apricots | pouch apricot green peach
              Prunes | pouch plum yellow grape
              Dried mango | pouch orange yellow mango
              Dried apples | bag blush green apple
              Banana chips | pouch butter brown banana
              Dried cherries | pouch rose white cherry
              Coconut flakes | bag white brown coconut`,
          },
        ],
      },
      {
        name: 'Jerky',
        ...snack,
        sets: [
          {
            brands: 'Jack Link’s, Chomps, Slim Jim, Epic, Country Archer, Old Trapper',
            items: `Beef jerky | pouch cocoa red meat
              Teriyaki jerky | pouch cocoa orange flame
              Turkey jerky | pouch apricot cocoa meat
              Meat sticks | sticks cocoa red`,
          },
        ],
      },
    ],
  },
  {
    id: 'drinks',
    label: 'Drinks',
    foods: [
      {
        name: 'Coffee',
        ...drink,
        sets: [
          {
            brands:
              'Starbucks, Peet’s, Folgers, Maxwell House, Lavazza, Dunkin’, Illy, Café Bustelo',
            items: `Whole bean coffee | pouch cocoa brown coffee
              Ground coffee | pouch brown red coffee
              Light roast coffee | pouch sand brown coffee
              Dark roast coffee | pouch black red coffee
              Decaf coffee | pouch cocoa green coffee
              Espresso
              Instant coffee | jar brown cocoa coffee
              Coffee pods | tub cocoa white coffee`,
          },
          {
            brands: 'Starbucks, Stōk, La Colombe, Chameleon, Califia Farms',
            place: 'refrigerator',
            items: `Cold brew | bottle cocoa sky coffee
              Iced latte | slim sand brown coffee`,
          },
        ],
      },
      {
        name: 'Tea',
        ...drink,
        sets: [
          {
            brands: 'Lipton, Twinings, Bigelow, Celestial Seasonings, Tazo, Yogi, Harney & Sons',
            items: `Black tea | box red black leaf
              Green tea | box green lime leaf
              Earl Grey | box blue navy lemon
              Chai | box orange brown flame
              Chamomile tea | box butter yellow vanilla
              Peppermint tea | box mint teal mint
              Ginger tea | box yellow orange ginger
              Fruit tea | box pink rose raspberry
              Matcha | can green forest leaf`,
          },
          {
            brands: 'Pure Leaf, AriZona, Snapple, Gold Peak, Honest',
            place: 'refrigerator',
            items: `Iced tea
              Peach iced tea | bottle apricot orange peach
              Lemon iced tea | bottle brown yellow lemon
              Unsweetened iced tea | bottle brown black leaf
              Kombucha`,
          },
        ],
      },
      {
        name: 'Juice',
        ...coldDrink,
        sets: [
          {
            brands: 'Tropicana, Simply, Florida’s Natural, Minute Maid, Uncle Matt’s',
            items: `Orange juice | juice orange green orange
              Orange juice with pulp | carton orange green orange
              Lemonade | juice butter yellow lemon
              Pink lemonade | juice pink yellow lemon
              Grapefruit juice | juice rose orange orange`,
          },
          {
            brands: 'Mott’s, Martinelli’s, Welch’s, Ocean Spray, V8, Naked, Bolthouse Farms, POM',
            items: `Apple juice | juice yellow red apple
              Apple cider | jug brown red apple
              Grape juice | juice plum lilac grape
              Cranberry juice | juice red white cranberry
              Pineapple juice | can yellow blue pineapple
              Tomato juice | juice red black tomato
              Vegetable juice | juice rose green carrot
              Pomegranate juice | juice rose plum cherry
              Mango juice | juice orange yellow mango
              Green smoothie | juice green white apple
              Berry smoothie | juice lilac navy blueberry
              Carrot juice | juice orange white carrot
              Lemon juice | squeeze yellow green lemon
              Lime juice | squeeze lime green lime`,
          },
          {
            brands: 'Capri Sun, Honest Kids, Juicy Juice, Apple & Eve',
            items: `Juice boxes | pouch blue orange cherry`,
          },
        ],
      },
      {
        name: 'Soda',
        ...drink,
        sets: [
          {
            brands:
              'Coca-Cola, Pepsi, Dr Pepper, Sprite, 7UP, Fanta, Sunkist, A&W, Canada Dry, Barq’s',
            items: `Cola | soda red white bubbles
              Diet cola | soda gray red bubbles
              Zero sugar cola | soda black red bubbles
              Lemon-lime soda | soda green yellow lime
              Orange soda | soda orange white orange
              Grape soda | soda plum lilac grape
              Root beer | soda brown sand bubbles
              Ginger ale | soda forest yellow ginger
              Cherry cola | soda red plum cherry
              Cream soda | soda sand white vanilla`,
          },
          { brands: 'Olipop, Poppi', items: `Prebiotic soda | slim pink yellow strawberry` },
        ],
      },
      {
        name: 'Water',
        ...drink,
        sets: [
          {
            brands: 'Dasani, Aquafina, Poland Spring, Fiji, Smartwater, Evian, Essentia',
            items: `Bottled water | bottle sky blue drop
              Gallon water | jug sky blue drop
              Mineral water | bottle mint green bubbles
              Coconut water | carton sky green coconut`,
          },
          {
            brands:
              'LaCroix, Bubly, Spindrift, Topo Chico, Perrier, San Pellegrino, Waterloo, Polar',
            items: `Sparkling water | slim sky white bubbles
              Lime sparkling water | slim mint white lime
              Lemon sparkling water | slim butter white lemon
              Grapefruit sparkling water | slim blush white orange
              Berry sparkling water | slim lilac white blueberry
              Tonic water | bottle white yellow bubbles
              Club soda | bottle white navy bubbles`,
          },
        ],
      },
      {
        name: 'Sports and energy drinks',
        ...drink,
        picture: 'Energy drinks',
        sets: [
          {
            brands: 'Gatorade, Powerade, BodyArmor, Liquid I.V., Electrolit, Vitaminwater, Prime',
            items: `Sports drink | bottle orange green bolt
              Blue sports drink | bottle blue orange bolt
              Red sports drink | bottle red white bolt
              Lemon sports drink | bottle lime orange bolt
              Electrolyte powder | pouch sky orange bolt
              Vitamin water | bottle pink white star`,
          },
          {
            brands: 'Red Bull, Monster, Celsius, Alani Nu, Rockstar, Ghost',
            items: `Energy drinks | slim blue yellow bolt
              Sugar-free energy drinks | slim gray blue bolt`,
          },
        ],
      },
      {
        name: 'Protein and hot drinks',
        ...drink,
        picture: 'Hot chocolate',
        sets: [
          {
            brands: 'Premier Protein, Fairlife, Orgain, Optimum Nutrition, Vega, Muscle Milk',
            items: `Chocolate protein shake | bottle brown white bolt
              Vanilla protein shake | bottle butter white bolt
              Protein powder | jar black red bolt
              Plant protein powder | jar green lime leaf`,
          },
          {
            brands: 'Swiss Miss, Nestlé, Ghirardelli, Ovaltine',
            items: `Hot chocolate | box cocoa blue chocolate\nMalted milk | jar butter brown wheat`,
          },
        ],
      },
      {
        name: 'Beer and wine',
        ...drink,
        picture: 'Beer',
        sets: [
          {
            brands: 'Budweiser, Coors, Miller, Corona, Heineken, Modelo, Samuel Adams, Blue Moon',
            items: `Lager | bottle green white wheat
              Light beer | soda sky navy wheat
              IPA | bottle brown lime leaf
              Stout | bottle black cream wheat
              Alcohol-free beer | bottle green blue wheat
              Hard cider | bottle yellow brown apple
              Hard seltzer | slim white pink lime`,
          },
          {
            items: `Red wine
              White wine
              Rosé | bottle pink rose grape
              Sparkling wine | bottle forest yellow bubbles
              Cooking wine | bottle rose black grape
              Sake`,
          },
        ],
      },
    ],
  },
  {
    id: 'frozen',
    label: 'Frozen',
    foods: [
      {
        name: 'Ice cream',
        ...frozen,
        sets: [
          {
            brands: 'Ben & Jerry’s, Häagen-Dazs, Breyers, Tillamook, Talenti, Blue Bell, Dreyer’s',
            items: `Vanilla ice cream | scoops blue cream vanilla
              Chocolate ice cream | scoops red cocoa chocolate
              Strawberry ice cream | scoops cream pink strawberry
              Mint chip ice cream | scoops green mint mint
              Cookies and cream ice cream | scoops navy white cookie
              Cookie dough ice cream | scoops yellow sand cookie
              Coffee ice cream | scoops cocoa sand coffee
              Butter pecan ice cream | scoops butter apricot nut
              Pistachio ice cream | scoops white lime nut
              Neapolitan ice cream | scoops brown pink vanilla`,
          },
          {
            brands: 'So Delicious, Oatly, Van Leeuwen, NadaMoo!',
            items: `Oat ice cream | scoops sky cream oat\nCoconut ice cream | scoops teal white coconut`,
          },
          {
            brands: 'Häagen-Dazs, Talenti, Jeni’s, Yasso',
            items: `Mango sorbet | scoops apricot orange mango
              Raspberry sorbet | scoops blush rose raspberry
              Rainbow sherbet | scoops lime orange lime
              Frozen yogurt | scoops pink white cherry`,
          },
        ],
      },
      {
        name: 'Ice pops and bars',
        ...frozen,
        picture: 'Popsicles',
        sets: [
          {
            brands: 'Popsicle, Outshine, Yasso, Klondike, Good Humor, Magnum, Drumstick, Trolli',
            items: `Popsicles | popsicle red yellow
              Strawberry fruit bars | popsicle pink red
              Lime fruit bars | popsicle lime green
              Mango fruit bars | popsicle yellow orange
              Fudge bars | popsicle cocoa brown
              Creamsicles | popsicle orange cream
              Ice cream bars | popsicle cocoa cream
              Ice cream sandwiches | cubes cocoa cream
              Ice cream cones | cone sand cocoa
              Sugar cones | cone sand cream`,
          },
        ],
      },
      {
        name: 'Frozen pizza',
        ...frozen,
        sets: [
          {
            same: true,
            brands:
              'DiGiorno, Red Baron, Tombstone, Newman’s Own, Freschetta, California Pizza Kitchen',
            items: `Frozen cheese pizza | box yellow green pizza
              Frozen pepperoni pizza | box red orange pizza
              Frozen supreme pizza | box green yellow pizza
              Frozen margherita pizza | box white green pizza`,
          },
          {
            brands: 'Banza, Amy’s, Caulipower',
            items: `Cauliflower crust pizza | box mint white pizza`,
          },
          {
            brands: 'Totino’s, Bagel Bites, Hot Pockets',
            items: `Pizza rolls | bag red yellow pizza\nMini pizza bagels | box orange red pizza\nStuffed sandwiches | box red yellow pizza`,
          },
        ],
      },
      {
        name: 'Frozen vegetables',
        ...frozen,
        sets: [
          {
            brands: 'Birds Eye, Green Giant, Cascadian Farm, Hanover, Seapoint Farms',
            items: `Frozen peas | frost lime green pea
              Frozen corn | frost yellow green corn
              Frozen broccoli | frost mint forest broccoli
              Frozen spinach | frost green forest leaf
              Frozen mixed vegetables | frost apricot green carrot
              Frozen stir-fry vegetables | frost orange red broccoli
              Frozen green beans | frost green white bean
              Frozen edamame | frost mint lime soy
              Frozen cauliflower | frost white blue broccoli
              Frozen peppers and onions | frost red green onion`,
          },
        ],
      },
      {
        name: 'Frozen fruit',
        ...frozen,
        sets: [
          {
            brands: 'Dole, Wyman’s, Cascadian Farm, Pitaya Foods',
            items: `Frozen berries | frost lilac plum raspberry
              Frozen strawberries | frost pink red strawberry
              Frozen blueberries | frost blue navy blueberry
              Frozen mango | frost yellow orange mango
              Frozen cherries | frost blush red cherry
              Frozen pineapple | frost butter green pineapple
              Frozen peaches | frost apricot orange peach
              Acai packs | frost plum black grape`,
          },
        ],
      },
      {
        name: 'Frozen potatoes',
        ...frozen,
        picture: 'French fries',
        sets: [
          {
            brands: 'Ore-Ida, McCain, Alexia, Cascadian Farm, Checkers',
            items: `French fries
              Waffle fries | frost yellow red potato
              Sweet potato fries | sticksnack orange navy
              Curly fries | frost orange black potato
              Tater tots | nuggets apricot yellow
              Hash browns | frost sand blue potato`,
          },
        ],
      },
      {
        name: 'Frozen chicken',
        ...frozen,
        picture: 'Chicken nuggets',
        sets: [
          {
            brands: 'Tyson, Perdue, Just Bare, Bell & Evans, Banquet',
            items: `Chicken nuggets | nuggets apricot brown
              Dino nuggets | bag apricot green paw
              Breaded chicken tenders | fingers apricot brown
              Popcorn chicken | frost apricot red chicken
              Chicken patties | patties apricot cream
              Frozen chicken breast | frost blush navy chicken
              Frozen chicken wings | frost orange orange flame`,
          },
          {
            brands: 'Gardein, MorningStar Farms, Impossible, Quorn',
            items: `Plant-based nuggets | nuggets sand green`,
          },
        ],
      },
      {
        name: 'Frozen seafood',
        ...frozen,
        picture: 'Fish sticks',
        sets: [
          {
            brands: 'Gorton’s, Van de Kamp’s, SeaPak, Dr. Praeger’s, Trident',
            items: `Fish sticks | fingers yellow brown
              Breaded fish fillets | box yellow navy fish
              Frozen shrimp | frost sky rose shrimp
              Breaded shrimp | box orange navy shrimp
              Frozen salmon | frost blush orange fish
              Frozen cod | frost white navy fish
              Crab cakes | patties apricot red`,
          },
        ],
      },
      {
        name: 'Frozen meals',
        ...frozen,
        picture: 'Frozen lasagna',
        sets: [
          {
            brands:
              'Stouffer’s, Amy’s, Lean Cuisine, Healthy Choice, Marie Callender’s, Evol, Banquet',
            items: `Frozen lasagna | box red cream cheese
              Frozen mac and cheese | box orange yellow cheese
              Frozen burritos | box green yellow bean
              Frozen pot pie | pie apricot apricot
              Frozen rice bowls | box teal yellow rice
              Frozen noodle bowls | box black red noodle
              Frozen meatballs | balls brown red`,
          },
          {
            brands: 'Bibigo, Ling Ling, Nasoya, Tai Pei, Trader Joe’s',
            items: `Potstickers | knots cream green
              Soup dumplings | balls cream brown
              Egg rolls | fingers sand orange
              Spring rolls | fingers cream green
              Samosas | triangles apricot brown
              Pierogies | knots butter red
              Edamame dumplings | knots mint green`,
          },
        ],
      },
      {
        name: 'Frozen breakfast',
        ...frozen,
        picture: 'Waffles',
        sets: [
          {
            brands: 'Eggo, Van’s, Kodiak, Jimmy Dean, Pillsbury, Birch Benders',
            items: `Waffles
              Blueberry waffles | box navy yellow blueberry
              Frozen pancakes | box yellow yellow butter
              French toast sticks | sticksnack apricot blue
              Breakfast sandwiches | box red blue egg
              Breakfast burritos | box orange green egg
              Toaster pastries | crackers pink sand`,
          },
        ],
      },
      {
        name: 'Ice',
        ...frozen,
        sets: [{ items: `Ice cubes | cubes sky white\nDry ice | frost white white snow` }],
      },
    ],
  },
  {
    id: 'household',
    label: 'Household',
    foods: [
      {
        name: 'Paper goods',
        ...household,
        picture: 'Paper towels',
        sets: [
          {
            brands: 'Bounty, Charmin, Scott, Kleenex, Cottonelle, Seventh Generation, Vanity Fair',
            items: `Paper towels | roll white brown
              Toilet paper | roll sky white
              Tissues | box sky teal heart
              Napkins | stack white pink
              Paper plates | stack white blue`,
          },
        ],
      },
      {
        name: 'Kitchen wraps and bags',
        ...household,
        picture: 'Aluminum foil',
        sets: [
          {
            brands: 'Reynolds, Glad, Ziploc, Hefty, Saran, If You Care',
            items: `Aluminum foil | long gray blue
              Plastic wrap | long red yellow
              Parchment paper | long sand green
              Sandwich bags | long blue red
              Freezer bags | long navy sky snow
              Trash bags | long black yellow`,
          },
        ],
      },
      {
        name: 'Cleaning',
        ...household,
        picture: 'All-purpose cleaner',
        sets: [
          {
            brands:
              'Dawn, Method, Mrs. Meyer’s, Clorox, Lysol, Windex, Seventh Generation, Cascade',
            items: `Dish soap | squeeze blue white bubbles
              Dishwasher pods | pouch green blue bubbles
              All-purpose cleaner | spray green yellow lemon
              Glass cleaner | spray blue white star
              Disinfecting wipes | can yellow blue lemon
              Bleach | jug white navy bolt
              Sponges | sponge yellow green`,
          },
        ],
      },
      {
        name: 'Laundry',
        ...household,
        picture: 'Laundry detergent',
        sets: [
          {
            brands: 'Tide, Gain, Persil, Arm & Hammer, All, Seventh Generation, Downy, Bounce',
            items: `Laundry detergent | jug orange blue bubbles
              Laundry pods | tub orange blue bubbles
              Fabric softener | jug lilac plum heart
              Dryer sheets | box orange sky waves`,
          },
        ],
      },
      {
        name: 'Bathroom',
        ...household,
        picture: 'Hand soap',
        sets: [
          {
            brands: 'Colgate, Crest, Dove, Softsoap, Pantene, Head & Shoulders, Native, Method',
            items: `Hand soap | bottle teal white bubbles
              Soap | long pink white heart
              Shampoo | bottle plum lilac drop
              Conditioner | bottle lilac plum heart
              Body wash | bottle sky teal waves
              Toothpaste | tube white red mint`,
          },
        ],
      },
      {
        name: 'Pets',
        ...household,
        picture: 'Dog food',
        sets: [
          {
            brands: 'Purina, Blue Buffalo, Pedigree, Friskies, Fancy Feast, Hill’s, Iams, Greenies',
            items: `Dog food | sack red yellow paw
              Wet dog food | can red blue paw
              Dog treats | pouch brown red paw
              Cat food | sack plum pink paw
              Wet cat food | flat plum gray paw
              Cat treats | pouch lilac plum paw
              Cat litter | jug yellow navy paw`,
          },
        ],
      },
      {
        name: 'Around the house',
        ...household,
        picture: 'Light bulbs',
        sets: [
          {
            brands: 'Duracell, Energizer, GE, Philips',
            items: `Batteries | battery black apricot\nLight bulbs | bulb yellow gray`,
          },
        ],
      },
    ],
  },
];
