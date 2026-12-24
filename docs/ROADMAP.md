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

## 3. AI recipe discovery

- Generation from inventory, with allergies and diets enforced outside the prompt as well
- Make Now, Almost There, Shopping Required and Use It Up
- Recipe details, saving, favorites, filters, leftovers
- Guest access to Recipes without an account
- Recipes that fit today, and recipe photographs

## 4. Grocery management: in progress

Done:

- One current list: add with suggestions and amounts in words, sorted by aisle, crossed off with a tap
- Editing, removing, clearing, buying again, and saved lists to reuse
- What the kitchen already holds, shown next to each item
- Putting bought food into the kitchen, with a place and a date
- Estimated cost from people's own guesses, against their weekly budget

Next, once recipes exist:

- Missing ingredients from recipes, compared with what is at home, including unit conversion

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

- Recipes says it isn't ready yet, and Home has no suggested meals. Its content arrives with milestones 3 and 5.
- Photos show on the ingredient's own screen, not in the lists. Lists need small versions first, so
  they don't download full-size photos.
- Guest access waits for milestone 3, when there will be something for guests to try.
- "Add several" has only been tested against a stand-in for the AI provider. Before release, try real
  photos and sentences with an API key, and adjust the instructions in `suggest-ingredients`.
