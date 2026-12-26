import type { ImageSource } from 'expo-image';

/**
 * Real photographs of finished dishes, each from Wikimedia Commons under a license that allows this
 * use. Every one was looked at beside its recipe. A dish without a photo that matches has none, and
 * gets a drawing instead. Never add a photo made by AI.
 *
 * All are cropped to 4:3 and brightened or darkened a little, which the credits must say.
 */
export type MealPhoto = {
  image: ImageSource | number;
  /** What the photographer called the file. */
  title: string;
  author: string;
  license: string;
  /** Null for the public domain. */
  licenseUrl: string | null;
  page: string;
};

/** By the recipe's slug in constants/cookbook.ts. */
export const mealPhotos: Readonly<Record<string, MealPhoto>> = {
  'grilled-cheese': {
    image: require('@/assets/meals/grilled-cheese.webp'),
    title: 'Grilled Cheese (44069260234)',
    author: 'jeffreyw',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
    page: 'https://commons.wikimedia.org/wiki/File:Grilled_Cheese_(44069260234).jpg',
  },
  'chicken-soup': {
    image: require('@/assets/meals/chicken-soup.webp'),
    title: 'Chicken noodle soup (cropped)',
    author: 'Eli Hodapp from Naperville, United States',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
    page: 'https://commons.wikimedia.org/wiki/File:Chicken_noodle_soup_(cropped).jpg',
  },
  'banana-pancakes': {
    image: require('@/assets/meals/banana-pancakes.webp'),
    title:
      "American Pancakes with banana and blueberries - Jonny's Goring Bar & Kitchen 2026-01-29",
    author: 'Andy Li',
    license: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    page: 'https://commons.wikimedia.org/wiki/File:American_Pancakes_with_banana_and_blueberries_-_Jonny%27s_Goring_Bar_%26_Kitchen_2026-01-29.jpg',
  },
  'spinach-omelette': {
    image: require('@/assets/meals/spinach-omelette.webp'),
    title: '2014-365-67 Special Omelette Randall House (13005188685)',
    author: 'cogdogblog',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
    page: 'https://commons.wikimedia.org/wiki/File:2014-365-67_Special_Omelette_Randall_House_(13005188685).jpg',
  },
  'french-toast': {
    image: require('@/assets/meals/french-toast.webp'),
    title: 'French Toast (16251867289)',
    author: 'Ralph Daily from Birmingham, United States',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
    page: 'https://commons.wikimedia.org/wiki/File:French_Toast_(16251867289).jpg',
  },
  'mac-and-cheese': {
    image: require('@/assets/meals/mac-and-cheese.webp'),
    title: 'CHEESESAUCE',
    author: 'Promixluvr',
    license: 'Public domain',
    licenseUrl: null,
    page: 'https://commons.wikimedia.org/wiki/File:CHEESESAUCE.JPG',
  },
  'tomato-pasta': {
    image: require('@/assets/meals/tomato-pasta.webp'),
    title: '004 2015 06 07 Kurven und Spiralen',
    author: 'Friedrich Haag',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    page: 'https://commons.wikimedia.org/wiki/File:004_2015_06_07_Kurven_und_Spiralen.jpg',
  },
  'beef-broccoli': {
    image: require('@/assets/meals/beef-broccoli.webp'),
    title: 'Szechwan beef broccoli food dinner',
    author: 'Jon Sullivan',
    license: 'Public domain',
    licenseUrl: null,
    page: 'https://commons.wikimedia.org/wiki/File:Szechwan_beef_broccoli_food_dinner.jpg',
  },
  'stuffed-peppers': {
    image: require('@/assets/meals/stuffed-peppers.webp'),
    title: 'Gefüllte Paprika Nahansicht 2026',
    author: 'Alice Wiegand',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Gef%C3%BCllte_Paprika_Nahansicht_2026.jpg',
  },
  'meat-sauce': {
    image: require('@/assets/meals/meat-sauce.webp'),
    title: 'Lutong Bahay - Bolognese Spaghetti',
    author: 'Dan Brian Gerona from Cebu City, Philippines',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
    page: 'https://commons.wikimedia.org/wiki/File:Lutong_Bahay_-_Bolognese_Spaghetti.jpg',
  },
  'lemon-salmon': {
    image: require('@/assets/meals/lemon-salmon.webp'),
    title: 'DSC 0148 (24403087778)',
    author: 'John Freeman',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
    page: 'https://commons.wikimedia.org/wiki/File:DSC_0148_(24403087778).jpg',
  },
  'potato-soup': {
    image: require('@/assets/meals/potato-soup.webp'),
    title: 'Cream of potato soup',
    author: 'jeffreyw',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
    page: 'https://commons.wikimedia.org/wiki/File:Cream_of_potato_soup.jpg',
  },
  'fried-rice': {
    image: require('@/assets/meals/fried-rice.webp'),
    title: 'Fried rice at restaurant Long Wall',
    author: 'JIP',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Fried_rice_at_restaurant_Long_Wall.jpg',
  },
  'tomato-soup': {
    image: require('@/assets/meals/tomato-soup.webp'),
    title: 'Cream of Tomato Soup with Brie Toast',
    author: 'Thriving Vegetarian',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
    page: 'https://commons.wikimedia.org/wiki/File:Cream_of_Tomato_Soup_with_Brie_Toast.jpg',
  },
  chili: {
    image: require('@/assets/meals/chili.webp'),
    title: 'Cowboy Style Chili with Beans 3of7 (8735164699)',
    author: 'Breville USA',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
    page: 'https://commons.wikimedia.org/wiki/File:Cowboy_Style_Chili_with_Beans_3of7_(8735164699).jpg',
  },
  tacos: {
    image: require('@/assets/meals/tacos.webp'),
    title:
      'Sabor simple y potente tacos de carne con verduras frescas y ese toque casero que nunca falla',
    author: 'Horacio Cambeiro',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Sabor_simple_y_potente_tacos_de_carne_con_verduras_frescas_y_ese_toque_casero_que_nunca_falla.jpg',
  },
  quesadilla: {
    image: require('@/assets/meals/quesadilla.webp'),
    title: 'Dinner at Friendlys restaurant quesedillas',
    author: 'Tomwsulcer',
    license: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    page: 'https://commons.wikimedia.org/wiki/File:Dinner_at_Friendlys_restaurant_quesedillas.jpg',
  },
  shakshuka: {
    image: require('@/assets/meals/shakshuka.webp'),
    title: 'Shakshuka (12149680454)',
    author: 'Jeremy Keith from Brighton & Hove, United Kingdom',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
    page: 'https://commons.wikimedia.org/wiki/File:Shakshuka_(12149680454).jpg',
  },
  'lentil-soup': {
    image: require('@/assets/meals/lentil-soup.webp'),
    title: 'Fakes - Kouzina 2025-06-02',
    author: 'Andy Li',
    license: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    page: 'https://commons.wikimedia.org/wiki/File:Fakes_-_Kouzina_2025-06-02.jpg',
  },
  'greek-salad': {
    image: require('@/assets/meals/greek-salad.webp'),
    title: 'Greece Food Horiatiki',
    author: 'User:Jpatokal',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Greece_Food_Horiatiki.JPG',
  },
  'yogurt-bowl': {
    image: require('@/assets/meals/yogurt-bowl.webp'),
    title: 'Seattle in July 2024 - 08',
    author: 'Another Believer',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Seattle_in_July_2024_-_08.jpg',
  },
  'banana-bread': {
    image: require('@/assets/meals/banana-bread.webp'),
    title: 'Banana bread slices',
    author: 'Shisma',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Banana_bread_slices.jpg',
  },
  'baked-potato': {
    image: require('@/assets/meals/baked-potato.webp'),
    title: 'Bakte poteter juli 2025',
    author: 'Kjetil Ree',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Bakte_poteter_juli_2025.jpg',
  },
  minestrone: {
    image: require('@/assets/meals/minestrone.webp'),
    title: 'Homemade minestrone',
    author: 'Julie Anne Workman',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
    page: 'https://commons.wikimedia.org/wiki/File:Homemade_minestrone.jpg',
  },
  'tuna-sandwich': {
    image: require('@/assets/meals/tuna-sandwich.webp'),
    title: 'Mmm... tuna salad on rye',
    author: 'jeffreyw',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
    page: 'https://commons.wikimedia.org/wiki/File:Mmm..._tuna_salad_on_rye.jpg',
  },
  'carrot-soup': {
    image: require('@/assets/meals/carrot-soup.webp'),
    title: 'MOs810 WG 2018 8 Zaleczansko Slaski (marchewkowa, Koszwice)',
    author: 'MOs810',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    page: 'https://commons.wikimedia.org/wiki/File:MOs810_WG_2018_8_Zaleczansko_Slaski_(marchewkowa,_Koszwice).jpg',
  },
  blt: {
    image: require('@/assets/meals/blt.webp'),
    title: "BLT - The Garden Café, St Ann's Well Gardens 2024-03-09",
    author: 'Andy Li',
    license: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    page: 'https://commons.wikimedia.org/wiki/File:BLT_-_The_Garden_Caf%C3%A9,_St_Ann%27s_Well_Gardens_2024-03-09.jpg',
  },
  'apple-crumble': {
    image: require('@/assets/meals/apple-crumble.webp'),
    title: 'British apple crumble 05',
    author: 'Jonathan Harker',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0',
    page: 'https://commons.wikimedia.org/wiki/File:British_apple_crumble_05.jpg',
  },
  'scrambled-eggs': {
    image: require('@/assets/meals/scrambled-eggs.webp'),
    title: 'At Singapore 2023 185',
    author: 'Mike Peel',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    page: 'https://commons.wikimedia.org/wiki/File:At_Singapore_2023_185.jpg',
  },
};
