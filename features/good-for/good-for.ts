import {
  factTopics,
  foodFacts,
  foodTips,
  type FactTopic,
  type FoodFact,
  type FoodTip,
} from '@/constants/food-facts';
import { groupsOf, recipeNutrition, type RecipeNutrition } from '@/features/nutrition/recipe';
import { cardsWith, rankCards, type RecipeCard } from '@/features/recipes/browse';
import { matchKey, matchKeys } from '@/features/recipes/match';
import type { Preferences } from '@/services/account';
import type { Recipe } from '@/services/recipes';
import { findConflicts, findDisliked } from '@/supabase/functions/_shared/food-rules';
import { daysBetween, type DateKey } from '@/utils/dates';

export type Limits = Pick<
  Preferences,
  'allergies' | 'dietary_preferences' | 'disliked_ingredients'
>;

/** Whether a food can be suggested to someone. An allergy, a diet or a dislike rules it out. */
export function suits(foods: readonly string[], limits: Limits): boolean {
  const dish = { title: '', steps: [], ingredients: foods.map((name) => ({ name, swap: null })) };
  return (
    findConflicts(dish, [...limits.allergies, ...limits.dietary_preferences]).length === 0 &&
    findDisliked(dish, limits.disliked_ingredients).length === 0
  );
}

export const isTopic = (value: string | undefined): value is FactTopic =>
  value !== undefined && Object.hasOwn(factTopics, value);

export const factsAbout = (topic: FactTopic, limits: Limits): FoodFact[] =>
  foodFacts.filter((fact) => fact.topic === topic && suits([fact.food], limits));

/** The topics that have something to say to this person. */
export const topicsFor = (limits: Limits): FactTopic[] =>
  (Object.keys(factTopics) as FactTopic[]).filter((topic) => factsAbout(topic, limits).length > 0);

export const tipsFor = (limits: Limits): FoodTip[] =>
  foodTips.filter(({ foods }) => suits(foods, limits));

/** A step that shares no factor with the number of facts, so neighbors are about different things. */
function strideFor(count: number): number {
  const divides = (a: number, b: number): number => (b === 0 ? a : divides(b, a % b));
  let stride = Math.max(1, Math.round(count * 0.38));
  while (divides(count, stride) !== 1) stride += 1;
  return stride;
}

/** One fact a day. Every fact has its turn before the first comes back. */
export function factForToday(limits: Limits, today: DateKey): FoodFact | null {
  const facts = foodFacts.filter((fact) => suits([fact.food], limits));
  if (facts.length === 0) return null;
  const day = Math.abs(daysBetween('2026-01-01', today));
  return facts[(day * strideFor(facts.length)) % facts.length]!;
}

const foodsOf = (fact: FoodFact) => [fact.food, ...(fact.also ?? [])];

/** The facts that are true of a food, whatever it is called in the kitchen. Its own come before shared ones. */
export function factsOfFood(name: string): FoodFact[] {
  const keys = new Set(matchKeys(name));
  const own = foodFacts.filter(({ food }) => keys.has(matchKey(food)));
  const shared = foodFacts.filter(({ also }) => also?.some((food) => keys.has(matchKey(food))));
  return [...own, ...shared];
}

/** Whether a food that a fact is true of is at home. */
export const isHere = (fact: FoodFact, foods: readonly { name: string }[]): boolean =>
  foods.some(({ name }) => {
    const keys = new Set(matchKeys(name));
    return foodsOf(fact).some((food) => keys.has(matchKey(food)));
  });

/** A fact, and the name of the food at hand that it is told about: lentils, for one about beans. */
export type NamedFact = { fact: FoodFact; name: string };

/** One fact for each of these foods, in their order. */
export function factsForFoods(foods: readonly { name: string }[], limit: number): NamedFact[] {
  const found: NamedFact[] = [];
  for (const { name } of foods) {
    if (found.length === limit) break;
    const facts = factsOfFood(name);
    if (facts.some((fact) => found.some((other) => other.fact === fact))) continue;
    // A topic that isn't here yet, so that they don't all say the same.
    const fact =
      facts.find(({ topic }) => !found.some((other) => other.fact.topic === topic)) ?? facts[0];
    if (fact) found.push({ fact, name });
  }
  return found;
}

// Parts of the daily values on US food labels: 20 g saturated fat, 2,300 mg sodium.
const SATURATED = 4;
/** Oily fish by itself has this much in a large piece. With cream or butter on top it has more. */
const SATURATED_FISH = 7;
const SALTY = 690;

/**
 * A dish worth encouraging: vegetables, fruit, beans or fish in it, and at most a fifth of a day's
 * saturated fat in a serving. Fish may have more, because its fat is mostly the unsaturated kind. A dish
 * that can't be added up is left out.
 */
export function doesGood(
  recipe: Pick<Recipe, 'servings' | 'ingredients' | 'meals'>,
  { perServing }: RecipeNutrition = recipeNutrition(recipe),
): boolean {
  if (!perServing || recipe.meals.every((meal) => meal === 'dessert')) return false;
  const groups = groupsOf(recipe);
  const { amount } = perServing.saturatedFat;
  if (groups.has('fish')) return amount <= SATURATED_FISH;
  return (groups.has('plants') || groups.has('beans')) && amount <= SATURATED;
}

const SALTY_FOODS: readonly (readonly [RegExp, string])[] = [
  [/\b(broth|stock)\b/i, 'low-sodium broth'],
  [/\bsoy sauce\b/i, 'low-sodium soy sauce'],
];

/** What makes a salty dish better. Null when it isn't salty, or there is no easy change. */
export function saltTip(recipe: Pick<Recipe, 'servings' | 'ingredients'>): string | null {
  const { perServing } = recipeNutrition(recipe);
  if (!perServing || perServing.sodium.amount <= SALTY) return null;
  const swap = SALTY_FOODS.find(([word]) =>
    recipe.ingredients.some((item) => word.test(item.ingredient_name)),
  );
  return swap ? `Use ${swap[1]}. It takes out a lot of the salt.` : null;
}

/** Dishes that do good, with the foods of these facts when some are given. What needs the least shopping first. */
export function goodDishes(
  cards: readonly RecipeCard[],
  facts: readonly FoodFact[] | null,
  limit: number,
): RecipeCard[] {
  const good = rankCards(cards.filter(({ recipe }) => doesGood(recipe)));
  const foods = facts?.flatMap(foodsOf).map((name) => ({ name }));
  return (foods ? cardsWith(good, foods) : good).slice(0, limit);
}

/** What in a dish is good for what, one fact for each food in it. Nothing for a dish that isn't. */
export const goodInDish = (recipe: Recipe, limit: number): NamedFact[] =>
  doesGood(recipe)
    ? factsForFoods(
        recipe.ingredients.map((item) => ({ name: item.ingredient_name })),
        limit,
      )
    : [];
