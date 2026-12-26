/**
 * The cuisines someone can specialize in. What a cuisine tastes of and how it is cooked is written for this
 * app by hand. Which dishes belong to it is said by each dish in constants/cookbook.ts, and one dish may
 * belong to several.
 */
export type Cuisine = {
  id: string;
  /** Also what is stored as a favorite cuisine, so don't change one. */
  label: string;
  /** What it is about, in a line. */
  about: string;
  /** The dish whose photo stands for it. */
  cover: string;
  /** What its cooks always have, as the grocery list calls it. */
  basics: readonly string[];
  /** Three things that make the difference. */
  knowHow: readonly (readonly [title: string, text: string])[];
};

export const cuisines = [
  {
    id: 'mediterranean',
    label: 'Mediterranean',
    about: 'Olive oil, vegetables, beans and fish, from Spain to the Levant.',
    cover: 'quinoa-salad',
    basics: ['Olive oil', 'Lemons', 'Garlic', 'Chickpeas', 'Tomatoes', 'Parsley'],
    knowHow: [
      [
        'Finish with oil',
        'Cook with some olive oil, then pour a little fresh on top. Heat takes its scent away.',
      ],
      [
        'Acid before salt',
        'If a dish tastes flat, try lemon juice or vinegar first. Often that was all it needed.',
      ],
      [
        'Herbs by the handful',
        'Parsley, mint and basil are vegetables here, not decoration. Add them at the end.',
      ],
    ],
  },
  {
    id: 'greek',
    label: 'Greek',
    about: 'Lemon, oregano, yogurt and feta. Few things, all of them bright.',
    cover: 'greek-salad',
    basics: ['Olive oil', 'Lemons', 'Dried oregano', 'Feta', 'Greek yogurt', 'Garlic'],
    knowHow: [
      [
        'Squeeze the cucumber',
        'Salt it, wait five minutes and press the water out. That keeps tzatziki thick.',
      ],
      [
        'Temper the egg',
        'For egg and lemon soup, stir hot broth into the eggs a little at a time. Then they turn silky instead of scrambled.',
      ],
      [
        'Oregano goes in dry',
        'Greek cooks like it dried. Rub it between your palms so it wakes up.',
      ],
    ],
  },
  {
    id: 'italian',
    label: 'Italian',
    about: 'Three or four good things and the water the pasta cooked in.',
    cover: 'margherita',
    basics: ['Pasta', 'Olive oil', 'Parmesan', 'Garlic', 'Crushed tomatoes', 'Basil'],
    knowHow: [
      ['Save the pasta water', 'It is full of starch. A splash of it ties the sauce to the pasta.'],
      [
        'Finish in the pan',
        'Take the pasta out a minute early and let it cook to the end in the sauce.',
      ],
      [
        'Garlic only turns gold',
        'Brown garlic is bitter. Start it in cool oil and add the next thing as soon as it smells good.',
      ],
    ],
  },
  {
    id: 'french',
    label: 'French',
    about: 'Butter, wine and time. Mostly, it is about not rushing an onion.',
    cover: 'ratatouille',
    basics: ['Butter', 'Onions', 'Dijon mustard', 'Dried thyme', 'Bay leaves', 'Shallots'],
    knowHow: [
      [
        'Scrape the pan',
        'The brown bits are the sauce. Pour in wine or broth while the pan is hot and stir them loose.',
      ],
      [
        'Sweat, then brown',
        'Soften onions slowly with a pinch of salt first. Color comes after the water has gone.',
      ],
      [
        'Butter goes in last',
        'Stir a cold piece into a sauce off the heat. It turns glossy and a little thicker.',
      ],
    ],
  },
  {
    id: 'spanish',
    label: 'Spanish',
    about: 'Smoked paprika, olive oil and small plates that turn into dinner.',
    cover: 'spanish-tortilla',
    basics: ['Olive oil', 'Smoked paprika', 'Garlic', 'Tomatoes', 'Red wine vinegar', 'Saffron'],
    knowHow: [
      [
        'Start with a sofrito',
        'Cook onion and tomato down until dark and jammy. It is under almost everything.',
      ],
      [
        'Leave paella alone',
        'Once the broth is in, stop stirring. That is how the crust forms at the bottom.',
      ],
      [
        'Paprika burns fast',
        'Stir it into warm oil and follow it with something wet within seconds.',
      ],
    ],
  },
  {
    id: 'indian',
    label: 'Indian',
    about: 'Spices woken up in hot fat, one after the other.',
    cover: 'butter-chicken',
    basics: ['Cumin seeds', 'Turmeric', 'Garam masala', 'Coriander', 'Ginger', 'Basmati rice'],
    knowHow: [
      [
        'Bloom the spices',
        'Whole seeds sizzle in the fat first, ground spices follow for half a minute. Raw spices taste dusty.',
      ],
      [
        'Be patient with onions',
        'Take them all the way to deep gold. They give the sauce its color, sweetness and body.',
      ],
      [
        'Garam masala at the end',
        'It is already roasted. Stir it in last, so its scent is still there when you eat.',
      ],
    ],
  },
  {
    id: 'middle-eastern',
    label: 'Middle Eastern',
    about: 'Tahini, lemon, cumin and bread to scoop it all up with.',
    cover: 'hummus',
    basics: ['Tahini', 'Lemons', 'Cumin', 'Chickpeas', 'Parsley', 'Pita bread'],
    knowHow: [
      [
        'Loosen tahini with water',
        'It goes stiff first, then turns smooth and pale. Keep adding ice water by the spoon.',
      ],
      [
        "Soak, don't open a can",
        'Falafel falls apart with canned chickpeas. Dried ones, soaked overnight, hold together.',
      ],
      [
        'Burn the eggplant',
        'For baba ganoush the skin should be black. The smoke goes into the flesh, and the skin gets thrown away.',
      ],
    ],
  },
  {
    id: 'chinese',
    label: 'Chinese',
    about: 'Everything cut first, then a very hot pan and a few fast minutes.',
    cover: 'beef-broccoli',
    basics: ['Soy sauce', 'Ginger', 'Garlic', 'Green onions', 'Cornstarch', 'Sesame oil'],
    knowHow: [
      [
        'Cut it all before the heat',
        'A stir-fry takes five minutes. There is no time to chop in the middle of it.',
      ],
      [
        'Small batches',
        'Too much food cools the pan, and then it boils. Fry the meat first, take it out, and put it back at the end.',
      ],
      [
        'Coat the meat',
        'A spoon of cornstarch and soy sauce on sliced meat keeps it soft and helps the sauce cling.',
      ],
    ],
  },
  {
    id: 'japanese',
    label: 'Japanese',
    about: 'Soy sauce, mirin and miso, used with a light hand.',
    cover: 'teriyaki-chicken',
    basics: ['Soy sauce', 'Mirin', 'Miso', 'Rice vinegar', 'Nori', 'Green onions'],
    knowHow: [
      [
        'Never boil miso',
        'Turn off the heat, then melt the miso into the soup. Boiling makes it dull and grainy.',
      ],
      [
        'Soy, mirin, sugar',
        'Those three are teriyaki, the sauce for beef bowls and much more. Let them bubble until they shine.',
      ],
      [
        'Wash the rice',
        'Rinse it until the water is nearly clear, and let it stand ten minutes after cooking.',
      ],
    ],
  },
  {
    id: 'korean',
    label: 'Korean',
    about: 'Hot, sour and sweet, with something fermented close by.',
    cover: 'bibimbap',
    basics: ['Gochujang', 'Kimchi', 'Soy sauce', 'Sesame oil', 'Garlic', 'Sesame seeds'],
    knowHow: [
      [
        'Old kimchi is for cooking',
        'The sourer it is, the better it fries. Keep its juice for the sauce.',
      ],
      [
        'Fruit softens beef',
        'Grated pear in the marinade makes thin beef tender and gives a quiet sweetness.',
      ],
      [
        'Sesame oil goes last',
        'It is a seasoning, not a frying oil. Add it when the pan is off the heat.',
      ],
    ],
  },
  {
    id: 'thai',
    label: 'Thai',
    about: 'Sour, salty, sweet and hot in the same bite.',
    cover: 'pad-thai',
    basics: [
      'Fish sauce',
      'Limes',
      'Coconut milk',
      'Brown sugar',
      'Thai chili peppers',
      'Thai basil',
    ],
    knowHow: [
      [
        'Taste four ways',
        'Fish sauce for salt, lime for sour, sugar for sweet, chili for heat. Adjust one at a time.',
      ],
      [
        'Crack the coconut',
        'Boil the thick part of the coconut milk until oil shows, then fry the curry paste in that.',
      ],
      [
        'Lime after the heat',
        'Boiled lime juice turns bitter. Squeeze it in once the pot is off the stove.',
      ],
    ],
  },
  {
    id: 'vietnamese',
    label: 'Vietnamese',
    about: 'Clear broth, fresh herbs and a dip on the side.',
    cover: 'pho-ga',
    basics: ['Fish sauce', 'Limes', 'Rice noodles', 'Mint', 'Cilantro', 'Rice paper'],
    knowHow: [
      [
        'Char the onion',
        'Blacken onion and ginger before they go in the broth. That is the smoky sweetness of pho.',
      ],
      [
        'Quick pickles',
        'Carrot sticks in vinegar, sugar and salt are ready in twenty minutes and lift anything rich.',
      ],
      [
        'A short dip for rice paper',
        'A few seconds in warm water is enough. It keeps softening while you fill it.',
      ],
    ],
  },
  {
    id: 'mexican',
    label: 'Mexican',
    about: 'Corn, lime, chili and beans, piled up and eaten by hand.',
    cover: 'tacos',
    basics: ['Corn tortillas', 'Limes', 'Cilantro', 'Black beans', 'Jalapeños', 'Cumin'],
    knowHow: [
      [
        'Toast the tortilla',
        'Half a minute on each side in a dry pan. It bends without breaking and tastes of corn.',
      ],
      [
        'Salt the tomatoes',
        "For fresh salsa, let them drain in a sieve for ten minutes. It won't turn into soup.",
      ],
      [
        'Heat sits in the ribs',
        'The pale ribs of a jalapeño are the hot part. Cut them out for a milder dish.',
      ],
    ],
  },
  {
    id: 'american',
    label: 'American',
    about: 'Diner breakfasts, Sunday roasts and everything between two slices of bread.',
    cover: 'hamburger',
    basics: ['Butter', 'Flour', 'Eggs', 'Cheddar', 'Potatoes', 'Onions'],
    knowHow: [
      [
        "Don't press the burger",
        'The juice that hisses in the pan is the juice you wanted to eat. Turn it once.',
      ],
      [
        'Lumps are fine',
        'Stir pancake, waffle and muffin batter until the flour is just gone. More makes them tough.',
      ],
      [
        'Low and slow',
        'Cheap cuts turn soft around 200°F (93°C) inside. Give pulled pork the hours it asks for.',
      ],
    ],
  },
] as const satisfies readonly Cuisine[];

export type CuisineId = (typeof cuisines)[number]['id'];
