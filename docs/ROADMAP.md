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
- "Used it up" straight from Today, and ordering by date
- Search, category filter, purchase date, notes and photos
- The design in [DESIGN.md](DESIGN.md) across every screen: food pictures and the logo
- Barcode lookup: camera or typed number, product details, and memory of past corrections
- "Add several": typed or spoken words, or a photo, become a list to confirm before saving
- Shared AI plumbing: provider call, response validation, limits per person and in total, usage log

## 3. AI recipe discovery: built, except guest access

- Find recipes from chosen food or the whole kitchen: meal, time, servings, shopping, equipment, leftovers
- Allergies, diets and dislikes checked by our own rules after the AI answers, on the server and in the app
- What is at home, short, past its date or missing, with unit conversion and any number of servings
- Make now, Almost there, Use it up and Saved, with filters for meal, time, difficulty and diet
- Missing ingredients to the shopping list in one tap, without repeating what is already on it
- What to cook next on Today

Still to do:

- Guest access to Recipes without an account
- A budget filter. It needs real prices, not the AI's guess

## 4. Grocery management: done

- A grocery page with types and brands, for the kitchen and the shopping list
- Anything that is not in the list can be typed in, with its brand
- One current list: add with suggestions and amounts in words, sorted by aisle, crossed off with a tap
- Editing, removing, clearing, buying again, and saved lists to reuse
- What the kitchen already holds, shown next to each item
- Putting bought food into the kitchen, with a place and a date
- Estimated cost from people's own guesses, against their weekly budget
- Missing ingredients from a recipe, or from a whole week
- Where to buy: prices people write down, the cheapest store for each item, and grocery stores near a ZIP code
  with links to their weekly ads

- Deals near you: what the nearest Kroger store has on sale from the list, once its key is set. Tested only with
  answers shaped like Kroger's documentation until then

Left out: live prices and deals of every store inside the app. No permitted source has them all, see
[ARCHITECTURE.md](ARCHITECTURE.md).

## 5. Meal planning: done

- My week, inside Recipes: seven days from today with breakfast, lunch and dinner, and later weeks
- Add, move, replace and remove meals, change servings, undo. Dragging with a mouse on wide screens
- The kitchen shared out over the week, so food used on Monday is gone on Tuesday
- One tap puts everything the week lacks on the shopping list
- Plan for me: AI fills the empty meals, with the same allergy and diet checks as recipes
- Saved weeks to use again, and Coming up on Home

Left out on purpose: snacks, notes on a day, and planning to a budget, which needs real prices.

## 6. Cooking Mode: done

- One step at a time, with its ingredients and amounts, and the screen kept on
- Several timers at once that ring anywhere in the app, and go on after a pause or a restart
- Changing servings while cooking, crossing off ingredients, pausing and resuming from Home
- Works without a connection once it has started
- Ready to eat: how it was, and what is left. Updates the kitchen and ticks off the planned meal
- Ask a question: swaps and cooking questions, with swaps checked against allergies, diets and dislikes
- Dishes people loved or don't want again steer later suggestions

Left out: reading steps aloud and moving through them by voice.

## Rooms: done

- A new look on the same foundation: every section in its own color, a floating navigation with one + for everything
- Today: one dish for the next meal with its reasons, and the "Eat me first" box with cook, freeze and used up
- Fridge check: tap what is gone, clear it all out at once, put it on the list, undo
- Leftovers after cooking go in the kitchen with a date, and never count as an ingredient
- Your usuals in Recipes, and the arrow keys in Cooking Mode
- A photograph for every dish in the cookbook

## 7. Production

Done:

- Reminders on phones, planned by the phone itself: one a morning at most, and Sunday evening for planning
- Cooking timers that ring while the app is in the background
- Changing the email address, confirmed from both addresses
- "Your data", a plain page about what is kept and where it goes
- Types, lint, tests, database tests and a web build on GitHub after every push to `main`

- Release work: offline use, safe retries, drafts, AI permission and reporting, error reports
- An animated tour of every feature, to watch, skip or open again from the website, Profile and an empty kitchen
- Website: landing page, privacy policy, terms, support and account deletion
- Security headers, separate development, staging and store builds, and a check of the release settings
- Browser tests of everyday tasks, on GitHub for every pull request

What is left before the stores is in [RELEASE.md](RELEASE.md).

## 8. Nutrition: done

- Optional food goals: balanced, plant-forward, heart-conscious, more fiber, active days. No medical
  conditions or weight goals
- An estimate per serving from USDA values, never from the AI, that names what it couldn't count
- "Why this recipe", from the kitchen, the time and the goals
- Nutrition insights for a planned week: food groups, variety, goals and ideas that respect allergies
- Recipe filters by goal, and values per 100 g on a food's own page

Still to do:

- More foods. The table has 197, so unusual ingredients show as not counted. Add them in
  `scripts/data/nutrition-foods.txt`
- Cooked and leftover food has no values. Raw ones would be wrong for it

## 9. Happy fridge: done

- The chef on Home reacts to what is in the kitchen, and cheers when food is used in time
- A weekly rescue streak, kept by using up one thing by its date

Idea for later, not decided: a weekly mystery ingredient.

## 10. Games: Fridge Catch in winter is done

- A 30-second game with a weekly leaderboard, a daily gift, outfits and kitchen decorations
- Gifts for cooking and for using food in time
- Bubbles with help, perfect catches and a dinner rush at the end
- Sounds of our own in both games

Next: spring, summer and fall, then Soup Stack and Snack Match. The tour doesn't show the game yet.

## 11. My kitchen: done

- Appliances, food you always have, your own names for places, and a note in your own words
- Asked during setup, and open to change from Kitchen and Profile
- Used in recipes, the week, what to buy and every AI request

Still to do: choosing a named place while putting shopping away or adding several.

## 12. The remodel: done

- New look: shelves, lists without cards, a new logo, and the name in one place (`constants/brand.json`)
- A cookbook that works without AI, with a licensed photograph for every dish. It started with 35 dishes
- Pick up to three foods, how many servings the kitchen can make, and swaps with what they change
- Compare what is missing by store, from people's own prices and US averages, then make the list
- What food to use this week is worth
- What I ate: calories, protein, carbs and fat from recipes, foods, scanned labels or typed in
- Faster ways to write down a meal: a photo, a description, a nutrition label, own foods and one-tap repeats, with
  corrections in words. Daily numbers, days in a row, water, exercise, weight and waist
- Recipes from a link, a TikTok caption or pasted text
- A cooking lesson a day, 30 in all, with a drawing for every step
- Produce Kart, with three tracks, jumps, eggs to throw, four rivals and a ghost of the best run

Still to do:

- Instagram, YouTube and Facebook don't let us read their posts, so people paste the words
- Try photos of real meals and labels once the AI key is there. So far only fixed test answers have been through it
- Apple Health and Google Health Connect. They need native code and an installed app on a real phone
- Meal photographs for the six dishes without one
- Nobody has cooked the 35 dishes from these pages yet

## 13. Cuisines to specialize in: done

- 147 dishes in the cookbook, for breakfast, lunch, dinner, snacks and dessert, from 14 cuisines
- Choose cuisines: their dishes come first in Recipes and on Today, which says so
- A page for each: what to cook next from easy to hard, how many you cooked, what to keep at home, how its
  cooking works, and new recipe ideas in that cuisine

## Known gaps

- Reminders and background timers have only been tested against a stand-in for the phone. On Android 14 and
  later, timers can come a few minutes late until someone allows exact alarms in the phone's settings. On
  an iPhone set to silent, a timer in the background shows but makes no sound.
- On the web, timers ring only while the page is open, and up to a minute late in a tab in the background.
- The timer sound, vibration and keeping the screen on have not been tried on a real phone.
- "Ask a question" has only been tested against a stand-in for the AI provider. Before release, read real
  answers, above all about food safety, and adjust the instructions in `cooking-help`.

- AI plans have only been tested against a stand-in for the provider. A plan is one long answer and the
  server stops it after 125 seconds. Before release, time a plan of 14 meals with the chosen model, and
  lower `MAX_NEW` in `suggest-plan` if it comes close.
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
