# Roadmap

Each milestone ends with passing checks, a tested flow and updated docs.

## 1. Foundation: done

- Expo SDK 58, Expo Router, React Native Web, strict TypeScript
- Design system, responsive navigation, Kitchen page with live data
- Sign-up, email confirmation, sign-in, password reset, onboarding, preferences, account deletion
- All core tables with RLS, private photo storage, database tests
- Vercel, EAS Build, Submit and Update configuration
- A first slice of the kitchen: add an ingredient, view and filter by location

## 2. Kitchen management: done

- Edit, remove, change amounts, move and mark as used (with undo); log waste with a reason
- "Used it up" straight from Use first, and ordering by date
- Search, category filter, purchase date, notes and photos
- The design in [DESIGN.md](DESIGN.md) across every screen: five tabs, food pictures and the logo
- Barcode lookup: camera or typed number, product details, and memory of past corrections
- "Add several": typed or spoken words, or a photo, become a list to confirm before saving
- Shared AI plumbing: provider call, response validation, limits per person and in total, usage log

## 3. AI recipe discovery: built, except guest access and photos

- Find recipes from chosen food or the whole kitchen: meal, time, servings, shopping, equipment, leftovers
- Allergies, diets and dislikes checked by our own rules after the AI answers, on the server and in the app
- What is at home, short, past its date or missing, with unit conversion and any number of servings
- Make now, Almost there, Use it up and Saved, with filters for meal, time, difficulty and diet
- Missing ingredients to the shopping list in one tap, without repeating what is already on it
- Cook today on Home

Still to do:

- Guest access to Recipes without an account
- Recipe photographs, once a licensed library or an image service is chosen
- High-protein and budget filters, and nutrition. They need reliable data, not the AI's guess

## 4. Grocery management: in progress

Done:

- One current list: add with suggestions and amounts in words, sorted by aisle, crossed off with a tap
- Editing, removing, clearing, buying again, and saved lists to reuse
- What the kitchen already holds, shown next to each item
- Putting bought food into the kitchen, with a place and a date
- Estimated cost from people's own guesses, against their weekly budget
- Missing ingredients from a recipe

Next, with meal plans: a list for a whole week.

## 5. Meal planning

- Weekly calendar inside Recipes, moving and replacing meals, AI plans that reuse ingredients
- Shopping list from a plan

## 6. Cooking Mode

- Steps, timers, serving changes, substitutions and cooking questions

## 7. Production

- Notifications, product analytics, changing email address, dark mode review
- Automated browser tests in CI, security review, performance pass
- iOS and Android device testing, store listings, privacy policy

## Known gaps

- Photos show on the ingredient's own screen, not in the lists. Lists need small versions first, so
  they don't download full-size photos.
- Recipes have only been tested against a stand-in for the AI provider. Before release, read and cook
  real ones, and adjust the instructions in `suggest-recipes`.
- Allergy and diet checks go by the names of foods. They can't see inside a packaged product, and an
  allergy we have no word list for is only matched by its own name. The app says both.
- "Only cook with" and "What would you buy?" are requests to the AI, not checked limits. The app always
  shows what is really missing.
- "Add several" has only been tested against a stand-in for the AI provider. Before release, try real
  photos and sentences with an API key, and adjust the instructions in `suggest-ingredients`.
