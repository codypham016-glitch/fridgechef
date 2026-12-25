import type { lightFoodColors } from '@/constants/theme';

/**
 * Whether the AI features answer on the live website. They wait for the Claude key (README, "AI
 * provider"). Until then the tour marks what depends on them as coming soon. Set this to true
 * together with the key, once a real recipe has come back.
 */
export const AI_IS_ON = false;

export type ChapterId =
  | 'hello'
  | 'add'
  | 'kitchen'
  | 'streak'
  | 'recipes'
  | 'week'
  | 'shopping'
  | 'cooking'
  | 'insights'
  | 'game'
  | 'yours'
  | 'end';

export type Chapter = {
  id: ChapterId;
  /** For the row of chapters at the top. */
  name: string;
  title: string;
  text: string;
  /** How long it plays. Long enough to read the text twice. */
  ms: number;
  /** Cannot be used without AI. Recipes come only from there, and so does what is made of them. */
  needsAi?: boolean;
  backdrop: keyof typeof lightFoodColors;
};

export const chapters: readonly Chapter[] = [
  {
    id: 'hello',
    name: 'Welcome',
    title: 'Meet FridgeChef',
    text: 'Everything in your kitchen, working together. Here is the whole app in a minute and a half.',
    ms: 6500,
    backdrop: 'butter',
  },
  {
    id: 'add',
    name: 'Add food',
    title: 'Put your food in',
    text: 'Type a list, or scan the barcode on the package.',
    ms: 9500,
    backdrop: 'peach',
  },
  {
    id: 'kitchen',
    name: 'Kitchen',
    title: 'See what to use first',
    text: 'Food closest to its date moves to the top. One tap when you have used it up.',
    ms: 8000,
    backdrop: 'green',
  },
  {
    id: 'streak',
    name: 'Rescue streak',
    title: 'Keep your streak going',
    text: 'Use up one thing by its date each week. Weeks with nothing to use up never break it.',
    ms: 7500,
    backdrop: 'rose',
  },
  {
    id: 'recipes',
    name: 'Recipes',
    title: 'Cook what you already have',
    text: 'Recipe ideas from your own kitchen, checked against your allergies and diet.',
    ms: 8000,
    needsAi: true,
    backdrop: 'butter',
  },
  {
    id: 'week',
    name: 'My week',
    title: 'Plan the week',
    text: 'Put meals on days yourself, or let Plan for me fill the empty ones.',
    ms: 8500,
    needsAi: true,
    backdrop: 'blue',
  },
  {
    id: 'shopping',
    name: 'Shopping',
    title: 'Buy only what is missing',
    text: 'The list sorts itself by aisle. What you bought goes straight into your kitchen.',
    ms: 8000,
    backdrop: 'rose',
  },
  {
    id: 'cooking',
    name: 'Cooking',
    title: 'Cook one step at a time',
    text: 'The screen stays on, timers keep running, and you can ask when you get stuck.',
    ms: 8500,
    needsAi: true,
    backdrop: 'peach',
  },
  {
    id: 'insights',
    name: 'Nutrition',
    title: 'See what is in your week',
    text: 'Food groups and variety, worked out from USDA values. No scores and no weight goals.',
    ms: 7500,
    needsAi: true,
    backdrop: 'green',
  },
  {
    id: 'game',
    name: 'Fridge Catch',
    title: 'Play Fridge Catch',
    text: 'Catch fresh food and dodge the mold. There is a gift every day, whether you play or not.',
    ms: 8000,
    backdrop: 'rose',
  },
  {
    id: 'yours',
    name: 'Settings',
    title: 'Make it yours',
    text: 'Say once what you avoid and like. Nothing goes to an AI service until you allow it.',
    ms: 7500,
    backdrop: 'blue',
  },
  {
    id: 'end',
    name: 'Start',
    title: "That's FridgeChef",
    text: 'Free, with no ads. You can watch this again whenever you like.',
    ms: 4500,
    backdrop: 'butter',
  },
];

export const isComingSoon = (chapter: Chapter) => chapter.needsAi === true && !AI_IS_ON;
