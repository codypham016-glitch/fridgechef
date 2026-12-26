/** Written by scripts/build-lesson-art.mjs. Change the pictures in scripts/lesson-art/scenes.mjs. */
export type StepPicture = { image: number; /** For people who can't see it. */ shows: string };

/** By the lesson's id, one for each step. */
export const lessonPictures: Readonly<Record<string, readonly StepPicture[]>> = {
  'read-the-recipe': [
    {
      image: require('@/assets/lessons/read-the-recipe-1.svg') as number,
      shows: 'A recipe with one line marked: chill for one hour',
    },
    {
      image: require('@/assets/lessons/read-the-recipe-2.svg') as number,
      shows: 'Onion, tomato, garlic and pasta on the counter. One place is empty',
    },
    {
      image: require('@/assets/lessons/read-the-recipe-3.svg') as number,
      shows: 'A board, a knife, a pan and a wooden spoon, ready on the counter',
    },
    {
      image: require('@/assets/lessons/read-the-recipe-4.svg') as number,
      shows: 'Three bowls with chopped onion, carrot and tomato, in the order they are needed',
    },
    {
      image: require('@/assets/lessons/read-the-recipe-5.svg') as number,
      shows: 'A cleared board with a bowl for scraps beside it. A hand sweeps the peels in',
    },
  ],
  'hold-a-knife': [
    {
      image: require('@/assets/lessons/hold-a-knife-1.svg') as number,
      shows: 'A folded damp towel under a cutting board',
    },
    {
      image: require('@/assets/lessons/hold-a-knife-2.svg') as number,
      shows: 'Thumb and first finger pinch the blade where it meets the handle',
    },
    {
      image: require('@/assets/lessons/hold-a-knife-3.svg') as number,
      shows:
        'Left: three fingers wrapped around the handle. Right: a finger along the top of the blade, crossed out',
    },
    {
      image: require('@/assets/lessons/hold-a-knife-4.svg') as number,
      shows: 'A hand like a claw on a carrot, with its fingertips tucked under',
    },
    {
      image: require('@/assets/lessons/hold-a-knife-5.svg') as number,
      shows: 'The flat of the blade stands against the knuckles while it cuts a carrot',
    },
    {
      image: require('@/assets/lessons/hold-a-knife-6.svg') as number,
      shows: 'The tip of the knife stays on the board while the handle rocks down',
    },
  ],
  'dice-an-onion': [
    {
      image: require('@/assets/lessons/dice-an-onion-1.svg') as number,
      shows: 'An onion cut in half from top to root',
    },
    {
      image: require('@/assets/lessons/dice-an-onion-2.svg') as number,
      shows: 'Half an onion lying flat, peeled, with the root end still on',
    },
    {
      image: require('@/assets/lessons/dice-an-onion-3.svg') as number,
      shows: 'Cuts from the side toward the root, that stop before it',
    },
    {
      image: require('@/assets/lessons/dice-an-onion-4.svg') as number,
      shows: 'Cuts across the first ones, and small squares fall off',
    },
    {
      image: require('@/assets/lessons/dice-an-onion-5.svg') as number,
      shows: 'The root end is left over, beside a heap of diced onion',
    },
  ],
  'cut-the-same-size': [
    {
      image: require('@/assets/lessons/cut-the-same-size-1.svg') as number,
      shows:
        'A bowl of raw big pieces beside small burned ones, crossed out, and even pieces, ticked',
    },
    {
      image: require('@/assets/lessons/cut-the-same-size-2.svg') as number,
      shows: 'Potato and carrot need long, bell pepper and zucchini need little time',
    },
    {
      image: require('@/assets/lessons/cut-the-same-size-3.svg') as number,
      shows: 'A potato with a thin slice cut off lies flat on the board',
    },
    {
      image: require('@/assets/lessons/cut-the-same-size-4.svg') as number,
      shows: 'A potato becomes slabs, then sticks, then cubes of an inch',
    },
    {
      image: require('@/assets/lessons/cut-the-same-size-5.svg') as number,
      shows: 'Carrots go into the pan first, zucchini a few minutes later',
    },
  ],
  'hot-pan-first': [
    {
      image: require('@/assets/lessons/hot-pan-first-1.svg') as number,
      shows: 'An empty pan on a medium flame, with a clock',
    },
    {
      image: require('@/assets/lessons/hot-pan-first-2.svg') as number,
      shows: 'Oil is poured into the hot pan',
    },
    {
      image: require('@/assets/lessons/hot-pan-first-3.svg') as number,
      shows: 'Oil in a pan, thick and still on the left, thin with ripples on the right',
    },
    {
      image: require('@/assets/lessons/hot-pan-first-4.svg') as number,
      shows: 'A hand lays chicken into the pan, away from the body',
    },
    {
      image: require('@/assets/lessons/hot-pan-first-5.svg') as number,
      shows: 'A smoking pan is moved off the flame',
    },
  ],
  'brown-is-flavor': [
    {
      image: require('@/assets/lessons/brown-is-flavor-1.svg') as number,
      shows: 'A paper towel pats a piece of chicken dry',
    },
    {
      image: require('@/assets/lessons/brown-is-flavor-2.svg') as number,
      shows: 'Pieces with room between them are golden. A crowded pan steams',
    },
    {
      image: require('@/assets/lessons/brown-is-flavor-3.svg') as number,
      shows: 'Hands off: the food stays where it is for three minutes',
    },
    {
      image: require('@/assets/lessons/brown-is-flavor-4.svg') as number,
      shows: 'A spatula lifts a piece. Its underside is brown and lets go of the pan',
    },
    {
      image: require('@/assets/lessons/brown-is-flavor-5.svg') as number,
      shows: 'Half of the food in the pan, the other half waits on a plate',
    },
  ],
  'low-and-slow': [
    {
      image: require('@/assets/lessons/low-and-slow-1.svg') as number,
      shows:
        'Three knobs: high for boiling and searing, medium for most cooking, low for simmering',
    },
    {
      image: require('@/assets/lessons/low-and-slow-2.svg') as number,
      shows: 'Bread that is dark outside and cold inside, and the flame turned down',
    },
    {
      image: require('@/assets/lessons/low-and-slow-3.svg') as number,
      shows: 'A simmer has a few small bubbles. A boil has big ones everywhere',
    },
    {
      image: require('@/assets/lessons/low-and-slow-4.svg') as number,
      shows: 'Garlic, butter and spices go in once the flame is small',
    },
  ],
  'let-meat-rest': [
    {
      image: require('@/assets/lessons/let-meat-rest-1.svg') as number,
      shows: 'A steak moves from the pan to a clean board',
    },
    {
      image: require('@/assets/lessons/let-meat-rest-2.svg') as number,
      shows: 'Five minutes for a steak, fifteen for a whole chicken',
    },
    {
      image: require('@/assets/lessons/let-meat-rest-3.svg') as number,
      shows: 'Foil lies over the meat like a tent, open at the sides',
    },
    {
      image: require('@/assets/lessons/let-meat-rest-4.svg') as number,
      shows: 'Slices are cut across the lines in the meat',
    },
  ],
  'salt-as-you-go': [
    {
      image: require('@/assets/lessons/salt-as-you-go-1.svg') as number,
      shows: 'A pinch of salt falls from high above the pot',
    },
    {
      image: require('@/assets/lessons/salt-as-you-go-2.svg') as number,
      shows: 'Salt goes in with the onions, then with the tomatoes, then with the broth',
    },
    {
      image: require('@/assets/lessons/salt-as-you-go-3.svg') as number,
      shows: 'A clean spoon with a little soup, tasted after each addition',
    },
    {
      image: require('@/assets/lessons/salt-as-you-go-4.svg') as number,
      shows: 'Soy sauce, parmesan and broth bring their own salt',
    },
    {
      image: require('@/assets/lessons/salt-as-you-go-5.svg') as number,
      shows: 'Too salty: a potato and cream go into the pot',
    },
  ],
  'sour-wakes-it-up': [
    {
      image: require('@/assets/lessons/sour-wakes-it-up-1.svg') as number,
      shows: 'A spoon of soup taken out of the pot, with two drops of lemon',
    },
    {
      image: require('@/assets/lessons/sour-wakes-it-up-2.svg') as number,
      shows: 'The first taste and the second: the one with lemon is brighter',
    },
    {
      image: require('@/assets/lessons/sour-wakes-it-up-3.svg') as number,
      shows: 'Lemon is squeezed into the pot, drop by drop',
    },
    {
      image: require('@/assets/lessons/sour-wakes-it-up-4.svg') as number,
      shows: 'The flame is off. Lemon goes in at the end',
    },
  ],
  'garlic-timing': [
    {
      image: require('@/assets/lessons/garlic-timing-1.svg') as number,
      shows: 'White onion on the left, soft and see-through onion on the right',
    },
    {
      image: require('@/assets/lessons/garlic-timing-2.svg') as number,
      shows: 'Onion pushed to one side of the pan, garlic in the free space',
    },
    {
      image: require('@/assets/lessons/garlic-timing-3.svg') as number,
      shows: 'A spoon stirs for thirty seconds, until it smells good',
    },
    {
      image: require('@/assets/lessons/garlic-timing-4.svg') as number,
      shows: 'Tomatoes go into the pan right after',
    },
    {
      image: require('@/assets/lessons/garlic-timing-5.svg') as number,
      shows: 'Pale gold garlic is good. Dark brown garlic is bitter',
    },
  ],
  'dried-and-fresh-herbs': [
    {
      image: require('@/assets/lessons/dried-and-fresh-herbs-1.svg') as number,
      shows: 'Dried herbs go into the pot at the start',
    },
    {
      image: require('@/assets/lessons/dried-and-fresh-herbs-2.svg') as number,
      shows: 'Rosemary and thyme cook along from the beginning',
    },
    {
      image: require('@/assets/lessons/dried-and-fresh-herbs-3.svg') as number,
      shows: 'Fresh basil is torn over a finished plate of pasta',
    },
    {
      image: require('@/assets/lessons/dried-and-fresh-herbs-4.svg') as number,
      shows: 'One teaspoon of dried herbs does the work of a tablespoon of fresh ones',
    },
  ],
  'clean-the-pan-with-sauce': [
    {
      image: require('@/assets/lessons/clean-the-pan-with-sauce-1.svg') as number,
      shows: 'The meat rests on a plate. Most of the fat is poured off',
    },
    {
      image: require('@/assets/lessons/clean-the-pan-with-sauce-2.svg') as number,
      shows: 'Broth is poured into the hot pan and steams',
    },
    {
      image: require('@/assets/lessons/clean-the-pan-with-sauce-3.svg') as number,
      shows: 'A wooden spoon scrapes the brown bits from the bottom of the pan',
    },
    {
      image: require('@/assets/lessons/clean-the-pan-with-sauce-4.svg') as number,
      shows: 'The sauce boils down to half',
    },
    {
      image: require('@/assets/lessons/clean-the-pan-with-sauce-5.svg') as number,
      shows: 'Off the heat, a spoon of butter is stirred in',
    },
  ],
  'clean-hands-and-boards': [
    {
      image: require('@/assets/lessons/clean-hands-and-boards-1.svg') as number,
      shows: 'Lettuce and bread are cut first, raw chicken last, on a board of its own',
    },
    {
      image: require('@/assets/lessons/clean-hands-and-boards-2.svg') as number,
      shows: 'Raw chicken under a running faucet, crossed out',
    },
    {
      image: require('@/assets/lessons/clean-hands-and-boards-3.svg') as number,
      shows: 'Two hands with soap under water, for twenty seconds',
    },
    {
      image: require('@/assets/lessons/clean-hands-and-boards-4.svg') as number,
      shows: 'The board and the knife are washed in hot, soapy water',
    },
    {
      image: require('@/assets/lessons/clean-hands-and-boards-5.svg') as number,
      shows: 'A plate for raw meat, and a clean one for when it is cooked',
    },
  ],
  'use-a-thermometer': [
    {
      image: require('@/assets/lessons/use-a-thermometer-1.svg') as number,
      shows: 'A thermometer goes into the thickest part, away from the bone',
    },
    {
      image: require('@/assets/lessons/use-a-thermometer-2.svg') as number,
      shows: 'Chicken and turkey: 165 degrees Fahrenheit',
    },
    {
      image: require('@/assets/lessons/use-a-thermometer-3.svg') as number,
      shows: 'Ground meat: 160 degrees Fahrenheit',
    },
    {
      image: require('@/assets/lessons/use-a-thermometer-4.svg') as number,
      shows: 'Steaks, chops and fish: 145 degrees Fahrenheit. Meat rests for three minutes',
    },
    {
      image: require('@/assets/lessons/use-a-thermometer-5.svg') as number,
      shows: 'Two spots measured in one piece. The lower number counts',
    },
  ],
  'cool-it-fast': [
    {
      image: require('@/assets/lessons/cool-it-fast-1.svg') as number,
      shows: 'From the table to the refrigerator within two hours',
    },
    {
      image: require('@/assets/lessons/cool-it-fast-2.svg') as number,
      shows: 'A deep pot stays warm in the middle. Shallow boxes cool quickly',
    },
    {
      image: require('@/assets/lessons/cool-it-fast-3.svg') as number,
      shows: 'A box with a label for the date, good for three to four days',
    },
    {
      image: require('@/assets/lessons/cool-it-fast-4.svg') as number,
      shows: 'What you will not eat in time goes into the freezer',
    },
    {
      image: require('@/assets/lessons/cool-it-fast-5.svg') as number,
      shows: 'Soup steams all the way through at 165 degrees Fahrenheit',
    },
  ],
  'thaw-safely': [
    {
      image: require('@/assets/lessons/thaw-safely-1.svg') as number,
      shows: 'In the refrigerator, on a plate on the lowest shelf, for a day',
    },
    {
      image: require('@/assets/lessons/thaw-safely-2.svg') as number,
      shows: 'In a closed bag in cold water, changed every thirty minutes',
    },
    {
      image: require('@/assets/lessons/thaw-safely-3.svg') as number,
      shows: 'In the microwave on defrost, and then straight into the pan',
    },
    {
      image: require('@/assets/lessons/thaw-safely-4.svg') as number,
      shows: 'Straight from the freezer into the pan. It takes half as long again',
    },
    {
      image: require('@/assets/lessons/thaw-safely-5.svg') as number,
      shows: 'On the counter: the outside is warm while the middle is ice. Crossed out',
    },
  ],
  'store-vegetables': [
    {
      image: require('@/assets/lessons/store-vegetables-1.svg') as number,
      shows: 'Leafy greens in a box with a paper towel',
    },
    {
      image: require('@/assets/lessons/store-vegetables-2.svg') as number,
      shows: 'Potatoes in one dark place, onions in another',
    },
    {
      image: require('@/assets/lessons/store-vegetables-3.svg') as number,
      shows: 'Tomatoes and bananas on the counter',
    },
    {
      image: require('@/assets/lessons/store-vegetables-4.svg') as number,
      shows: 'Herbs stand in a glass of water, like flowers',
    },
    {
      image: require('@/assets/lessons/store-vegetables-5.svg') as number,
      shows: 'A refrigerator at 40 degrees Fahrenheit or colder',
    },
  ],
  'freeze-well': [
    {
      image: require('@/assets/lessons/freeze-well-1.svg') as number,
      shows: 'Good bread today goes into the freezer, old bread does not',
    },
    {
      image: require('@/assets/lessons/freeze-well-2.svg') as number,
      shows: 'Bags lie flat and full, with the air pressed out',
    },
    {
      image: require('@/assets/lessons/freeze-well-3.svg') as number,
      shows: 'Berries and banana slices frozen on a tray, not touching',
    },
    {
      image: require('@/assets/lessons/freeze-well-4.svg') as number,
      shows: 'Lettuce, cucumber and whole potatoes turn to mush in the freezer',
    },
    {
      image: require('@/assets/lessons/freeze-well-5.svg') as number,
      shows: 'A label with the name of the food and the date',
    },
  ],
  'better-pasta': [
    {
      image: require('@/assets/lessons/better-pasta-1.svg') as number,
      shows: 'A big pot of boiling water with a tablespoon of salt',
    },
    {
      image: require('@/assets/lessons/better-pasta-2.svg') as number,
      shows: 'Pasta stirred right away so that it does not stick',
    },
    {
      image: require('@/assets/lessons/better-pasta-3.svg') as number,
      shows: 'A piece of pasta cut through: a thin pale dot in the middle means a little bite',
    },
    {
      image: require('@/assets/lessons/better-pasta-4.svg') as number,
      shows: 'A cup of the cloudy cooking water is kept',
    },
    {
      image: require('@/assets/lessons/better-pasta-5.svg') as number,
      shows: 'Pasta finished in the sauce with a splash of water',
    },
  ],
  'fluffy-rice': [
    {
      image: require('@/assets/lessons/fluffy-rice-1.svg') as number,
      shows: 'Rice rinsed in a bowl: the water goes from cloudy to nearly clear',
    },
    {
      image: require('@/assets/lessons/fluffy-rice-2.svg') as number,
      shows: 'One cup of rice, one and a half to two cups of water',
    },
    {
      image: require('@/assets/lessons/fluffy-rice-3.svg') as number,
      shows: 'The pot boils, then the lid goes on and the flame goes down',
    },
    {
      image: require('@/assets/lessons/fluffy-rice-4.svg') as number,
      shows: 'The lid stays on while it cooks',
    },
    {
      image: require('@/assets/lessons/fluffy-rice-5.svg') as number,
      shows: 'Ten minutes off the heat, then a fork loosens the grains',
    },
  ],
  'soft-eggs': [
    {
      image: require('@/assets/lessons/soft-eggs-1.svg') as number,
      shows: 'Eggs beaten in a bowl with a pinch of salt',
    },
    {
      image: require('@/assets/lessons/soft-eggs-2.svg') as number,
      shows: 'Butter foams in the pan. Brown butter means it is too hot',
    },
    {
      image: require('@/assets/lessons/soft-eggs-3.svg') as number,
      shows: 'The spatula pushes the eggs slowly from the edge to the middle',
    },
    {
      image: require('@/assets/lessons/soft-eggs-4.svg') as number,
      shows: 'Shiny, soft folds are ready to come off. Dry crumbs are overdone',
    },
    {
      image: require('@/assets/lessons/soft-eggs-5.svg') as number,
      shows: 'On a plate right away, with toast',
    },
  ],
  'roast-anything': [
    {
      image: require('@/assets/lessons/roast-anything-1.svg') as number,
      shows: 'The oven at 425 degrees Fahrenheit',
    },
    {
      image: require('@/assets/lessons/roast-anything-2.svg') as number,
      shows: 'Broccoli and sweet potato tossed with oil and salt until they shine',
    },
    {
      image: require('@/assets/lessons/roast-anything-3.svg') as number,
      shows: 'Pieces with room between them on the tray',
    },
    {
      image: require('@/assets/lessons/roast-anything-4.svg') as number,
      shows: 'A piece is turned over so that its brown side is up, halfway through',
    },
    {
      image: require('@/assets/lessons/roast-anything-5.svg') as number,
      shows: 'Brown edges are done. Pale and soft ones need more time and space',
    },
  ],
  'soup-from-anything': [
    {
      image: require('@/assets/lessons/soup-from-anything-1.svg') as number,
      shows: 'Chopped onion softens in butter for five minutes',
    },
    {
      image: require('@/assets/lessons/soup-from-anything-2.svg') as number,
      shows: 'Hard vegetables go in first, soft ones later',
    },
    {
      image: require('@/assets/lessons/soup-from-anything-3.svg') as number,
      shows: 'Broth just covers the vegetables',
    },
    {
      image: require('@/assets/lessons/soup-from-anything-4.svg') as number,
      shows: 'A fork goes through a piece of carrot easily',
    },
    {
      image: require('@/assets/lessons/soup-from-anything-5.svg') as number,
      shows: 'Smooth or chunky, with salt and lemon at the end',
    },
  ],
  'thicken-a-sauce': [
    {
      image: require('@/assets/lessons/thicken-a-sauce-1.svg') as number,
      shows: 'Without a lid: steam leaves, and the sauce gets lower and thicker',
    },
    {
      image: require('@/assets/lessons/thicken-a-sauce-2.svg') as number,
      shows: 'A teaspoon of cornstarch stirred into a little cold water until it is smooth',
    },
    {
      image: require('@/assets/lessons/thicken-a-sauce-3.svg') as number,
      shows: 'It goes into the bubbling sauce and thickens in a minute',
    },
    {
      image: require('@/assets/lessons/thicken-a-sauce-4.svg') as number,
      shows: 'Or: butter and flour cooked for a minute, then milk little by little',
    },
    {
      image: require('@/assets/lessons/thicken-a-sauce-5.svg') as number,
      shows: 'Sauce that is ready coats the back of a spoon, and a finger leaves a line',
    },
  ],
  'measure-flour': [
    {
      image: require('@/assets/lessons/measure-flour-1.svg') as number,
      shows: 'Flour loosened in its bag with a spoon',
    },
    {
      image: require('@/assets/lessons/measure-flour-2.svg') as number,
      shows: 'Spoon the flour into the cup. Do not scoop with the cup',
    },
    {
      image: require('@/assets/lessons/measure-flour-3.svg') as number,
      shows: 'The back of a knife levels the cup',
    },
    {
      image: require('@/assets/lessons/measure-flour-4.svg') as number,
      shows: 'A scale shows 120 grams for one cup of flour',
    },
    {
      image: require('@/assets/lessons/measure-flour-5.svg') as number,
      shows: 'Batter with a few lumps is right. Stop when the flour is gone',
    },
  ],
  'balance-a-plate': [
    {
      image: require('@/assets/lessons/balance-a-plate-1.svg') as number,
      shows: 'Something filling: rice, pasta, potatoes or bread',
    },
    {
      image: require('@/assets/lessons/balance-a-plate-2.svg') as number,
      shows: 'Something with protein: eggs, beans, chicken, fish or tofu',
    },
    {
      image: require('@/assets/lessons/balance-a-plate-3.svg') as number,
      shows: 'Something green or colorful: broccoli, tomato, bell pepper, spinach',
    },
    {
      image: require('@/assets/lessons/balance-a-plate-4.svg') as number,
      shows: 'Something loud on top: cheese, lime, herbs, nuts or hot sauce',
    },
    {
      image: require('@/assets/lessons/balance-a-plate-5.svg') as number,
      shows: 'A bowl with rice, beans, peppers and avocado, with lime on top',
    },
  ],
  'swap-with-sense': [
    {
      image: require('@/assets/lessons/swap-with-sense-1.svg') as number,
      shows: 'Ask what an ingredient does: sour, creamy, crunchy or holding together',
    },
    {
      image: require('@/assets/lessons/swap-with-sense-2.svg') as number,
      shows: 'Lemon becomes vinegar or lime',
    },
    {
      image: require('@/assets/lessons/swap-with-sense-3.svg') as number,
      shows: 'Sour cream becomes yogurt',
    },
    {
      image: require('@/assets/lessons/swap-with-sense-4.svg') as number,
      shows: 'Celery becomes bell pepper or carrot',
    },
    {
      image: require('@/assets/lessons/swap-with-sense-5.svg') as number,
      shows: 'Baking: eggs, flour and baking powder build the cake, so keep to the recipe',
    },
  ],
  'use-it-up': [
    {
      image: require('@/assets/lessons/use-it-up-1.svg') as number,
      shows: 'Frittata: vegetables, eggs and cheese in one pan',
    },
    {
      image: require('@/assets/lessons/use-it-up-2.svg') as number,
      shows: 'Fried rice: cold rice, an egg and whatever is chopped',
    },
    {
      image: require('@/assets/lessons/use-it-up-3.svg') as number,
      shows: 'Quesadilla: a folded tortilla held together by cheese',
    },
    {
      image: require('@/assets/lessons/use-it-up-4.svg') as number,
      shows: 'Soup: for everything too soft for a salad',
    },
    {
      image: require('@/assets/lessons/use-it-up-5.svg') as number,
      shows: 'The food with the nearest date comes first',
    },
  ],
  'plan-three-dinners': [
    {
      image: require('@/assets/lessons/plan-three-dinners-1.svg') as number,
      shows: 'What has to go this week: spinach, tomatoes and half a bunch of herbs',
    },
    {
      image: require('@/assets/lessons/plan-three-dinners-2.svg') as number,
      shows: 'One bunch of herbs, shared by three dinners',
    },
    {
      image: require('@/assets/lessons/plan-three-dinners-3.svg') as number,
      shows: 'Fish on Monday, greens on Wednesday, lentils on Friday',
    },
    {
      image: require('@/assets/lessons/plan-three-dinners-4.svg') as number,
      shows: 'One easy dinner waits in the freezer',
    },
    {
      image: require('@/assets/lessons/plan-three-dinners-5.svg') as number,
      shows: 'The missing things go on one shopping list',
    },
  ],
};
