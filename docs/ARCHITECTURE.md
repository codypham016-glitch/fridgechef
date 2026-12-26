# Architecture

```
app/            Routes only: compose components, hold screen state
components/     UI. common/ is the design system; the rest is grouped by feature
features/       Rules, form schemas and React Query hooks for each area
services/       The only code that talks to Supabase
hooks/ utils/ constants/ types/
supabase/       Migrations, database tests, Edge Functions, email templates
```

Dependencies point downwards: `app → components → features → services`. A screen never calls
Supabase directly.

## Decisions

**One app, three layouts.** `useBreakpoint` gives `mobile` (under 768px), `tablet` or `desktop`
(1100px and up). `constants/navigation.ts` lists the four sections once, and `AppNavigation`
renders them as bottom tabs, an icon rail or a sidebar.

**Route guards.** `useAccountStatus` reduces session and profile to one status, and
`app/_layout.tsx` maps it to the part of the app that is open: sign-in, onboarding, or the main
tabs. `auth/callback` and `reset-password` are always reachable because emails link to them.

**Public pages** (`/privacy`, `/terms`, `/support`, `/delete-account`) are outside the guards, because the
stores link to them. On the web, a signed-out visitor at `/` sees `/welcome`. The legal texts in
`features/legal/pages.ts` describe what the code does, so change them with it.

**The tour** (`/tour`) is public too. It is drawn live from the theme and the app's own parts instead of being
a recording, so a new look shows up in it. Everything in a picture follows from one clock
(`components/tour/clock.tsx`), which makes pausing and jumping only a matter of setting the time. The
chapters and their words are in `features/tour/chapters.ts`. Show only what the app does, and change the
picture when a screen changes.

**Email links carry a token hash,** so confirming on a phone works even if sign-up happened on a
laptop. Supabase's default `?code=` links are handled too, but only in the same browser.

**Sessions** are kept in Keychain/Keystore on mobile. SecureStore values should stay under 2 KB, so
`chunked-storage.ts` splits them and switches over last, which makes an interrupted write harmless.
Browsers use localStorage.

**Tenant isolation is the database's job.** Every row has `user_id`, and RLS compares it to the
signed-in user. Child rows reference parents by `(parent_id, user_id)`, so attaching a row to someone
else's recipe is impossible, not just disallowed. `anon` has no table access.

**Unknown stays unknown.** A missing quantity, price or nutrition value is NULL and shown as absent.
Every use-by date records whether it was printed on a label, entered by the user or estimated by AI.

**Nutrition is worked out, never stored or asked from the AI.** `features/nutrition/` adds up ingredients with
`constants/nutrition-foods.ts`, which `scripts/build-nutrition.mjs` writes from the USDA's SR Legacy table. A
food without its own entry is unknown, never "something similar", and a lower bound never proves that
something is low. The AI gets food goals as wishes and may not write about health. Don't add claims that food
prevents or treats anything.

**The cookbook is code** (`constants/cookbook.ts`). Each person's copy gets an id worked out from theirs, and is only
stored once they save, plan or cook it (`useKeepRecipe`), so the same recipe has one id before and after.

**Recipes from a link** are read by the `import-recipe` function, because browsers can't open other sites. It takes
the recipe that websites publish for search engines (JSON-LD). Without one it reads the lists under the page's
"Ingredients" and "Instructions" headings. For TikTok it takes the caption. It stores nothing, refuses private
addresses at every redirect and stops at a size and a time limit. People check the result before saving.

**What someone ate** is in `food_log`, with the numbers as they were that day, so changing a recipe never changes the
past. They are worked out by `features/diary/`, never by AI, and the diary is never sent to it.
`assets/data/dishes.json` has 5,250 foods and dishes with their usual amounts, written by `scripts/build-dishes.mjs`
from the USDA's FNDDS table. It loads only where food is searched.

**A meal from words or a photo** becomes a list to confirm. `features/diary/meal-words.ts` reads words on the device,
and only what it doesn't know goes to `read-meal`. That function names foods and judges grams for a photo, words or
a correction ("no rice"), and copies nutrition labels. `findDescribed` then looks the calories up in the table. A food
that isn't there has none. Nothing is saved before the person confirms.

**Water, exercise, weight and waist** are in `body_log` and `exercise_log`, always metric. `add_water` adds in the
database, so quick taps and two devices never lose a glass.

**What things cost** is worked out in `features/shopping/meal-cost.ts`. Only things with a price in every compared
store decide which is cheapest, for the same amount. `constants/price-averages.ts` has the US averages and their month.

**"Ready to cook" is conservative.** `get_kitchen_overview` counts a recipe only if every essential
ingredient is present in at least the required amount and the same unit.

**Freshness describes dates, not safety.** `features/inventory/freshness.ts` owns the thresholds.
Never add wording that suggests food is safe or unsafe because of a date.

**React Query owns retries,** so retries in the Supabase client are off. Everything derived from
inventory is cached under `kitchenKey`; invalidating it refreshes the list, "Use first" and the counts.

**Offline, people see what was there last time.** `services/offline-cache.ts` keeps the query cache on the
device, one copy per account, and marks it stale so every screen checks for news. Signing out removes it.
Crossing off the shopping list waits for a connection, even through a restart. Every other change fails at
once and says so. If renewing the session gets no answer, the last session counts after 1.5 seconds.

**A lost reply must not make a double.** The form picks the id of a new row, or a request id, and sends the
same one when someone tries again. The database keeps the first.

**Unfinished input** in the ingredient form and "Add several" is kept with `useDraft` until it is saved or
cancelled.

**Errors are reported to our own database,** without a third party. `error-reports.ts` leaves out expected
ones, such as a lost connection, and removes names, numbers and addresses before sending.

**AI needs permission.** `AiGate` asks before the first use and `askForData` refuses without
`ai_allowed_at`. What it says has to match what the functions send, and the privacy policy.

**Secrets live only in Edge Functions.** Each function verifies its caller with `requireUser` before
using the service role.

**AI suggests, people decide.** Every AI feature goes through `askForData` in
`supabase/functions/_shared/ai.ts`, which checks the limits, logs the request, calls the provider and
validates the answer. `start_ai_request` counts and records in one locked step, so requests sent
together cannot pass a limit. The log holds tokens and outcomes, never content.

`suggest-ingredients` saves nothing. A photo answer has no field for amounts, an amount from text is
kept only if the words quoted for it are really in the text, and uncertain food starts unticked. The
app validates the answer again, then the person confirms it.

**Recipes: the AI proposes, our rules decide.** `suggest-recipes` reads the kitchen, allergies and
preferences itself, so an app that was changed or is out of date can't skip them. Every answer goes through
`_shared/food-rules.ts`, which drops a recipe if a title, ingredient or step names something the person
avoids, or if the AI's own allergen list does. The app runs the same file again when showing recipes, so a
new allergy hides old suggestions at once. A saved recipe stays, with a warning. These rules go by names,
so the app never promises that a recipe is safe.

**What is missing is worked out, never stored.** `features/recipes/match.ts` compares a recipe with the
kitchen each time it is shown. Amounts it can't compare say "check it's enough", and food past its date
doesn't count as something to cook with. Suggestions make room for newer ones, unless saved, planned,
in a saved week or cooked.

**The rescue streak is worked out, never stored.** `features/rescue/streak.ts` reads which dated food was used
up and when, so undoing takes a rescue back. A rescue is food used up by its date while the app says to use
it first, and one keeps a week. A week in which nothing came due changes nothing. Using food after its date
never counts, and throwing it away never costs anything: a streak must not be a reason to eat old food.

**Every kitchen is described by its owner.** `user_preferences` holds appliances, food that never runs out, named
places and a note, and `features/kitchen/setup.ts` has the rules. Empty means "not told", so nothing is
flagged. Food someone always has counts as at home in every recipe and in the week, unless what is there is
past its date. A recipe that names a missing appliance says so, and isn't offered on Today. The
note goes to the AI with every request for recipes, a plan or help. It never replaces the allergy list, which
is what recipes are checked against. `ingredients.spot` holds the name of a place as words, so removing a
place leaves its food alone.

**The week shares one kitchen.** `features/planner/week.ts` goes through the planned meals in the order
they are cooked and takes food away as it is used, soonest date first. Food whose date passes before a
meal doesn't count for it. What is left over at the end is one list of what to buy.

**Cooking lives on the device.** `features/cooking/session.ts` holds one session: a copy of the recipe, the
step and the timers, which store when they end instead of counting down. `CookingProvider` sits above the
screens, so timers ring anywhere, and saves every change per account. The database hears about it once, at
the end: `finish_cooking` uses the session's id, so sending it again after a lost reply changes nothing.

**The phone plans its own reminders.** `features/reminders/plan-reminders.ts` works out the next 14 days from
the kitchen, the week and the list. `ReminderSync` replaces what the phone has planned whenever one of them
changes, and clears it after signing out. There is no push server, so the web has no reminders.

**A screen that fails stays alone.** `ScreenBoundary` wraps every screen. On the web a screen is downloaded
when it first opens, and without it a lost connection would blank the whole app.

**Plans: the AI fills empty slots.** `suggest-plan` sends the empty meals and the recipes that pass today's
limits, and gets back which dish goes where, with new recipes where it needs them. New recipes go
through the same checks as in `suggest-recipes`. A slot whose dish was thrown out stays empty, and the
app says so. `store_meal_plan` saves everything or nothing and never replaces a meal.

**A game is rules, a loop and a drawing.** `features/games/fridge-catch.ts` holds the rules without any drawing:
`planDrops` decides at the start what falls and makes sure all of it can be caught, `advance` moves a round on.
`components/games/fridge-catch.tsx` runs them for each frame and moves a few reused views. The layout of the
field is the same on every screen, so scores can be compared.

`features/games/kart.ts` works the same way for Produce Kart. A step gives back a new race with the `events` that
happened in it, and the screen turns those into words and sounds. Tracks are data: a length, a seed and what can be in the way.
Change a seed or a length and old ghosts no longer fit, so give the track a new id as well.

**Seasons are data.** `features/games/seasons.ts` lists what falls and what the chef wears by month. A new season
also needs its window in `kitchen-scene.tsx`, its outfits, and rows in `game_gifts`.

**The leaderboard shows made-up names only.** The game tables are closed, and `get_game_home` answers with a name
from our own word lists, a score and an outfit. Someone is on the board only after joining. Points are counted
on the device, so `finish_game` can only refuse what is impossible: too many points, or a round that was too
short. That is enough while nothing of value can be won.

**Gifts are given by the database.** One daily gift per day in the person's own time zone, in a fixed order, and
gifts for meals cooked and food used in the days before its date. Food used after its date never counts.

**The cheapest store comes from people's own prices.** `price_notes` keeps what someone paid, where and for
which size, and `features/shopping/prices.ts` compares them by size where the units allow it. The app never
shows a price that nobody wrote down. Live prices of all stores have no free, permitted source (checked
December 2026): Kroger's API forbids comparing its prices with other retailers, Instacart's forbids several
stores' prices on one screen, Open Prices has too few US stores, and other chains offer no open API.

**Nearby stores come from a public list.** `services/stores.ts` asks the USDA's list of stores that take SNAP,
which needs no key and has every brand, but no prices. It looks within 5 miles, then 25,
50 and 100, until it has five supermarkets, and the Kroger search steps out to 15, 40 and 100 miles. The app sends the ZIP code people type and never
asks for the device's location. The ZIP code stays on the device until sign-out.

**Deals come from the stores themselves.** `/shopping/deals` has two sources. Kroger, with its other chains such as
Ralphs, Fred Meyer and King Soopers, is the only US grocer with an open, free feed of sale prices. The `kroger-deals`
function asks it for the foods on the list, with keys in `KROGER_CLIENT_ID` and `KROGER_CLIENT_SECRET`. Without them it
answers `off` and the app leaves the section out. Kroger's rules: show names and prices unchanged, never beside other
retailers' prices, store nothing. So the page shows no other prices, and the answer never goes into the copy on
the device. The limit is 10,000 product searches a day, up to 12 for one visit.

**Other stores' live prices are one tap away, on Instacart.** `instacart-list` turns the open items into a page there,
where people pick a store. Its terms forbid showing several stores' prices on one screen, so the app shows none. The
list is sent only when someone presses the button, and an unchanged list reuses its page. With
`INSTACART_TEST_EMAIL` set, the function uses Instacart's test server and only that account sees the button. The
button's look and words are Instacart's rules, not ours.

There is no open feed of weekly ads for the rest, so `constants/store-chains.ts` holds each chain's own page. Looked at
again on December 26, 2026: services that sell weekly ads by ZIP code copy them from Flipp or the stores without saying
they may, Walmart's needs an approved affiliate account, and MealMe sells store prices under a contract.
Other stores get a web search for their ad. Check these addresses now and then, because stores move them.

## Differences from the PRD's suggested schema

- `planned_meals` is the calendar itself, without a plan around it: one row is one meal on one date.
  `meal_plans` holds saved weeks, with their meals in `meal_plan_meals` as days 0 to 6. The PRD's start
  and end dates went away, because a saved week can start on any day.
- `ingredients.consumed_at` supports "mark as consumed" without losing history.
- `planned_meals`, `recipe_ingredients` and `shopping_items` carry `user_id` for the isolation above.
- Each person has one current shopping list, created by the first item and kept unique by an index.
  Other lists are saved copies. Items that leave the list keep `cleared_at`, which is the history
  behind "Buy again".
- Adding, saving and putting away are SQL functions, so each happens completely or not at all.
- `features/shopping/foods.ts` guesses aisles and storage places. A person's own history comes first.
- `user_preferences` is keyed by `user_id`, and notification settings are separate columns, off by
  default.
- `ai_requests` is extra: usage and cost for the AI features, closed to app users.
- `cooking_history.recipe_title` keeps history readable after a recipe is deleted.
- Times are named `prep_minutes` and `cook_minutes`.

## Design system

[DESIGN.md](DESIGN.md) decides how everything looks and reads. This is how the code carries it out:

- Tokens are in `constants/theme.ts`, and components never use raw colors. Text pairs are tested for
  WCAG AA contrast.
- `components/common/tab-screen.tsx` is the frame of the main sections: a wall in the room's color, an awning, the floor. `Screen`
  frames forms and details. `list.tsx` has `Section`, `ListCard` and `ListRow`, and `grid.tsx` the tiles.
- `constants/groceries.ts` lists the groceries people can pick from: foods, their types, and brands that make
  them. Add one there and it can be searched, suggested, drawn and sorted into an aisle.
- The shopping list has one line for brand and food ("Oatly oat milk"). `splitBrand` takes them apart, and
  only for a brand that is listed for that food. The kitchen has a column for the brand.
- A type marked `same` stands in for its food in recipes (`matchKeys`): whole milk is milk, oat milk is not.
- `findDrawing` matches a food's name to a drawing in `constants/food-drawings.ts` or `food-art.ts`. It
  returns nothing rather than a near miss, and `FoodPicture` then shows the category's icon.
- Hovering and pressing change opacity slightly. Going further drops text below AA contrast.
- In browsers the date field shows words, with the real date input lying transparent on top. Tapping
  it opens the device's own picker.
- App icons, splash and favicon are drawn from `assets/brand/mark.svg` by `scripts/apply-brand.mjs`.

Use `Touchable` for anything pressable. With `href` it is a real link on web, so opening in a new tab
and screen readers work.

## Conventions

- `vercel.json` sets a Content Security Policy. A new outside service has to be added there, and the
  browser tests fail when something is blocked.

- Files uploaded to Storage go directly in `<user id>/<file>`, with no subfolders. Account deletion
  relies on it.
- Dates without a time are `YYYY-MM-DD` strings (`DateKey`), never `Date` objects, so they cannot
  shift between time zones.
- Error text says what failed and what to do. Raw server messages are never shown.
- Do not ship a control that does nothing. Unbuilt sections use `ComingSoon`.
