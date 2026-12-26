import { factTopics, foodFacts, foodTips, type FactTopic } from '@/constants/food-facts';
import {
  isHere,
  doesGood,
  factForToday,
  factsAbout,
  factsForFoods,
  factsOfFood,
  goodDishes,
  goodInDish,
  isTopic,
  saltTip,
  tipsFor,
  topicsFor,
} from '@/features/good-for/good-for';
import { findDrawing } from '@/features/inventory/food-picture';
import { toCards } from '@/features/recipes/browse';
import { cookbookFor } from '@/features/recipes/cookbook';
import { addDays } from '@/utils/dates';

const none = { allergies: [], dietary_preferences: [], disliked_ingredients: [] };
const topics = Object.keys(factTopics) as FactTopic[];
const book = cookbookFor('someone');
const dish = (title: string) => book.find((recipe) => recipe.title === title)!;

it('has a drawing and a source for every fact, and enough of them for every topic', () => {
  expect(new Set(foodFacts.map(({ id }) => id)).size).toBe(foodFacts.length);
  for (const { food, source } of foodFacts) {
    expect([food, findDrawing(food) !== null]).toEqual([food, true]);
    expect(source.url).toMatch(/^https:\/\//);
  }
  for (const { foods } of foodTips)
    for (const food of foods) expect(findDrawing(food)).toBeTruthy();
  for (const topic of topics) expect(factsAbout(topic, none).length).toBeGreaterThan(2);
});

it('promises no cure and no weight loss', () => {
  const texts = [...foodFacts, ...foodTips].map(({ text }) => text).join('\n');
  expect(texts).not.toMatch(
    /\b(cures?|treats?|heals? you|lose weight|weight loss|superfoods?|detox)\b/i,
  );
});

it('leaves out what someone is allergic to, does not eat or dislikes', () => {
  const nuts = { ...none, allergies: ['Tree nuts'] };
  expect(factsAbout('heart', nuts).map(({ food }) => food)).not.toContain('Walnuts');
  const vegan = { ...none, dietary_preferences: ['Vegan'] };
  const foods = topics.flatMap((topic) => factsAbout(topic, vegan).map(({ food }) => food));
  for (const food of ['Salmon', 'Yogurt', 'Milk', 'Eggs', 'Chicken breast', 'Canned tuna']) {
    expect(foods).not.toContain(food);
  }
  expect(topicsFor(vegan)).toEqual(topics);
  expect(tipsFor(vegan).map(({ title }) => title)).not.toContain('Salad with eggs');
  const picky = { ...none, disliked_ingredients: ['beets'] };
  expect(factsAbout('pressure', picky).map(({ food }) => food)).not.toContain('Beets');
});

it('shows every fact once before the first comes back', () => {
  const seen = foodFacts.map((_, day) => factForToday(none, addDays('2026-12-26', day))!.id);
  expect(new Set(seen).size).toBe(foodFacts.length);
  expect(factForToday(none, addDays('2026-12-26', foodFacts.length))!.id).toBe(seen[0]);
});

it('finds facts by what a food is called in the kitchen', () => {
  expect(factsOfFood('Fresh baby spinach').map(({ topic }) => topic)).toEqual(['eyes', 'brain']);
  expect(factsOfFood('Kidney beans').map(({ topic }) => topic)).toEqual(['heart']);
  // Coconut milk is not milk, and a potato chip is not a potato.
  expect(factsOfFood('Coconut milk')).toEqual([]);
  expect(factsOfFood('Potato chips')).toEqual([]);
  const milk = foodFacts.find(({ id }) => id === 'milk-bones')!;
  expect(isHere(milk, [{ name: 'Bread' }, { name: 'Whole milk' }])).toBe(true);
  expect(isHere(milk, [{ name: 'Bread' }])).toBe(false);
});

it('says something different about each food at home', () => {
  const facts = factsForFoods([{ name: 'Eggs' }, { name: 'Spinach' }, { name: 'Bread' }], 6);
  expect(facts.map(({ name }) => name)).toEqual(['Eggs', 'Spinach']);
  expect(new Set(facts.map(({ fact }) => fact.topic)).size).toBe(2);
});

it('encourages only dishes that deserve it', () => {
  for (const title of [
    'Lentil soup',
    'Oatmeal with blueberries',
    'Black beans and rice',
    'Baked salmon with lemon',
  ]) {
    expect([title, doesGood(dish(title))]).toEqual([title, true]);
  }
  for (const title of [
    'Grilled cheese',
    'BLT sandwich',
    'Apple crumble',
    'Spinach and cheddar omelette',
    'Banana bread',
  ]) {
    expect([title, doesGood(dish(title))]).toEqual([title, false]);
    expect(goodInDish(dish(title), 3)).toEqual([]);
  }
  expect(goodInDish(dish('Lentil soup'), 3).map(({ name }) => name)).toContain('Lentils');
  expect(saltTip(dish('Lentil soup'))).toContain('low-sodium broth');
  expect(saltTip(dish('Oatmeal with blueberries'))).toBeNull();
});

it('has a dish for every topic', () => {
  const cards = toCards(book, [], none, '2026-12-26');
  for (const topic of topics) {
    const dishes = goodDishes(cards, factsAbout(topic, none), 6);
    expect([topic, dishes.length > 0]).toEqual([topic, true]);
  }
});

it('knows its topics', () => {
  expect(isTopic('heart')).toBe(true);
  expect(isTopic('toString')).toBe(false);
  expect(isTopic(undefined)).toBe(false);
});
