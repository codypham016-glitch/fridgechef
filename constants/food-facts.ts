/**
 * What foods are good for. Every line was checked against its source on December 26, 2026, and says no
 * more than the source does: read it again before changing a number. `evidence` tells people how sure it
 * is. Never write that a food cures, treats or prevents something, and never promise a lower weight.
 */
const WARFARIN =
  'If you take warfarin, ask your doctor before you eat more or fewer leafy greens. Their vitamin K changes how it works.';

export const factTopics = {
  heart: {
    label: 'Heart',
    title: 'Good for your heart',
    about: 'Fiber, fish and unsaturated fats do the most here.',
  },
  pressure: {
    label: 'Blood pressure',
    title: 'Good for your blood pressure',
    about: 'Potassium helps, and vegetables, beans and fruit are full of it.',
    care: 'With kidney disease, or medicine that raises potassium, ask your doctor before eating more of it.',
  },
  bones: {
    label: 'Bones',
    title: 'Good for your bones',
    about: 'Bones are built from calcium, and vitamin D helps you take it in.',
  },
  eyes: {
    label: 'Eyes',
    title: 'Good for your eyes',
    about: 'Orange vegetables, dark leaves and egg yolks have what eyes are made with.',
    care: WARFARIN,
  },
  muscles: {
    label: 'Muscles',
    title: 'Good for your muscles',
    about: 'Protein repairs and builds muscle, best with some at every meal.',
  },
  energy: {
    label: 'Energy',
    title: 'Good for lasting energy',
    about: 'Iron, B12 and magnesium keep things running, and fiber keeps you full.',
  },
  digestion: {
    label: 'Digestion',
    title: 'Good for your digestion',
    about: 'Fiber and live cultures look after your gut.',
  },
  immunity: {
    label: 'Immune system',
    title: 'Good for your immune system',
    about: "Vitamin C is part of your defenses. It won't stop you from catching a cold.",
  },
  brain: {
    label: 'Brain',
    title: 'Good for your brain',
    about: 'This research is younger than the rest, but it points to leaves, berries and eggs.',
    care: WARFARIN,
  },
} as const satisfies Record<string, { label: string; title: string; about: string; care?: string }>;
export type FactTopic = keyof typeof factTopics;

/** How sure it is, in words people know. */
export const evidenceLabels = {
  official: 'Well established',
  trials: 'Tested in trials',
  linked: 'Seen in large studies',
  early: 'Early research',
} as const;
export type Evidence = keyof typeof evidenceLabels;

type Source = { name: string; url: string };
const pubmed = (name: string, id: number): Source => ({
  name,
  url: `https://pubmed.ncbi.nlm.nih.gov/${id}/`,
});
const nih = (nutrient: string, page: string): Source => ({
  name: `National Institutes of Health, ${nutrient}`,
  url: `https://ods.od.nih.gov/factsheets/${page}/`,
});

const vitaminC: Source = {
  name: 'MedlinePlus, Vitamin C',
  url: 'https://medlineplus.gov/ency/article/002404.htm',
};
const potassium = nih('Potassium', 'Potassium-HealthProfessional');
const calcium = nih('Calcium', 'Calcium-HealthProfessional');
const vitaminD = nih('Vitamin D', 'VitaminD-HealthProfessional');
const vitaminA = nih('Vitamin A', 'VitaminA-HealthProfessional');
const iron = nih('Iron', 'Iron-HealthProfessional');
const fiber = pubmed('The Lancet, 2019', 30638909);
const evenProtein = pubmed('The Journal of Nutrition, 2014', 24477298);
const kiwiTrial = pubmed('American Journal of Gastroenterology, 2021', 34074830);

export type FoodFact = {
  id: string;
  topic: FactTopic;
  /** As the grocery list calls it, so it has a drawing and is found in the kitchen. */
  food: string;
  /** Other foods the same is true of. */
  also?: readonly string[];
  text: string;
  evidence: Evidence;
  source: Source;
};

export const foodFacts: readonly FoodFact[] = [
  {
    id: 'oats-heart',
    topic: 'heart',
    food: 'Oats',
    text: 'Oats have a soluble fiber that lowers cholesterol. 3 grams of it a day, in a diet low in saturated fat, may reduce the risk of heart disease.',
    evidence: 'official',
    source: {
      name: 'US Food and Drug Administration, 21 CFR 101.81',
      url: 'https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-101/subpart-E/section-101.81',
    },
  },
  {
    id: 'salmon-heart',
    topic: 'heart',
    food: 'Salmon',
    also: ['Sardines', 'Trout', 'Mackerel'],
    text: 'The American Heart Association suggests fish twice a week, above all kinds rich in omega-3 like this one. Bake it or pan-cook it, but skip the deep fryer.',
    evidence: 'official',
    source: {
      name: 'American Heart Association, 2018',
      url: 'https://professional.heart.org/en/science-news/seafood-long-chain-n3-polyunsaturated-fatty-acids-and-cardiovascular-disease',
    },
  },
  {
    id: 'beans-heart',
    topic: 'heart',
    food: 'Black beans',
    also: [
      'Kidney beans',
      'Cannellini beans',
      'White beans',
      'Pinto beans',
      'Chickpeas',
      'Lentils',
    ],
    text: 'Beans, chickpeas and lentils lowered LDL, the "bad" cholesterol, across 26 trials. About one serving a day did it.',
    evidence: 'trials',
    source: pubmed('Canadian Medical Association Journal, 2014', 24710915),
  },
  {
    id: 'walnuts-heart',
    topic: 'heart',
    food: 'Walnuts',
    text: 'People given walnuts in trials ended up with a little less LDL cholesterol than people who ate none, and their weight stayed the same.',
    evidence: 'trials',
    source: pubmed('American Journal of Clinical Nutrition, 2018', 29931130),
  },
  {
    id: 'olive-oil-heart',
    topic: 'heart',
    food: 'Olive oil',
    text: 'In a large Spanish trial, people at high risk who ate Mediterranean food with extra-virgin olive oil had fewer serious heart problems and strokes than those on a lower-fat diet.',
    evidence: 'trials',
    source: pubmed('New England Journal of Medicine, 2018', 29897866),
  },
  {
    id: 'avocados-heart',
    topic: 'heart',
    food: 'Avocados',
    text: 'Among 110,000 people followed for 30 years, those who ate avocado twice a week or more had a 16% lower risk of heart and blood vessel disease. That is a link, not proof.',
    evidence: 'linked',
    source: pubmed('Journal of the American Heart Association, 2022', 35352568),
  },
  {
    id: 'potatoes-pressure',
    topic: 'pressure',
    food: 'Potatoes',
    also: ['Russet potatoes'],
    text: 'A medium baked potato has about 610 mg of potassium, more than a banana. Go easy on the salt and butter to keep it that way.',
    evidence: 'official',
    source: potassium,
  },
  {
    id: 'lentils-pressure',
    topic: 'pressure',
    food: 'Lentils',
    text: "A cup of cooked lentils has 731 mg of potassium, 16% of a day's worth. Eating more potassium may help lower blood pressure.",
    evidence: 'official',
    source: potassium,
  },
  {
    id: 'bananas-pressure',
    topic: 'pressure',
    food: 'Bananas',
    text: 'One has about 420 mg of potassium. Getting more potassium lowered blood pressure in people whose pressure was high, but not in people whose pressure was fine.',
    evidence: 'trials',
    source: pubmed('BMJ, 2013', 23558164),
  },
  {
    id: 'yogurt-pressure',
    topic: 'pressure',
    food: 'Yogurt',
    text: 'Low-fat dairy is part of the DASH diet. Together with plenty of fruit and vegetables and less saturated fat, it brought blood pressure down within eight weeks.',
    evidence: 'trials',
    source: pubmed('New England Journal of Medicine, 1997', 9099655),
  },
  {
    id: 'beets-pressure',
    topic: 'pressure',
    food: 'Beets',
    text: 'Beet juice and the nitrate in it lowered the top blood pressure number by about 4 points in 16 small, short trials. Nobody knows yet if that lasts.',
    evidence: 'early',
    source: pubmed('The Journal of Nutrition, 2013', 23596162),
  },
  {
    id: 'yogurt-bones',
    topic: 'bones',
    food: 'Yogurt',
    text: "A cup of plain low-fat yogurt has 415 mg of calcium. That's about a third of a day's worth.",
    evidence: 'official',
    source: calcium,
  },
  {
    id: 'milk-bones',
    topic: 'bones',
    food: 'Milk',
    text: "A cup covers more than a fifth of a day's calcium. Your body takes in about 27% of it, and only 5% of the calcium in spinach.",
    evidence: 'official',
    source: calcium,
  },
  {
    id: 'salmon-bones',
    topic: 'bones',
    food: 'Salmon',
    text: "3 ounces of cooked sockeye has 71% of a day's vitamin D, which your body needs to take in calcium. Few foods have much of it.",
    evidence: 'official',
    source: vitaminD,
  },
  {
    id: 'tofu-bones',
    topic: 'bones',
    food: 'Tofu',
    text: "Half a cup of firm tofu made with calcium sulfate has 19% of a day's calcium, without any dairy. The label says how it was made.",
    evidence: 'official',
    source: calcium,
  },
  {
    id: 'mushrooms-bones',
    topic: 'bones',
    food: 'Mushrooms',
    text: 'Mushrooms make vitamin D in ultraviolet light, a bit like skin does. Half a cup of light-treated ones has 46% of a day\'s worth, so look for "vitamin D" on the pack.',
    evidence: 'official',
    source: vitaminD,
  },
  {
    id: 'sweet-potatoes-eyes',
    topic: 'eyes',
    food: 'Sweet potatoes',
    text: 'One baked in its skin has more than a whole day of vitamin A. Your eyes use it to make the protein that senses light.',
    evidence: 'official',
    source: vitaminA,
  },
  {
    id: 'carrots-eyes',
    topic: 'eyes',
    food: 'Carrots',
    text: "The old story is half true. Half a cup of raw carrot has 51% of a day's vitamin A, which eyes can't do without. More than enough doesn't sharpen your sight.",
    evidence: 'official',
    source: vitaminA,
  },
  {
    id: 'spinach-eyes',
    topic: 'eyes',
    food: 'Spinach',
    text: "Half a cup of cooked frozen spinach has 64% of a day's vitamin A, more than the same amount of raw carrot.",
    evidence: 'official',
    source: vitaminA,
  },
  {
    id: 'eggs-eyes',
    topic: 'eyes',
    food: 'Eggs',
    text: 'The yolk is a rich source of lutein and zeaxanthin, two yellow pigments that also sit at the back of your eye.',
    evidence: 'official',
    source: {
      name: 'Harvard Health Publishing',
      url: 'https://www.health.harvard.edu/staying-healthy/top-foods-to-help-protect-your-vision',
    },
  },
  {
    id: 'chicken-muscles',
    topic: 'muscles',
    food: 'Chicken breast',
    also: ['Chicken', 'Turkey'],
    text: 'An easy way to reach the 20 to 40 grams of protein a meal that sports nutrition experts suggest to people who exercise.',
    evidence: 'official',
    source: pubmed('International Society of Sports Nutrition, 2017', 28642676),
  },
  {
    id: 'eggs-muscles',
    topic: 'muscles',
    food: 'Eggs',
    text: 'Two large eggs bring about 12 grams of protein to breakfast. In a small study, spreading protein evenly over the day built 25% more muscle protein than saving most of it for dinner.',
    evidence: 'early',
    source: evenProtein,
  },
  {
    id: 'greek-yogurt-muscles',
    topic: 'muscles',
    food: 'Greek yogurt',
    text: 'It has more than twice the protein of regular yogurt, so a small bowl goes a long way at breakfast.',
    evidence: 'official',
    source: { name: 'USDA FoodData Central', url: 'https://fdc.nal.usda.gov/' },
  },
  {
    id: 'tofu-muscles',
    topic: 'muscles',
    food: 'Tofu',
    text: 'Half a cup of firm tofu has over 20 grams of protein, without any meat.',
    evidence: 'official',
    source: { name: 'USDA FoodData Central', url: 'https://fdc.nal.usda.gov/' },
  },
  {
    id: 'lentils-energy',
    topic: 'energy',
    food: 'Lentils',
    text: "Half a cup cooked has 17% of a day's iron. Your blood needs iron to carry oxygen from your lungs to the rest of you.",
    evidence: 'official',
    source: iron,
  },
  {
    id: 'white-beans-energy',
    topic: 'energy',
    food: 'White beans',
    also: ['Cannellini beans'],
    text: "A cup from the can has 44% of a day's iron, four times as much as 3 ounces of beef.",
    evidence: 'official',
    source: iron,
  },
  {
    id: 'oats-energy',
    topic: 'energy',
    food: 'Oats',
    text: 'In a trial with 48 people, a bowl of oatmeal kept them fuller all morning than oat cereal from a box with the same calories.',
    evidence: 'early',
    source: pubmed('Journal of the American College of Nutrition, 2016', 26273900),
  },
  {
    id: 'tuna-energy',
    topic: 'energy',
    food: 'Canned tuna',
    also: ['Tuna'],
    text: 'Fish has vitamin B12, which keeps your blood and nerve cells healthy. Plants have none unless it was added.',
    evidence: 'official',
    source: nih('Vitamin B12', 'VitaminB12-Consumer'),
  },
  {
    id: 'pumpkin-seeds-energy',
    topic: 'energy',
    food: 'Pumpkin seeds',
    text: "One ounce has 37% of a day's magnesium. Your body can't turn food into energy without it, and muscles and nerves need it too.",
    evidence: 'official',
    source: nih('Magnesium', 'Magnesium-HealthProfessional'),
  },
  {
    id: 'raspberries-digestion',
    topic: 'digestion',
    food: 'Raspberries',
    text: 'A cup has about 8 grams of fiber. In large studies, people who ate the most fiber had 15 to 30% less heart disease, type 2 diabetes and bowel cancer. Aim for at least 25 grams a day.',
    evidence: 'linked',
    source: fiber,
  },
  {
    id: 'whole-wheat-digestion',
    topic: 'digestion',
    food: 'Whole wheat bread',
    also: ['Whole wheat pasta'],
    text: 'Whole grains keep their fiber. In large studies, people who ate more of them tended to live longer. White rice and refined grains showed little of that.',
    evidence: 'linked',
    source: pubmed('BMJ, 2016', 27301975),
  },
  {
    id: 'kiwis-digestion',
    topic: 'digestion',
    food: 'Kiwis',
    text: 'Two green kiwis a day helped people with constipation, with less bloating. They worked about as well as prunes and a fiber supplement.',
    evidence: 'early',
    source: kiwiTrial,
  },
  {
    id: 'prunes-digestion',
    topic: 'digestion',
    food: 'Prunes',
    text: 'Grandma was right. Eating prunes every day for four weeks made it easier for people with constipation to go.',
    evidence: 'early',
    source: kiwiTrial,
  },
  {
    id: 'kimchi-digestion',
    topic: 'digestion',
    food: 'Kimchi',
    also: ['Sauerkraut', 'Kefir', 'Kombucha'],
    text: 'Eating plenty of fermented food gave people a richer mix of gut bacteria and fewer signs of inflammation. It was a small trial with 18 people in the group.',
    evidence: 'early',
    source: pubmed('Cell, 2021', 34256014),
  },
  {
    id: 'yogurt-digestion',
    topic: 'digestion',
    food: 'Yogurt',
    text: 'Does milk upset your stomach? The live bacteria in yogurt help digest its lactose, so many people who struggle with milk do fine with yogurt.',
    evidence: 'trials',
    source: pubmed('American Journal of Clinical Nutrition, 2014', 24695892),
  },
  {
    id: 'bell-peppers-immunity',
    topic: 'immunity',
    food: 'Bell peppers',
    text: 'Peppers are full of vitamin C, above all raw. Your immune cells use it to find and destroy germs.',
    evidence: 'official',
    source: pubmed('Nutrients, 2017', 29099763),
  },
  {
    id: 'strawberries-immunity',
    topic: 'immunity',
    food: 'Strawberries',
    also: ['Kiwis', 'Mangoes'],
    text: 'They are high in vitamin C. Your body uses it to heal wounds and to repair skin, bones and teeth.',
    evidence: 'official',
    source: vitaminC,
  },
  {
    id: 'oranges-immunity',
    topic: 'immunity',
    food: 'Oranges',
    also: ['Grapefruit'],
    text: "The classic. Vitamin C doesn't prevent colds for most people, but people who get it regularly may have slightly shorter ones.",
    evidence: 'official',
    source: vitaminC,
  },
  {
    id: 'broccoli-immunity',
    topic: 'immunity',
    food: 'Broccoli',
    text: 'It is one of the best vegetables for vitamin C. Steam it: of five ways to cook it, only steaming kept the vitamin C.',
    evidence: 'early',
    source: pubmed('Journal of Zhejiang University Science B, 2009', 19650196),
  },
  {
    id: 'spinach-brain',
    topic: 'brain',
    food: 'Spinach',
    also: ['Kale', 'Lettuce', 'Collard greens'],
    text: 'Among 960 older people, memory and thinking declined more slowly in those who ate about a serving of leafy greens a day. That is a link, not proof.',
    evidence: 'linked',
    source: pubmed('Neurology, 2018', 29263222),
  },
  {
    id: 'blueberries-brain',
    topic: 'brain',
    food: 'Blueberries',
    also: ['Blackberries'],
    text: 'The blue color comes from anthocyanins. In a review of trials with berries and berry extracts, they helped memory and kept blood vessels flexible.',
    evidence: 'early',
    source: pubmed('International Journal of Molecular Sciences, 2021', 34204250),
  },
  {
    id: 'eggs-brain',
    topic: 'brain',
    food: 'Eggs',
    text: "One has 27% of a day's choline. Your brain turns it into a messenger it uses for memory and mood.",
    evidence: 'official',
    source: nih('Choline', 'Choline-HealthProfessional'),
  },
];

export type FoodTip = {
  title: string;
  /** Two foods to draw, and what the tip is about. */
  foods: readonly [string, string];
  text: string;
  evidence: Evidence;
  source: Source;
};

/** Ways of putting food together that get more out of it. */
export const foodTips: readonly FoodTip[] = [
  {
    title: 'Beans with peppers',
    foods: ['Black beans', 'Bell peppers'],
    text: 'Vitamin C helps your body take in the iron from plants. Peppers, tomatoes or a squeeze of lime all work.',
    evidence: 'official',
    source: iron,
  },
  {
    title: 'Salad with avocado',
    foods: ['Avocados', 'Lettuce'],
    text: 'The good stuff in colorful vegetables needs fat. With a whole avocado, people took in 5 to 15 times as much of it from the same salad.',
    evidence: 'early',
    source: pubmed('The Journal of Nutrition, 2005', 15735074),
  },
  {
    title: 'Salad with eggs',
    foods: ['Eggs', 'Tomatoes'],
    text: 'Eggs do the same trick. Three on a raw salad raised what people took in from the vegetables 3 to 8 times.',
    evidence: 'early',
    source: pubmed('American Journal of Clinical Nutrition, 2015', 26016861),
  },
  {
    title: 'Tomatoes, cooked down',
    foods: ['Tomato paste', 'Tomatoes'],
    text: 'Your body gets much more lycopene, the red in tomatoes, from tomato paste than from fresh ones. Cook it with a little oil.',
    evidence: 'early',
    source: pubmed('American Journal of Clinical Nutrition, 1997', 9209178),
  },
  {
    title: 'Vegetables first',
    foods: ['Broccoli', 'Rice'],
    text: 'Eating the vegetables before the rice or bread kept blood sugar peaks over 40% lower. It was tried with 15 people with prediabetes.',
    evidence: 'early',
    source: pubmed('Diabetes, Obesity and Metabolism, 2019', 30101510),
  },
  {
    title: 'Frozen is fine',
    foods: ['Peas', 'Blueberries'],
    text: 'Of four vitamins tested, frozen fruit and vegetables had about as much as fresh ones, and sometimes more. Only beta-carotene dropped in some.',
    evidence: 'early',
    source: pubmed('Journal of Agricultural and Food Chemistry, 2015', 25526594),
  },
];
