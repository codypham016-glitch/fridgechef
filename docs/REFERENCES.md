# Design references

Seven apps the product owner chose as references, and what each screen should learn from them.
[DESIGN.md](DESIGN.md) decides how things look. This file is about how they work.

Studied on December 24, 2026, from each app's own site, except Samsung Food. Its site checks for
automated visitors, so those notes come from Samsung's support pages and store listings.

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

## By screen

**Kitchen.** Food grouped by place, with search, filters and order. Dated food can be acted on where it
is listed. Writing, scanning and photos all add food. Done.

**Cook: finding a recipe.** Ingredients are the way in. Each recipe leads with its picture, name, time
and what you have, such as "6 of 7, missing cream", in words and not color alone. Filter by "Missing
one". Offer "Do you have?" for the few ingredients that unlock the most. Say what is assumed, and why
a recipe is suggested. Allergies and diets are limits, never ranking.

**Recipe.** Large picture, times, difficulty, servings that rescale amounts, ingredients as a ledger
that says what is in your kitchen, missing ones that go to the list in one tap, then steps. One forest
button: Start cooking.

**Cooking.** One step at a time with "3 of 6", the rest dimmed, and the screen kept on. Ingredients
cross off with a tap.

**Cook: the week.** Seven ruled days with breakfast, lunch and dinner. Meals move between days by
dragging, and by a menu for keyboards and screen readers. Show where an ingredient is used twice. A day can hold
a note, such as eating out.

**Shopping.** The add line stays at the top and suggests as you type. Items sort themselves by aisle.
One tap crosses an item off, and it stays visible, struck through, until cleared. Bought food can go
into the kitchen. Costs are always called estimates. Done, apart from what recipes and plans will add.

**You.** Plain settings, nothing more.

Leave room for store integrations by keeping "bought" as its own step between list and kitchen. Don't
build them in the MVP.

## Where the brief and DESIGN.md disagree

The reference brief came after DESIGN.md, which says to follow DESIGN.md and to say so.

| The brief asks for                          | What we do                                             |
| ------------------------------------------- | ------------------------------------------------------ |
| Home dashboard with overview and previews   | Home stays folded into Kitchen. No figures panel.      |
| Separate Discover, Meal Planner and Profile | Four tabs. Discover and the planner live in Cook.      |
| White cards, ingredient cards               | Ruled lists, and one raised block per screen at most.  |
| Sans-serif headings, orange accent          | Fraunces headings. Honey and clay only show time left. |
| Category icons                              | Category names in words.                               |

Both ask for real food photography. Recipes need a licensed source or an image-generation service
before milestone 3 can show it.
