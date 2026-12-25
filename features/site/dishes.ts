import type { Starter } from '@/features/inventory/starters';

/** Everyday dishes for the front page, by what goes in besides salt, fat and spices. */
const dishes: readonly { title: string; needs: readonly Starter[] }[] = [
  { title: 'Spinach and cheddar omelette', needs: ['Eggs', 'Cheddar', 'Spinach'] },
  { title: 'Lemon chicken with spinach', needs: ['Chicken', 'Lemons', 'Spinach'] },
  { title: 'Mushroom and cheddar omelette', needs: ['Eggs', 'Cheddar', 'Mushrooms'] },
  { title: 'Mac and cheese', needs: ['Pasta', 'Cheddar', 'Milk'] },
  { title: 'Tomato and spinach pasta', needs: ['Pasta', 'Tomatoes', 'Spinach'] },
  { title: 'Creamy mushroom chicken', needs: ['Chicken', 'Mushrooms', 'Milk'] },
  { title: 'Roast chicken and potatoes', needs: ['Chicken', 'Potatoes', 'Carrots'] },
  { title: 'Chicken soup', needs: ['Chicken', 'Carrots', 'Onions'] },
  { title: 'Potato and onion frittata', needs: ['Eggs', 'Potatoes', 'Onions'] },
  { title: 'Creamy tomato pasta', needs: ['Pasta', 'Tomatoes', 'Milk'] },
  { title: 'Loaded baked potatoes', needs: ['Potatoes', 'Cheddar', 'Mushrooms'] },
  { title: 'Garlic butter pasta', needs: ['Pasta', 'Garlic', 'Butter'] },
  { title: 'Grilled cheese', needs: ['Bread', 'Cheddar', 'Butter'] },
  { title: 'French toast', needs: ['Bread', 'Eggs', 'Milk'] },
  { title: 'Bacon and egg sandwich', needs: ['Bread', 'Eggs', 'Bacon'] },
  { title: 'Banana pancakes', needs: ['Bananas', 'Eggs', 'Butter'] },
  { title: 'Fruit and yogurt bowl', needs: ['Yogurt', 'Bananas', 'Apples'] },
  { title: 'Beef and broccoli rice', needs: ['Ground beef', 'Broccoli', 'Rice'] },
  { title: 'Stuffed bell peppers', needs: ['Bell peppers', 'Ground beef', 'Rice'] },
  { title: 'Pasta with meat sauce', needs: ['Pasta', 'Ground beef', 'Tomatoes'] },
  { title: 'Lemon salmon with rice', needs: ['Salmon', 'Lemons', 'Rice'] },
  { title: 'Salmon and broccoli', needs: ['Salmon', 'Broccoli', 'Potatoes'] },
  { title: 'Chicken stir-fry', needs: ['Chicken', 'Bell peppers', 'Rice'] },
  { title: 'Creamy potato soup', needs: ['Potatoes', 'Carrots', 'Milk'] },
];

export type DishIdea = { title: string; needs: readonly Starter[]; missing: Starter[] };

/** The dishes closest to done with these foods. Nothing that would mean buying most of it. */
export function dishesFrom(foods: readonly Starter[], limit = 3): DishIdea[] {
  return dishes
    .map((dish) => ({ ...dish, missing: dish.needs.filter((need) => !foods.includes(need)) }))
    .filter(({ needs, missing }) => missing.length < needs.length)
    .sort((a, b) => a.missing.length - b.missing.length)
    .slice(0, limit);
}
