# Design references

Seven apps the product owner chose as references, and what each screen should learn from them.
SuperCook, Samsung Food and KitchenPal lead, for looks as well as behavior. [DESIGN.md](DESIGN.md) is
what we made of them.

Studied on December 24, 2026, from each app's own site and App Store pictures. Samsung Food's site
checks for automated visitors, so those notes come from its store pictures and Samsung's support pages.

## What we took from how they look

| From         | What                                                                                           |
| ------------ | ---------------------------------------------------------------------------------------------- |
| KitchenPal   | Colored header with place tabs, picture tiles with a days badge in the corner, orange + button |
| SuperCook    | Bold header holding a white search field, with a white sheet rounded over it, sideways rows    |
| Samsung Food | Light gray page, white groups, heavy sans headings, a picture beside each shopping item        |

Patterns only. The logo, colors, drawings and words are FridgeChef's own.

## What we took for motion

Studied on December 25, 2026, from public pages. ScreensDesign's own search needs its paid plan.

| From                                       | What                                                                                         |
| ------------------------------------------ | -------------------------------------------------------------------------------------------- |
| Duolingo                                   | A character that breathes and blinks at rest and reacts at once; confetti when a lesson ends |
| Material 3 Expressive (Android 16)         | Springs for movement, and neighbors that respond when something leaves                       |
| Mela, CapWords, Denim (Apple's 2025 picks) | Cooking steps that come forward one at a time, playful arrivals, smooth transitions          |
| Apple's motion guidelines                  | Brief and purposeful, never in the way, optional, and little of it on what people do often   |

## What to learn from each

**SuperCook.** Tap what you have, and the recipe count grows as you do. Every recipe says "You have all
4 ingredients". There is a filter for "Missing one ingredient", and "Do you have?" suggests the
ingredients that would unlock more recipes. It states its assumptions: salt, pepper and water.

**NoWaste.** Each row pairs a date in words with its place, like "Expires in 9 days, Fridge". Write,
Scan and Photo sit together as three equal ways to add food. Recipes come from what is in stock.

**KitchenPal.** Four questions run the kitchen: what you have, where it is, what to use, what to buy
next. Suggests recipes from food close to its date.

**Paprika.** Tap an ingredient to cross it off, and tap a step to keep your place. Cook mode dims the
other steps, shows "Step 3 of 6" and keeps the screen on. Servings scale by any number or fraction,
and scaled amounts carry over to the list. Adding a recipe to the list leaves out what the pantry
already holds in a large enough amount, and marks it "In Pantry".

**AnyList.** Suggests as you type and sorts items into categories. One tap crosses an item off, and
recent items come back with one tap. Categories can follow the order of your store. A range of days
turns into a list, all at once or item by item. Planned meals move by dragging, and a day can hold a
note such as "leftovers".

**Cooklist.** Pick meals and the list writes itself, with only what is missing. Purchases flow into the
pantry.

**Samsung Food.** Recipes that use your food come first, plans favor food close to its date, and a
whole week goes to the list at once.

## The four apps behind the remodel

Chosen by the product owner on December 26, 2026, to combine what they do. Read from their own sites and store pages.

| From       | What we took                                                                         | What we left out                          |
| ---------- | ------------------------------------------------------------------------------------ | ----------------------------------------- |
| Savora     | Recipes from a link or a video's caption, the week as a list                         | Folders, for now                          |
| PantryWise | What food at risk is worth, a match for every recipe, a list of only what is missing | A percentage: "5 of 6" says it plainly    |
| Ingrio     | Pick up to three foods to build a meal around, cook-now, swaps with what they change | Leaving the matching to AI                |
| Cal AI     | A day in one big number, protein, carbs and fat in three colors, label scans         | Guessed daily goals, streaks, weight loss |

Our own: the chef, the games, freshness on shelves, honest store comparison and a cooking lesson a day.

## By screen

**Today.** One dish for the next meal with the reasons for it, then the food to eat first and what can be done
with it, then what is past its date. Coming meals, the lesson, the list and the games follow. Done.

**Kitchen.** Food grouped by place, with search, filters and order. Dated food can be acted on where it
is listed. Writing, scanning and photos all add food. Done.

**Recipes: finding one.** Ingredients are the way in. Each recipe leads with its picture, name, time
and what you have, such as "6 of 7, missing cream", in words and not color alone. Filter by "Missing
one". Offer "Do you have?" for the few ingredients that unlock the most. Say what is assumed, and why
a recipe is suggested. Allergies and diets are limits, never ranking. Done, except "Do you have?".

**Recipe.** Large picture, times, difficulty, servings that rescale amounts, ingredients as a list
that says what is in your kitchen, missing ones that go to the list in one tap, then steps. The main button starts cooking. Done.

**Cooking.** One step at a time with "3 of 6", the rest dimmed, and the screen kept on. Ingredients
cross off with a tap.

**Recipes: the week.** Seven days with breakfast, lunch and dinner. Meals move between days by
dragging on a computer, and from the meal's own page everywhere else, which also suits keyboards and
screen readers. Show which fresh food goes into more than one meal. Done, apart from AnyList's day notes.

**Shopping.** The add line stays at the top and suggests as you type. Items sort themselves by aisle.
One tap crosses an item off, and it stays visible, struck through, until cleared. Bought food can go
into the kitchen. Costs are always called estimates. "Where to buy" groups the list by the store that was
cheapest, from people's own prices, and shows nearby stores with their weekly ads. Done.

**Profile.** Plain settings, nothing more.

Leave room for store integrations by keeping "bought" as its own step between list and kitchen. Don't
build them in the MVP.

## What people say about kitchen apps

From articles, studies and store reviews read on December 26, 2026. Reddit doesn't open for automated visitors, so
none of its threads were read, and neither were TikTok videos.

| What comes back again and again                       | What we do about it                                                 |
| ----------------------------------------------------- | ------------------------------------------------------------------- |
| Keeping the pantry up to date is where people give up | Fridge check: tap only what is gone, all at once, with undo         |
| Deciding what to cook is harder than cooking it       | One dish with its reasons, and "Something else"                     |
| Food is forgotten at the back                         | "Eat me first", with cooking, freezing and using it up right there  |
| Leftovers are thrown away                             | "Any leftovers?" after cooking puts them in the kitchen with a date |
| People cook the same few dishes                       | Your usuals, first in Recipes                                       |
| Apps scold about waste                                | Throwing something away never breaks a streak, and nobody is blamed |

## Still open

Recipes from AI or a link have no photograph and show a recipe card. Add a photo only when it is freely licensed
and really shows the dish.

## What we took from food companies' websites

- **HelloFresh**: a page of wide bands, how it works shown in moving pictures, questions answered on the page.
- **Blue Apron**: tiles of food you can act on, close together, instead of text about food.
- **Samsung Food**: one block per feature, each with its own color and screen, and a full footer.
- Left out: reviews, awards, customer counts and discounts. We have none, so we show none.
