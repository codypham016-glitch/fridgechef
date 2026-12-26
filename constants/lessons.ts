/**
 * Short cooking lessons, one for each day, written for this app by hand. They go from holding a knife
 * to cooking without a recipe, so the order matters. Temperatures and times for safe food are from
 * the USDA's charts: check them there before changing one.
 */
export const lessonTopics = {
  start: 'Getting started',
  knife: 'Knife skills',
  heat: 'Heat',
  flavor: 'Flavor',
  safe: 'Safe food',
  staples: 'Everyday staples',
  free: 'Cooking freely',
} as const;
export type LessonTopic = keyof typeof lessonTopics;

/** What to do, in a few words, and then how, with what to look for. */
export type LessonStep = { title: string; text: string };

export type Lesson = {
  id: string;
  topic: LessonTopic;
  title: string;
  /** Why it is worth two minutes. */
  why: string;
  /** Foods to draw with it, as the grocery list calls them. */
  foods: readonly [string, string];
  /** Each has a picture of the same number in constants/lesson-pictures.ts. */
  steps: readonly LessonStep[];
  /** Something to do in the next meal. */
  tryIt: string;
  question: string;
  answers: readonly string[];
  /** Which answer is right, from 0. */
  right: number;
  because: string;
  /** Recipes in constants/cookbook.ts to practice with. */
  recipes: readonly string[];
};

export const lessons: readonly Lesson[] = [
  {
    id: 'read-the-recipe',
    topic: 'start',
    title: 'Read it all before you start',
    why: 'Most kitchen panic comes from a step nobody saw coming.',
    foods: ['Onions', 'Tomatoes'],
    steps: [
      {
        title: 'Read it to the end once',
        text: 'Read every step before you touch anything. Look for waits, such as "chill for an hour" or "soak overnight", and count them in the time you have.',
      },
      {
        title: 'Take out every ingredient',
        text: 'Put it all on the counter and tick it off against the list. Now you know what is missing while you can still swap it or buy it.',
      },
      {
        title: 'Set out your tools',
        text: 'Board, knife, pan, spoon, and a plate for whatever comes out first. If the recipe uses the oven, turn it on now. It needs 10 to 15 minutes.',
      },
      {
        title: 'Chop what goes in early',
        text: 'Cut and measure the first few ingredients and put them in small bowls, in the order they go in. What cooks 20 minutes later can wait on the board.',
      },
      {
        title: 'Clear a space for scraps',
        text: 'Empty the sink and keep one bowl beside the board for peels and packages. A clear board is safer to cut on, and there is less to clean at the end.',
      },
    ],
    tryIt: 'Have everything chopped before you turn on the stove tonight.',
    question: 'When do you turn on the heat?',
    answers: ['First, to save time', 'Once the first ingredients are ready'],
    right: 1,
    because: 'Oil heats in a minute or two. Chopping an onion takes longer than that.',
    recipes: ['chicken-stir-fry', 'tomato-pasta'],
  },
  {
    id: 'hold-a-knife',
    topic: 'knife',
    title: "Hold a knife so it can't slip",
    why: 'A steady grip is faster, and it keeps your fingers out of the way.',
    foods: ['Carrots', 'Bell peppers'],
    steps: [
      {
        title: 'Stop the board from sliding',
        text: 'Wet a kitchen towel, wring it out and lay it flat under the board. Push the board with your hand. If it moves, fold the towel once more.',
      },
      {
        title: 'Pinch the blade',
        text: 'Put your thumb on one side of the blade and the side of your bent first finger on the other, right where the blade meets the handle. You hold the steel itself, not only the handle.',
      },
      {
        title: 'Wrap the other three fingers',
        text: "Close them around the handle, firm but relaxed, as in a handshake. Don't lay your first finger along the top of the blade. The knife can tip sideways that way.",
      },
      {
        title: 'Make a claw with your other hand',
        text: 'Rest your fingertips on the food and curl them under, so your knuckles stick out in front. Keep your thumb behind the fingers, where the blade never goes.',
      },
      {
        title: 'Let the blade touch your knuckles',
        text: "The flat side of the blade slides up and down against your knuckles. They guide the knife, and your fingertips stay behind them. Don't lift the edge higher than your knuckles.",
      },
      {
        title: 'Rock, then move the claw back',
        text: 'Keep the tip on the board. Push the handle down and forward, then lift it again. After each cut, slide the claw back by as much as you want the next slice to be thick.',
      },
    ],
    tryIt: 'Slice one carrot slowly with the claw grip. Speed comes by itself.',
    question: 'Where do the fingertips of your other hand go?',
    answers: ['Flat on top of the food', 'Curled under, behind the knuckles'],
    right: 1,
    because: "The blade touches your knuckles, so it can't reach the tips.",
    recipes: ['carrot-soup', 'stuffed-peppers'],
  },
  {
    id: 'dice-an-onion',
    topic: 'knife',
    title: 'Dice an onion',
    why: 'Half of all dinners start with this, so it is worth learning well.',
    foods: ['Onions', 'Garlic'],
    steps: [
      {
        title: 'Cut it in half through the root',
        text: 'Find the hairy end: that is the root. Stand the onion on its other end or hold it with a claw, and cut from top to bottom, straight through the middle of the root.',
      },
      {
        title: 'Peel it and leave the root on',
        text: "Slice off the dry top, not the root. Pull off the papery skin, and the first layer too if it is tough. Lay each half flat side down, so it can't roll.",
      },
      {
        title: 'Cut toward the root',
        text: 'Point the knife at the root and make cuts side by side, from the top end almost to the root. Stop about half an inch before it. The half stays in one piece.',
      },
      {
        title: 'Turn it and cut across',
        text: 'Turn the onion a quarter and slice across your first cuts, with your fingers in a claw. Little squares fall off. Closer cuts make smaller squares.',
      },
      {
        title: 'Stop at the root',
        text: 'When only the root end is left, throw it away. If some pieces are too big, gather them and rock the knife over them a few times.',
      },
    ],
    tryIt: "Dice an onion for soup, where uneven pieces don't matter.",
    question: 'Why does the root stay on?',
    answers: ['It holds the layers together', 'It has the most flavor'],
    right: 0,
    because: 'Without the root, the layers slide apart while you cut.',
    recipes: ['minestrone', 'chili'],
  },
  {
    id: 'cut-the-same-size',
    topic: 'knife',
    title: 'Cut pieces the same size',
    why: 'Small pieces burn while big ones are still raw.',
    foods: ['Potatoes', 'Broccoli'],
    steps: [
      {
        title: 'See why size matters',
        text: "In one pan, small pieces burn while big ones are still raw inside. Even pieces are all done at the same moment. They don't have to be pretty, only about equal.",
      },
      {
        title: 'Look at the hardest one first',
        text: 'Potatoes and carrots cook slowly. Zucchini and peppers are quick. Cut the hard ones smaller, or give them a head start.',
      },
      {
        title: 'Make a flat side',
        text: "Slice a thin piece off anything round, then lay it on that flat side. Now it can't roll away under the knife.",
      },
      {
        title: 'Slabs, sticks, cubes',
        text: 'Cut the vegetable into slabs of the same thickness. Lay the slabs flat and cut them into sticks. Turn the sticks and cut across. For roasting, about an inch is a good size.',
      },
      {
        title: 'Cook in the right order',
        text: 'If hard and soft vegetables share a pan, start the hard ones. Add the soft ones when a fork just begins to go into the first.',
      },
    ],
    tryIt: 'Roast potatoes cut in pieces of about an inch. They will all be done together.',
    question: 'Carrots and zucchini share a pan. What do you do?',
    answers: ['Start the carrots first', 'Put in both at once'],
    right: 0,
    because: 'Carrots are denser and need several minutes more.',
    recipes: ['beef-broccoli', 'minestrone'],
  },
  {
    id: 'hot-pan-first',
    topic: 'heat',
    title: 'Let the pan get hot first',
    why: 'Food sticks and steams in a cold pan. In a hot one it browns.',
    foods: ['Olive oil', 'Chicken breast'],
    steps: [
      {
        title: 'Heat the empty pan',
        text: 'Put it on medium for a minute or two. Hold your hand a few inches above it: you should feel steady warmth. A nonstick pan should not heat empty for long, so put the oil in at the start there.',
      },
      {
        title: 'Then add the oil',
        text: 'A tablespoon covers most pans. Tilt the pan so the oil runs over the whole bottom.',
      },
      {
        title: 'Wait until it shimmers',
        text: 'Cold oil is thick and slow. Hot oil runs like water and shows fine ripples. Or put in one small piece of food: it should sizzle at once.',
      },
      {
        title: 'Lay the food in away from you',
        text: 'Let the near end touch the pan first and lower the rest away from your body. If oil splashes, it splashes to the other side. Pat wet food dry first, because water makes oil spit.',
      },
      {
        title: 'If it smokes, take it off',
        text: 'Move the pan to a cold burner and let it cool for a minute. If the oil went dark or smells sharp, let it cool, wipe the pan and start again. Never put water in hot oil.',
      },
    ],
    tryIt: 'Listen when the food goes in. A sizzle means the pan was ready.',
    question: 'The oil starts to smoke. What now?',
    answers: ['Add the food quickly', 'Take the pan off the heat'],
    right: 1,
    because: 'Smoking oil tastes bitter and is on its way to burning.',
    recipes: ['chicken-stir-fry', 'lemon-salmon'],
  },
  {
    id: 'brown-is-flavor',
    topic: 'heat',
    title: 'Brown is flavor',
    why: 'The golden crust on meat, bread and mushrooms is where the taste is.',
    foods: ['Mushrooms', 'Ground beef'],
    steps: [
      {
        title: 'Pat the food dry',
        text: "Press a paper towel on all sides of meat, fish or tofu. Water has to boil off before anything can brown, and that takes time you don't want to give it.",
      },
      {
        title: 'Leave space between the pieces',
        text: "Keep about a finger's width around each one. In a crowded pan the steam can't get away, and the food boils in its own water.",
      },
      {
        title: 'Leave it alone',
        text: "Don't stir or push for about three minutes. Food browns where it touches the hot pan, and every move starts that over.",
      },
      {
        title: 'Turn it when it lets go',
        text: "Lift one edge and look. A brown crust comes loose by itself. If it still sticks, it isn't ready: give it another minute.",
      },
      {
        title: 'Cook in two rounds',
        text: "If it doesn't fit in one layer, cook half, put it on a clean plate, and cook the rest. At the end everything goes back in together to get hot.",
      },
    ],
    tryIt: "Fry mushrooms in one layer and don't stir for three minutes.",
    question: 'Your mushrooms are gray and wet. What went wrong?',
    answers: ['Too much in the pan', 'Not enough salt'],
    right: 0,
    because: 'They were steaming each other. Give them room and more heat.',
    recipes: ['mushroom-risotto', 'meat-sauce'],
  },
  {
    id: 'low-and-slow',
    topic: 'heat',
    title: 'When to turn it down',
    why: 'Most burned dinners were cooked on high for no reason.',
    foods: ['Bread', 'Cheddar'],
    steps: [
      {
        title: 'Know your three heats',
        text: 'High is for boiling water and for a quick sear. Medium is for nearly everything else. Low is for simmering, for eggs and for keeping food warm.',
      },
      {
        title: 'Turn it down when the outside is ahead',
        text: 'If the outside is brown and the middle still cold, lower the heat and give it more time. A lid helps the heat get into the middle.',
      },
      {
        title: 'Tell a simmer from a boil',
        text: 'A simmer has small bubbles here and there, for soups, stews and sauces. A boil has big ones everywhere, for pasta. Meat that boils hard gets tough.',
      },
      {
        title: 'Protect what burns fast',
        text: 'Garlic, butter and ground spices burn within a minute on high heat. Turn it down first, then add them and stir.',
      },
    ],
    tryIt: 'Make a grilled cheese on medium-low. It takes longer and melts all the way.',
    question: 'The bread is dark and the cheese is still hard. Next time?',
    answers: ['Lower heat, more time', 'Higher heat, less time'],
    right: 0,
    because: 'Lower heat gives the middle time to warm before the outside burns.',
    recipes: ['grilled-cheese', 'scrambled-eggs'],
  },
  {
    id: 'salt-as-you-go',
    topic: 'flavor',
    title: 'Salt a little, several times',
    why: 'Salt at the end sits on top. Salt along the way tastes like the food itself.',
    foods: ['Salt', 'Tomatoes'],
    steps: [
      {
        title: 'Pinch and sprinkle from up high',
        text: 'Take salt between your thumb and two fingers and let it fall from about ten inches above the food. It spreads evenly, so no bite is too salty.',
      },
      {
        title: 'Add a little with each new thing',
        text: 'A small pinch with the onions, one with the tomatoes, one with the broth. Each gets its own salt while it cooks.',
      },
      {
        title: 'Taste after each pinch',
        text: "Use a clean spoon every time, let it cool for a moment, then taste. If it tastes flat, add another small pinch. You can always add more, but you can't take it out.",
      },
      {
        title: 'Count what is salty already',
        text: 'Soy sauce, cheese, broth, olives and bacon bring a lot of salt. Add them first, taste, and only then decide.',
      },
      {
        title: "Fix it when it's too much",
        text: 'Add more of everything else, or something plain: potatoes, rice, beans, cream or water. A little lemon can hide a small mistake.',
      },
    ],
    tryIt: 'Taste your next soup three times: early, halfway and at the end.',
    question: "You're adding parmesan at the end. How much salt before that?",
    answers: ['Less than usual', 'As much as usual'],
    right: 0,
    because: 'Parmesan is salty, so it finishes the job.',
    recipes: ['tomato-soup', 'minestrone'],
  },
  {
    id: 'sour-wakes-it-up',
    topic: 'flavor',
    title: 'Flat? Try something sour',
    why: 'When food tastes dull but salty enough, it usually wants acid.',
    foods: ['Lemons', 'Limes'],
    steps: [
      {
        title: 'Test it on a spoon',
        text: 'Take out a spoonful and add two drops of lemon juice or vinegar. That way nothing can go wrong with the whole pot.',
      },
      {
        title: 'Taste both',
        text: 'Try the soup as it is, then the spoon with the lemon. If the second tastes brighter and fuller, acid is what was missing. If it only tastes sour, it needs salt.',
      },
      {
        title: 'Add it to the pot in small steps',
        text: 'Start with half a teaspoon for a pot for four. Stir, taste, and add more if you want it. It should taste fresh, not like lemon.',
      },
      {
        title: 'Do it at the very end',
        text: 'Turn off the heat first. Long cooking takes away the fresh taste of lemon juice. No lemon? Try vinegar, lime, or a spoon of yogurt.',
      },
    ],
    tryIt: 'Squeeze lemon over roasted vegetables just before you eat.',
    question: 'The soup has enough salt and still tastes dull.',
    answers: ['More salt', 'A little lemon juice'],
    right: 1,
    because: 'Acid makes the flavors that are there easier to taste.',
    recipes: ['lentil-soup', 'greek-salad'],
  },
  {
    id: 'garlic-timing',
    topic: 'flavor',
    title: 'Garlic goes in late',
    why: 'Garlic burns in under a minute, and burned garlic makes a whole dish bitter.',
    foods: ['Garlic', 'Onions'],
    steps: [
      {
        title: 'Cook the onions first',
        text: 'Give them about five minutes over medium heat. They go from white and firm to soft and see-through. Garlic would be burned by then.',
      },
      {
        title: 'Make room and turn it down',
        text: 'Push the onions to one side and lower the heat. Put the chopped garlic in the free space, with a few drops of oil if the pan looks dry.',
      },
      {
        title: 'Stir for 30 seconds',
        text: "Keep it moving. It's ready when you can smell it and it's still pale. Finely chopped garlic is faster than slices.",
      },
      {
        title: 'Add something wet right away',
        text: 'Tomatoes, broth or a splash of water cool the pan and stop the garlic from getting darker. Have it open and beside you before the garlic goes in.',
      },
      {
        title: 'Check the color',
        text: 'Pale gold is sweet. Dark brown is bitter, and nothing covers that up. If it burned, take it out and start again with new garlic. It costs a minute and saves the dish.',
      },
    ],
    tryIt: 'Smell for it. When the garlic smells good, the next thing goes in.',
    question: 'Onions and garlic: which first?',
    answers: ['Garlic', 'Onions'],
    right: 1,
    because: 'Onions need about five minutes. Garlic needs half of one.',
    recipes: ['tomato-pasta', 'shakshuka'],
  },
  {
    id: 'dried-and-fresh-herbs',
    topic: 'flavor',
    title: 'Dried herbs early, fresh ones late',
    why: 'The same plant behaves in two different ways.',
    foods: ['Basil', 'Parsley'],
    steps: [
      {
        title: 'Put dried herbs in early',
        text: 'Add them with the onions or the liquid. They need at least ten minutes and some moisture to get soft. Rub them between your fingers as they fall, to wake up the smell.',
      },
      {
        title: 'Let woody herbs cook along',
        text: 'Rosemary, thyme and bay leaves are tough enough for a long simmer. Put in whole stems, and take out the stems and bay leaves before you eat.',
      },
      {
        title: 'Add soft herbs at the end',
        text: 'Tear basil, parsley or cilantro over the food when the heat is off. Heat turns them dark and takes their smell away.',
      },
      {
        title: 'Swap one for three',
        text: 'One teaspoon of dried herbs does the work of about one tablespoon of fresh, which is three teaspoons. Start with less, because dried herbs differ a lot in strength.',
      },
    ],
    tryIt: "Smell your dried herbs. No smell means no taste, so it's time for a new jar.",
    question: 'When does fresh basil go into the sauce?',
    answers: ['With the onions', 'Right before eating'],
    right: 1,
    because: 'Heat turns basil dark and takes most of its smell.',
    recipes: ['tomato-pasta', 'tomato-soup'],
  },
  {
    id: 'clean-hands-and-boards',
    topic: 'safe',
    title: 'Keep raw meat to itself',
    why: 'Germs travel on hands, boards and knives, not through the air.',
    foods: ['Chicken breast', 'Lettuce'],
    steps: [
      {
        title: 'Cut raw meat last',
        text: 'Start with salad, bread and everything you eat raw. Then do the meat. If you have two boards, keep one just for meat and fish.',
      },
      {
        title: "Don't rinse raw chicken",
        text: 'The water splashes germs onto the sink, the counter and you. Take it out of the package, pat it dry with a paper towel and throw the towel away.',
      },
      {
        title: 'Wash your hands for 20 seconds',
        text: 'Use soap and running water after touching raw meat, fish or eggs. Rub the backs, between the fingers and under the nails. Do it before you touch the oil bottle or your phone.',
      },
      {
        title: 'Wash the board and the knife',
        text: "Use hot, soapy water, then rinse and let them dry. Wipe the counter and the faucet as well. Throw out a board with deep grooves that you can't get clean.",
      },
      {
        title: 'Use a clean plate for cooked food',
        text: "The plate that held raw meat is full of raw juice. Put a second one beside the stove before you start, so you don't reach for the wrong one.",
      },
    ],
    tryIt: "Give raw meat its own plate, and a clean one for when it's cooked.",
    question: 'Should you rinse raw chicken?',
    answers: ['Yes, it washes germs off', 'No, cooking kills them'],
    right: 1,
    because: 'Rinsing spreads germs. Cooking to 165°F (74°C) takes care of them.',
    recipes: ['chicken-soup', 'roast-chicken'],
  },
  {
    id: 'use-a-thermometer',
    topic: 'safe',
    title: 'Know when meat is done',
    why: "Color can fool you. A thermometer can't.",
    foods: ['Salmon', 'Steak'],
    steps: [
      {
        title: 'Find the thickest part',
        text: 'Push the tip into the middle of the thickest part. Stay away from bone and from the pan, because both read hotter than the meat. For a thin piece or a burger, go in from the side.',
      },
      {
        title: 'Chicken and turkey: 165°F (74°C)',
        text: 'That goes for every part, whole or ground. In a whole bird, check the inside of the thigh and the thickest part of the breast.',
      },
      {
        title: 'Ground beef, pork and lamb: 160°F (71°C)',
        text: "Grinding spreads germs from the outside all the way through, so a burger needs more heat than a steak. The color inside doesn't tell you.",
      },
      {
        title: 'Steaks, chops, roasts and fish: 145°F (63°C)',
        text: 'Let steaks, chops and roasts rest for at least three minutes afterward. That is part of making them safe. Fish can go straight to the plate.',
      },
      {
        title: 'Measure twice',
        text: "Wait until the number stops moving, then try a second spot. The lower number counts. This chicken isn't done yet. Wash the tip with soapy water after each use.",
      },
    ],
    tryIt: 'Measure chicken in two spots. The lower number counts.',
    question: 'A burger needs more heat than a steak. Why?',
    answers: ['Grinding mixes the outside in', 'Burgers are thicker'],
    right: 0,
    because: 'Germs live on the surface. Grinding spreads them through the middle.',
    recipes: ['roast-chicken', 'lemon-salmon'],
  },
  {
    id: 'cool-it-fast',
    topic: 'safe',
    title: 'Leftovers: two hours, four days',
    why: 'Two numbers cover nearly every question about leftovers.',
    foods: ['Rice', 'Broth'],
    steps: [
      {
        title: 'Two hours, then the refrigerator',
        text: "Germs grow fastest between warm and cool. Put food away within two hours of cooking, or within one hour when it's hotter than 90°F (32°C). It can go in while it's still warm.",
      },
      {
        title: 'Use shallow boxes',
        text: 'A deep pot stays warm in the middle for hours. Spread soup, rice or stew over boxes about two inches deep, and leave some space between them so the cold air gets around.',
      },
      {
        title: 'Write the date on it',
        text: "Most leftovers are good for three to four days. A piece of tape and a pen are enough. Smell and looks won't tell you whether food is safe.",
      },
      {
        title: "Freeze what you won't eat in time",
        text: 'Do it on the first or second day, not on the last. It keeps its taste for about three months.',
      },
      {
        title: 'Heat it until it steams',
        text: 'Reheat to 165°F (74°C). Stir halfway, above all in the microwave, which leaves cold spots. Bring soups and sauces to a real boil.',
      },
    ],
    tryIt: "Write today's date on the container.",
    question: 'Pizza stood out all night. Eat it?',
    answers: ['No', 'Yes, if you heat it well'],
    right: 0,
    because: "Some germs leave toxins behind that heating doesn't remove.",
    recipes: ['fried-rice', 'chili'],
  },
  {
    id: 'thaw-safely',
    topic: 'safe',
    title: 'Three safe ways to thaw',
    why: 'On the counter, the outside gets warm while the middle is still ice.',
    foods: ['Shrimp', 'Ground beef'],
    steps: [
      {
        title: 'In the refrigerator',
        text: 'This is the easiest way. Put the package on a plate on the lowest shelf, so nothing drips on other food. Count on a day for about five pounds. A pack of ground beef takes a night.',
      },
      {
        title: 'In cold water',
        text: 'Close it in a leakproof bag and push it under cold water. Change the water every 30 minutes. A pound takes about an hour. Then cook it right away.',
      },
      {
        title: 'In the microwave',
        text: 'Use the defrost setting and turn the food halfway. The edges start to cook, so it has to go straight into the pan afterward.',
      },
      {
        title: 'Or cook it from frozen',
        text: 'That is safe too. It takes about half as long again: 30 minutes become 45. Check with a thermometer. Not in a slow cooker, though, because it warms up too slowly.',
      },
      {
        title: 'Never on the counter',
        text: 'The outside gets warm enough for germs while the middle is still ice. Hot water does the same.',
      },
    ],
    tryIt: "Move tomorrow's dinner from the freezer to the refrigerator tonight.",
    question: 'Dinner is in an hour and the shrimp are frozen.',
    answers: ['Leave them on the counter', 'Put the bag in cold water'],
    right: 1,
    because: 'Cold water thaws small things in under an hour, and they stay cold.',
    recipes: ['meat-sauce', 'tacos'],
  },
  {
    id: 'better-pasta',
    topic: 'staples',
    title: 'Pasta that tastes of something',
    why: "Pasta has one chance to take in salt, and that's in the water.",
    foods: ['Spaghetti', 'Parmesan'],
    steps: [
      {
        title: 'Salt a big pot of water',
        text: 'Use about four quarts of water and a tablespoon of salt for a pound of pasta. Wait for a real boil with big bubbles before the pasta goes in.',
      },
      {
        title: 'Stir in the first minute',
        text: "That is when it sticks together. Stir again now and then. You don't need oil in the water: it floats on top, and later the sauce slides off.",
      },
      {
        title: 'Taste it two minutes early',
        text: "Bite a piece in half. A thin pale dot in the middle means it has a little bite left. That's the moment, because it cooks on in the sauce.",
      },
      {
        title: 'Save a cup of the water',
        text: "Dip a cup in just before you drain. The cloudy water is full of starch, which holds sauce and pasta together. Don't rinse the pasta.",
      },
      {
        title: 'Finish it in the sauce',
        text: 'Put the pasta into the hot sauce with a splash of the water and stir for a minute. Add more water if it looks dry. It should be shiny, and nothing should be left at the bottom.',
      },
    ],
    tryIt: "Don't rinse the pasta. The starch is what holds the sauce.",
    question: "The sauce won't stick. What helps?",
    answers: ['Olive oil on the pasta', 'A splash of pasta water'],
    right: 1,
    because: 'Its starch binds sauce to pasta. Oil makes it slide off.',
    recipes: ['tomato-pasta', 'mac-and-cheese'],
  },
  {
    id: 'fluffy-rice',
    topic: 'staples',
    title: "Rice that isn't sticky",
    why: "It's mostly about leaving it alone.",
    foods: ['Rice', 'Soy sauce'],
    steps: [
      {
        title: 'Rinse it until the water is nearly clear',
        text: 'Cover the rice with cold water, swirl it with your hand and pour the water off. Do it three or four times. That washes off the loose starch that makes grains stick.',
      },
      {
        title: 'Measure the water',
        text: 'Use 1 1/2 to 2 cups of water for each cup of long-grain white rice, and a pinch of salt. The package knows best. Brown rice needs more water and more time.',
      },
      {
        title: 'Boil, cover, turn it down',
        text: 'Bring it to a boil without a lid and stir once. Then put the lid on and turn the heat as low as it goes.',
      },
      {
        title: 'Keep the lid on',
        text: "Leave it for about 15 minutes. The steam does the work, and every look lets it out. Don't stir either: that makes it sticky.",
      },
      {
        title: 'Rest it, then fluff it',
        text: 'Take the pot off the heat and wait ten minutes with the lid on. Then loosen the grains with a fork, from the edge to the middle.',
      },
    ],
    tryIt: 'Cook double and cool the rest quickly. Cold rice makes the best fried rice.',
    question: 'Why do you rinse it?',
    answers: ['To wash off loose starch', 'So it cooks faster'],
    right: 0,
    because: 'Loose starch is what glues the grains together.',
    recipes: ['fried-rice', 'rice-and-beans'],
  },
  {
    id: 'soft-eggs',
    topic: 'staples',
    title: 'Scrambled eggs, still soft',
    why: 'Eggs keep cooking after you stop.',
    foods: ['Eggs', 'Butter'],
    steps: [
      {
        title: 'Beat them well',
        text: 'Crack the eggs into a bowl, add a pinch of salt and beat until you see no more streaks of white. Two eggs for each person is a good start.',
      },
      {
        title: 'Melt butter until it foams',
        text: "Medium-low heat, about a teaspoon for two eggs. Foam means it's ready. If it turns brown, the pan is too hot: take it off for a minute.",
      },
      {
        title: 'Push slowly toward the middle',
        text: 'Pour in the eggs and wait until the edge sets. Push it to the middle with a spatula and let the runny part flow into the gap. Go around the pan like that.',
      },
      {
        title: "Stop while they're still shiny",
        text: 'Take the pan off when they look a little wet but no longer runny. The heat in them does the rest. Dry eggs were on for half a minute too long.',
      },
      {
        title: 'Eat them right away',
        text: 'Put them on a plate at once, because they go on cooking in the hot pan. Have the toast ready first. Pepper, chives or cheese go on now.',
      },
    ],
    tryIt: 'For anyone pregnant, very young, older or often ill, cook eggs until they are firm.',
    question: 'When do you take the pan off the heat?',
    answers: ['When they look just underdone', 'When they look dry'],
    right: 0,
    because: 'The heat already in them does the rest.',
    recipes: ['scrambled-eggs', 'spinach-omelette'],
  },
  {
    id: 'roast-anything',
    topic: 'staples',
    title: 'Roast almost any vegetable',
    why: 'One method, dozens of side dishes, very little work.',
    foods: ['Broccoli', 'Sweet potatoes'],
    steps: [
      {
        title: 'Heat the oven to 425°F (220°C)',
        text: 'Give it 10 to 15 minutes to get really hot. In a cool oven, vegetables go soft before they brown.',
      },
      {
        title: 'Toss them with oil and salt',
        text: "Cut everything to about the same size. Use about a tablespoon of oil for a tray and mix with your hands until every piece shines. If oil collects at the bottom, it's too much.",
      },
      {
        title: 'Spread them out',
        text: 'One layer, with the cut sides down and a little space around each piece. Use two trays if they touch. Crowded vegetables steam.',
      },
      {
        title: 'Turn them once',
        text: 'Broccoli takes about 20 minutes in all, potatoes about 35. Turn the pieces halfway, when the underside is brown.',
      },
      {
        title: 'Look for brown edges',
        text: "They're done when the edges are brown and a fork goes in easily. Still pale? Give them five more minutes. Add lemon, cheese or herbs after the oven, not before.",
      },
    ],
    tryIt: 'Roast whatever has to go this week. It nearly always works.',
    question: 'They came out soft and pale. Next time?',
    answers: ['More space on the pan', 'More oil'],
    right: 0,
    because: 'Crowded vegetables steam. Space lets them brown.',
    recipes: ['baked-potato', 'carrot-soup'],
  },
  {
    id: 'soup-from-anything',
    topic: 'staples',
    title: 'Soup from what you have',
    why: 'It is the kindest thing you can do for tired vegetables.',
    foods: ['Carrots', 'Celery'],
    steps: [
      {
        title: 'Soften an onion',
        text: "Chop it and cook it in a spoonful of butter or oil for about five minutes, until it's soft but not brown. Garlic goes in for the last half minute.",
      },
      {
        title: 'Add the vegetables, hard ones first',
        text: 'Use about four cups, chopped. Carrots, potatoes and celery go in now. Zucchini, peas and spinach go in for the last five minutes.',
      },
      {
        title: "Pour in broth until they're just covered",
        text: 'No more than that. You can always thin a soup, but thickening one is harder. Water with a pinch of salt works too.',
      },
      {
        title: 'Simmer until a fork goes through',
        text: 'That takes 15 to 25 minutes, with small bubbles and the lid half on. Test the hardest vegetable, not the softest.',
      },
      {
        title: "Blend it or don't",
        text: 'Mash it, blend it or leave it chunky. Let it cool a little before it goes into a blender, and fill that only halfway, because steam pushes the lid off. Taste for salt and lemon at the end.',
      },
    ],
    tryIt: 'Look in your refrigerator for three vegetables that have to go.',
    question: 'How much broth goes in?',
    answers: ['Just enough to cover', 'Twice as much as vegetables'],
    right: 0,
    because: 'You can always thin a soup. Thickening one is harder.',
    recipes: ['carrot-soup', 'minestrone'],
  },
  {
    id: 'thicken-a-sauce',
    topic: 'staples',
    title: 'Fix a thin sauce',
    why: 'Three ways, and one of them needs nothing at all.',
    foods: ['Cornstarch', 'Milk'],
    steps: [
      {
        title: 'First way: let it simmer',
        text: 'Take off the lid and wait. Water leaves as steam, the flavor stays. It takes five to ten minutes and nothing else. Salt late, because the taste gets stronger.',
      },
      {
        title: 'Second way: mix cornstarch with cold water',
        text: "Stir a teaspoon into a tablespoon of cold water until it's smooth. That's enough for about a cup of sauce. Put in dry, it turns into lumps.",
      },
      {
        title: 'Stir it into the bubbling sauce',
        text: "Pour it in slowly while you stir, and let it bubble for a minute. It only thickens when it's hot. Wait for that before you add more.",
      },
      {
        title: 'Third way: butter and flour',
        text: 'Melt a tablespoon of butter, stir in a tablespoon of flour and cook it for a minute. Add a cup of milk or broth bit by bit, and stir each bit smooth before the next.',
      },
      {
        title: 'Test it on a spoon',
        text: 'Dip in a spoon, let the sauce cool for a moment, and draw a clean finger across its back. If the line stays, the sauce is thick enough. It gets a little thicker on the plate.',
      },
    ],
    tryIt: 'Always mix cornstarch with cold water first. Dry, it turns into lumps.',
    question: 'What does a sauce need after cornstarch goes in?',
    answers: ['To simmer for a minute', 'To cool down'],
    right: 0,
    because: 'It only thickens once it is bubbling hot.',
    recipes: ['mac-and-cheese', 'beef-broccoli'],
  },
  {
    id: 'clean-the-pan-with-sauce',
    topic: 'flavor',
    title: 'Turn a dirty pan into a sauce',
    why: 'Those brown bits on the bottom are the best part of dinner.',
    foods: ['Broth', 'Mustard'],
    steps: [
      {
        title: 'Take out the meat, pour off the fat',
        text: 'Put the meat on a clean plate to rest. Pour most of the fat into a cup or can and leave about a spoonful. Let it cool and put it in the trash, not down the sink.',
      },
      {
        title: 'Pour in half a cup of liquid',
        text: 'Broth, wine or water all work. The pan should still be hot, so it hisses and steams. Stand back a little, and take the pan off the flame first if you use wine.',
      },
      {
        title: 'Scrape up the brown bits',
        text: 'Rub a wooden spoon over the whole bottom. The brown bits melt into the liquid, and that is where the taste is. If they are black, wash the pan instead.',
      },
      {
        title: 'Boil it down by half',
        text: 'Let it bubble for two or three minutes. It gets darker, thicker and stronger. Taste it now, because salt gets stronger too.',
      },
      {
        title: 'Finish with butter or mustard',
        text: 'Take the pan off the heat and stir in a spoonful. It makes the sauce shiny and a little thick. Add the juice that ran out of the meat, and pour it over.',
      },
    ],
    tryIt: "Do it once after frying chicken. You'll never wash those bits away again.",
    question: 'The bits are black, not brown. Sauce?',
    answers: ['Yes, more flavor', 'No, wash the pan'],
    right: 1,
    because: 'Brown is sweet and savory. Black is just burned.',
    recipes: ['roast-chicken', 'beef-broccoli'],
  },
  {
    id: 'let-meat-rest',
    topic: 'heat',
    title: 'Let it rest',
    why: 'Cut it too early and the juice ends up on the board.',
    foods: ['Steak', 'Chicken breast'],
    steps: [
      {
        title: 'Take it off the heat',
        text: 'Check that it is done with a thermometer, then move it to a clean board or plate. Never use the plate the raw meat was on.',
      },
      {
        title: 'Wait five minutes, or fifteen',
        text: 'A chop or a steak needs about five minutes, a whole chicken about fifteen. The juice thickens a little while it waits, and then it stays in the meat when you cut.',
      },
      {
        title: 'Cover it loosely',
        text: 'Lay foil on top like a tent, open at the sides. Wrapped tightly, the meat steams and the crust goes soft.',
      },
      {
        title: 'Slice across the lines',
        text: 'Look for the thin lines that run through the meat. Turn the board until they go from side to side, and cut straight across them. Short fibers feel tender, long ones feel chewy.',
      },
    ],
    tryIt: 'Use the wait to make the sauce or dress the salad.',
    question: 'Which way do you slice?',
    answers: ['Along the lines', 'Across the lines'],
    right: 1,
    because: 'That leaves short fibers, so each bite falls apart more easily.',
    recipes: ['roast-chicken', 'beef-broccoli'],
  },
  {
    id: 'measure-flour',
    topic: 'staples',
    title: 'Measure flour the light way',
    why: 'A packed cup can hold a quarter more flour, and that makes dry pancakes.',
    foods: ['Flour', 'Sugar'],
    steps: [
      {
        title: 'Loosen the flour',
        text: "Flour packs down in its bag. Stir it a few times with a spoon until it's light.",
      },
      {
        title: 'Spoon it into the cup',
        text: "Fill the cup spoon by spoon until it's heaped. Don't scoop with the cup itself: that presses the flour together, and you get up to a quarter more.",
      },
      {
        title: 'Level it with a straight edge',
        text: "Slide the back of a knife across the top, over the bag. Don't tap or shake the cup, because then the flour sinks.",
      },
      {
        title: 'Or weigh it',
        text: "Put the bowl on a scale, set it to zero and add flour. One cup of all-purpose flour is about 120 to 125 grams. It's quicker, and there's no cup to wash.",
      },
      {
        title: 'Stop stirring early',
        text: 'Mix pancake or muffin batter only until you see no more dry flour. A few lumps are fine and disappear in the oven or pan. Too much stirring makes it tough.',
      },
    ],
    tryIt: "Stop stirring batter when the flour is gone. Lumps are fine, tough pancakes aren't.",
    question: 'What does too much stirring do to batter?',
    answers: ['Makes it tough', 'Makes it fluffy'],
    right: 0,
    because: 'Stirring wakes up the gluten that makes bread chewy.',
    recipes: ['banana-pancakes', 'banana-bread'],
  },
  {
    id: 'store-vegetables',
    topic: 'safe',
    title: 'Make vegetables last',
    why: 'Where you put them can double how long they keep.',
    foods: ['Spinach', 'Tomatoes'],
    steps: [
      {
        title: 'Greens: dry, in the drawer',
        text: "Put a paper towel in the box or bag with spinach, lettuce or herbs. It catches the damp that makes leaves slimy. Change it when it's wet, and wash greens only just before you eat them.",
      },
      {
        title: 'Potatoes and onions: dark, and apart',
        text: 'Both like a cool, dark place with air, such as a basket in a cupboard. Keep them away from each other, because together they sprout and spoil sooner.',
      },
      {
        title: 'Tomatoes and bananas: on the counter',
        text: "Cold stops them from ripening and dulls the taste. Once they're ripe, the refrigerator gives you a few more days. A banana's skin goes dark there, but the inside is fine.",
      },
      {
        title: 'Herbs: in a glass of water',
        text: 'Cut a little off the stems and stand them in an inch of water. Parsley and cilantro go in the refrigerator with a loose bag on top. Basil stays on the counter, because cold turns it black.',
      },
      {
        title: 'Set the refrigerator to 40°F (4°C) or colder',
        text: 'Put a cheap thermometer on the middle shelf and look the next morning. The door is the warmest place, so keep milk and eggs on a shelf.',
      },
    ],
    tryIt: 'Move your onions away from your potatoes today.',
    question: 'Why keep onions and potatoes apart?',
    answers: ['Together they spoil sooner', 'They look alike'],
    right: 0,
    because: 'Each gives off gas and moisture that hurries the other along.',
    recipes: ['baked-potato', 'spinach-omelette'],
  },
  {
    id: 'freeze-well',
    topic: 'safe',
    title: 'Freeze it before you lose it',
    why: 'Freezing stops the clock. You only have to be a day early.',
    foods: ['Bread', 'Bananas'],
    steps: [
      {
        title: "Freeze it while it's good",
        text: "Freezing keeps food as it is on that day. It doesn't make old food fresh again. If you know on Tuesday that you won't eat it, freeze it on Tuesday.",
      },
      {
        title: 'Press out the air and lay it flat',
        text: 'Fill bags with one meal each, push the air out with your hand and close them. Flat bags freeze faster, thaw faster and stack like books. Leave an inch of space for soup in a box, because it expands.',
      },
      {
        title: 'Freeze small things on a tray first',
        text: "Spread berries or banana slices so they don't touch, and freeze them for two hours. Then put them in a bag. They stay loose, and you can take out a handful.",
      },
      {
        title: 'Leave out what turns to mush',
        text: 'Lettuce, cucumber and raw potatoes hold a lot of water. Ice breaks them apart, and they come out soft. Cooked and mashed, potatoes freeze well.',
      },
      {
        title: 'Name it and date it',
        text: 'Everything looks alike after a month. Write what it is and when you froze it, and put new things behind old ones.',
      },
    ],
    tryIt: 'Slice a loaf of bread and freeze half. Toast it straight from the freezer.',
    question: 'Which one freezes badly?',
    answers: ['Cucumber', 'Bread'],
    right: 0,
    because: "It's mostly water, and ice breaks it apart.",
    recipes: ['banana-bread', 'french-toast'],
  },
  {
    id: 'balance-a-plate',
    topic: 'free',
    title: 'Build a meal without a recipe',
    why: 'Four parts make nearly any dinner work.',
    foods: ['Black beans', 'Avocados'],
    steps: [
      {
        title: 'Start with something filling',
        text: 'Rice, pasta, potatoes, bread or tortillas. Pick what is open or already cooked. This is usually what takes longest, so start it first.',
      },
      {
        title: 'Add something with protein',
        text: "Eggs, beans, chicken, fish, tofu or lentils. Canned beans and eggs are the fastest: they're ready in under ten minutes.",
      },
      {
        title: 'Add something colorful',
        text: 'Any vegetable, raw or cooked. Use the one that has to go first. Frozen peas and spinach count too.',
      },
      {
        title: 'Finish with something loud',
        text: 'Cheese, salsa, lime, fresh herbs, nuts, pickles or hot sauce. A small amount is enough. This is what makes plain food taste like a dish.',
      },
      {
        title: 'Put it together',
        text: "Rice, black beans, peppers and avocado, with lime on top: that is dinner. If it tastes dull, it's nearly always the loud part that is missing.",
      },
    ],
    tryIt: 'Fill the four parts from your kitchen without buying anything.',
    question: "Rice, beans and peppers taste plain. What's missing?",
    answers: ['Something loud on top', 'More rice'],
    right: 0,
    because: 'Lime, salsa or cheese turns a pile of food into a dish.',
    recipes: ['rice-and-beans', 'tacos'],
  },
  {
    id: 'swap-with-sense',
    topic: 'free',
    title: 'Swap an ingredient',
    why: 'Ask what it does in the dish, not what it is.',
    foods: ['Yogurt', 'Lemons'],
    steps: [
      {
        title: 'Ask what it does',
        text: "Is it there to be sour, creamy or crunchy, or does it hold the dish together? Look for something that does the same job, even if it's a very different food.",
      },
      {
        title: 'Sour for sour',
        text: 'No lemon? Use lime, or vinegar. Vinegar is sharper, so start with half and taste.',
      },
      {
        title: 'Creamy for creamy',
        text: 'Yogurt works for sour cream, one for one. In hot food, take the pot off the heat before you stir it in, or it splits into lumps.',
      },
      {
        title: 'Crunchy for crunchy',
        text: 'Celery, bell pepper, carrot and cucumber stand in for each other in salads. In a soup, add quick ones later than slow ones.',
      },
      {
        title: 'Careful when you bake',
        text: 'Eggs, flour and baking powder build the cake, so keep to the recipe there. Nuts, spices, berries and chocolate are decoration, and you can swap those freely.',
      },
    ],
    tryIt: 'Open a recipe here. Missing food shows what you could use instead.',
    question: 'Where are swaps the riskiest?',
    answers: ['In soup', 'In a cake'],
    right: 1,
    because: 'Soup forgives. A cake is held up by exact amounts.',
    recipes: ['frittata', 'quesadilla'],
  },
  {
    id: 'use-it-up',
    topic: 'free',
    title: 'Four dishes that eat leftovers',
    why: 'Keep these in your head and very little gets thrown away.',
    foods: ['Eggs', 'Tortillas'],
    steps: [
      {
        title: 'Frittata',
        text: 'Warm up two cups of cooked vegetables in a pan that can go in the oven. Pour over six beaten eggs with a handful of cheese. Cook it on low until the edge sets, then bake it at 375°F (190°C) for about ten minutes, until the middle is firm.',
      },
      {
        title: 'Fried rice',
        text: 'Get a pan very hot and fry chopped vegetables for a few minutes. Add cold rice and press out the lumps. Push it aside, scramble an egg in the gap, and mix it all with soy sauce.',
      },
      {
        title: 'Quesadilla',
        text: 'Put cheese on half a tortilla, then a thin layer of anything cooked, then a little more cheese. Fold it and cook it on medium, two to three minutes on each side. The cheese is the glue.',
      },
      {
        title: 'Soup',
        text: "Everything too soft for a salad goes here: tomatoes, carrots, celery, spinach. Cover it with broth and simmer until it's tender. Soft is fine. Moldy or slimy is not.",
      },
      {
        title: 'Choose by date',
        text: "Look at what has the nearest date, then pick the dish it fits. Leftovers that have been in the refrigerator for more than four days don't go in any of them.",
      },
    ],
    tryIt: 'Pick the food with the nearest date and put it in one of the four.',
    question: 'You have half a pepper, two eggs and some cheddar.',
    answers: ['A frittata', 'Nothing to eat'],
    right: 0,
    because: 'Vegetables, eggs and cheese are all it takes.',
    recipes: ['frittata', 'fried-rice'],
  },
  {
    id: 'plan-three-dinners',
    topic: 'free',
    title: 'Plan three dinners, not seven',
    why: 'A full plan falls apart by Wednesday. Three dinners leave room for life.',
    foods: ['Salmon', 'Lentils'],
    steps: [
      {
        title: 'Look at what has to go',
        text: 'Open the refrigerator before you open a recipe. Write down the three foods with the nearest dates. They decide what you cook.',
      },
      {
        title: 'Pick meals that share something',
        text: 'A bunch of parsley is too much for one dinner and just right for three. The same goes for half a cabbage, a tub of yogurt or a pack of tortillas.',
      },
      {
        title: 'Fresh first, sturdy last',
        text: 'Cook fresh fish within a day or two, then greens and ground meat. Beans, pasta, eggs and frozen food can wait until the end of the week.',
      },
      {
        title: 'Keep one easy dinner in reserve',
        text: 'A box of soup in the freezer, or pasta and a jar of sauce. On the day when it all goes wrong, you eat that, and the plan moves by a day.',
      },
      {
        title: 'Buy only what is missing',
        text: "Go through the three dinners and write down what you don't have. Leave the other evenings open for leftovers. That's how nothing gets thrown away.",
      },
    ],
    tryIt: 'Put three dinners in your week and let the list write itself.',
    question: 'Which do you cook first: salmon or lentil soup?',
    answers: ['Salmon', 'Lentil soup'],
    right: 0,
    because: 'Fresh fish keeps a day or two. Lentils keep for months.',
    recipes: ['lemon-salmon', 'lentil-soup'],
  },
];
