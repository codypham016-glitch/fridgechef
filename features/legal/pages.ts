import { brand } from '@/constants/brand';
import { company, MINIMUM_AGE } from '@/constants/company';

/**
 * The privacy policy and terms. They describe what the code really does, so change them together
 * with it, and change LEGAL_DATE. A lawyer should read both before the first release.
 */
export type LegalSection = { title: string; lines: readonly string[] };

const us = company.name ? `${company.name} ("we")` : `The maker of ${brand.name} ("we")`;
const contact = company.supportEmail
  ? `Write to ${company.supportEmail}.`
  : 'Use the address on the support page.';

export const privacySections: readonly LegalSection[] = [
  {
    title: 'In short',
    lines: [
      `${us} runs ${brand.name}, an app for keeping track of food, planning meals and shopping.`,
      'We keep what you put in, so the app works on all your devices. We show no ads and sell no data.',
      'AI features send some of your data to Anthropic, only after you allow it.',
    ],
  },
  {
    title: 'What we keep',
    lines: [
      'Your account: email address, a protected form of your password and, if you give it, your name. If you sign in with Google, we get your name, email address and the address of your profile picture instead of a password.',
      'What you tell us about your household: how many people, allergies, diet, tastes, food goals, cooking experience and budget, and what you write about your kitchen: appliances, places, food you always have and a note in your own words. Allergies, diet and food goals can say something about your health. We use them only to check and suggest recipes.',
      'What you write down about eating, if you do: what it was, which meal and day, its calories, protein, carbohydrates and fat, foods you described yourself, and daily numbers if you set them. Also water, exercise, weight and waist, if you write those down. This can say something about your health too. We use it only to show it back to you, and never send this diary to an AI service.',
      'What you save: food with its dates, notes and photos, recipes, planned meals, shopping lists, prices you paid and in which store, what you cooked and what you threw away, and which cooking lessons you finished. The place where a photo was taken is removed before the photo is saved.',
      'If you play the games: your best score of each week, the gifts and outfits you got, and a chef name the app made up for you.',
      'How often you use AI features, with the size of each request, to keep costs within limits. Not what was in them.',
      'Faults in the app: a technical description, the screen, the kind of device and your account number. We remove these after about 90 days.',
      'Reports you send about something AI wrote, together with that text.',
    ],
  },
  {
    title: 'Who else handles it',
    lines: [
      'Supabase stores the database, photos and sign-in details for us, and its servers keep short-lived technical logs that can hold your IP address. Vercel does the same for this website.',
      `Google signs you in, if you choose that. It learns that you use ${brand.name}, but not what you save here.`,
      'Anthropic runs Claude, the AI service. When you use an AI feature it receives what it needs to answer: the food in your kitchen, your recipes, allergies, diet, tastes, food goals and cooking experience, what you told us about your kitchen, what you typed, or the photo you chose, such as one of a meal or a nutrition label. When you ask it to correct a meal it read, it gets the foods and amounts on that list. It never receives your name or email from us. Its terms with us forbid training its AI on them. It deletes requests and answers within 30 days, or later when the law or its safety checks require it.',
      'Open Food Facts, a public product database, receives the number of a barcode you scan and, like any website, your IP address. Nothing else about you.',
      'If you paste a link to a recipe, our server opens that page and reads the recipe from it. The website, or TikTok for its videos, sees our server and not you. We store the recipe and the link when you save it, not the page.',
      'If you look for stores near you, the ZIP code you type goes to the public store list of the US Department of Agriculture, which runs on servers of the company Esri. Like any website, they see your IP address. We never ask your device where you are, and we do not save the ZIP code in your account. Links to maps, searches and weekly ads open those websites, which have their own privacy policies. A map or search link carries the name and address or city of the store.',
      "On the deals page, that ZIP code and up to 12 foods, from your list or everyday ones, also go through our server to Kroger, the grocery company, to find what its nearest store has on sale. Kroger doesn't learn who asks, and we keep neither the question nor the answer.",
      "If you press Shop on Instacart, the foods and amounts still on your list go through our server to Instacart, which makes a page from them. It doesn't learn from us who you are. That page is Instacart's, with its own privacy policy, and it can ask you to sign in there.",
      "On Android, Google's barcode scanner works on the phone itself. It can send Google technical data, such as the kind of device, a number for this installation and how well scanning went, but not your pictures.",
      "If you dictate a list or a meal in a browser, the browser's maker turns your voice into text. We receive only the text.",
      'Other players see your made-up chef name, best score of the week and outfit, only if you join the leaderboard. They never see your name, email or anything else. You can leave it at any time.',
      'Supabase and Anthropic work for us under contracts that let them use your data only to provide their service, and that make them protect it.',
      'We share data in other cases only when the law requires it.',
    ],
  },
  {
    title: 'On your device',
    lines: [
      'The app keeps you signed in, and keeps a copy of your kitchen, recipes, plans, lists and what you ate so it opens without a connection. It also remembers the recipe you are cooking, food you are still writing down and the ZIP code you last looked for stores in. Signing out removes all of it.',
      'Reminders are off until you turn them on. Your phone plans them itself.',
      'The camera and your photos are used only when you choose to scan or add a photo.',
    ],
  },
  {
    title: 'Your choices',
    lines: [
      'You can see and change nearly everything in the app, and turn AI features off in Profile.',
      'You can delete your account in Profile, or as the account deletion page explains. That removes everything listed above from our database at once. Copies in backups disappear as the backups expire.',
      'Depending on where you live, you may have the right to a copy of your data, to have it corrected, or to object to how it is used. You can also complain to your data protection authority.',
      contact,
    ],
  },
  {
    title: 'Children',
    lines: [
      `${brand.name} is not for children under ${MINIMUM_AGE}, and we don't knowingly keep their data. If a child has an account, tell us and we will delete it.`,
    ],
  },
  {
    title: 'Changes',
    lines: ['When this policy changes, the new version appears here with its date.'],
  },
];

export const termsSections: readonly LegalSection[] = [
  {
    title: 'The agreement',
    lines: [
      `These terms are between you and ${company.name ?? `the maker of ${brand.name}`}. By creating an account you agree to them. You must be at least ${MINIMUM_AGE} years old.`,
    ],
  },
  {
    title: 'What it costs',
    lines: [`${brand.name} is free. There are no purchases or subscriptions in the app.`],
  },
  {
    title: 'Recipes, allergies and food safety',
    lines: [
      'The recipes in the app, its cooking lessons, plans, swaps and answers are written by AI and can be wrong. Nobody has tested the recipes in a kitchen.',
      'You can add recipes from other websites for your own use. They belong to the people who wrote them, and we have not checked them.',
      `${brand.name} checks recipes against the allergies and diet you enter by the names of ingredients. It cannot see what is inside a packaged product or know about cross-contact. Never rely on it alone. Read every label, and ask a doctor when you are unsure.`,
      'Dates in the app are the ones you enter. They do not say whether food is safe. Decide for yourself, and cook meat, fish and eggs to a safe temperature.',
      `Prices are your own estimates and notes, or averages for US cities from the Bureau of Labor Statistics, which are not what a store asks today. The list of stores comes from the US Department of Agriculture and can be out of date. ${brand.name} is not connected with any store it names or links to. Check prices and offers with the store.`,
      `Nutrition values are estimates from USDA data and can leave things out. Calories are worked out from them, come from a product label or are what you typed. When a meal is read from a photo or a description, what it is and how much are guesses that you should check. They are general information, not medical advice. ${brand.name} is not a medical device and does not diagnose, treat, cure or prevent any medical condition. If you have a medical condition, follow the diet your doctor or dietitian gave you.`,
    ],
  },
  {
    title: 'Your account and content',
    lines: [
      'Keep your password to yourself. What you save stays yours, and you allow us to store and process it to run the app for you.',
      `Do not use ${brand.name} to break the law, to get around its limits, to reach other people\u2019s data or to disturb the service.`,
      'We may close an account that does. You can delete yours at any time.',
    ],
  },
  {
    title: 'The service',
    lines: [
      `We work to keep ${brand.name} available and correct, but we provide it as it is, without a promise that it will always work or that nothing is ever lost. AI features have daily limits and can be unavailable.`,
      `As far as the law allows, we are not liable for indirect damage from using ${brand.name}. Nothing here limits rights that the law gives you as a consumer, or liability that cannot be limited.`,
      `We may change ${brand.name} or these terms. We will tell you in the app before an important change.`,
    ],
  },
  {
    title: 'Credits',
    lines: [
      'Nutrition values come from the US Department of Agriculture, FoodData Central. Product details come from Open Food Facts, under the Open Database License. Food drawings are by Michael Bollin, Food Icon Pack, under CC BY 4.0, recolored. The photographs of meals come from Wikimedia Commons, and each photographer and license is named on the photo credits page.',
    ],
  },
  { title: 'Contact', lines: [contact] },
];
