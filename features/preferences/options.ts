import type { Profile } from '@/services/account';

export const foodOptions = [
  'Quick meals',
  'Comfort food',
  'Healthy',
  'Soups and stews',
  'Salads and bowls',
  'Baking',
  'Grilling',
  'Meal prep',
  'One-pot meals',
] as const;

export const cuisineOptions = [
  'American',
  'Mexican',
  'Italian',
  'Chinese',
  'Japanese',
  'Korean',
  'Vietnamese',
  'Thai',
  'Indian',
  'Mediterranean',
  'Middle Eastern',
  'French',
] as const;

export const dietOptions = [
  'Vegetarian',
  'Vegan',
  'Pescatarian',
  'Halal',
  'Kosher',
  'Gluten-free',
  'Dairy-free',
  'Low-carb',
  'High-protein',
] as const;

/** The nine major US allergens; anything else can be typed in. */
export const allergyOptions = [
  'Milk',
  'Eggs',
  'Fish',
  'Shellfish',
  'Tree nuts',
  'Peanuts',
  'Wheat',
  'Soy',
  'Sesame',
] as const;

export const cookingTimeOptions = [
  { value: '15', label: '15 minutes' },
  { value: '30', label: '30 minutes' },
  { value: '45', label: '45 minutes' },
  { value: '60', label: 'An hour or more' },
] as const;

export const experienceOptions: readonly {
  value: Profile['cooking_experience'];
  label: string;
}[] = [
  { value: 'beginner', label: 'Just starting' },
  { value: 'intermediate', label: 'Comfortable' },
  { value: 'advanced', label: 'Very experienced' },
];
