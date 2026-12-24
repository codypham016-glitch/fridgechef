# Design references

Seven apps the product owner chose as references, and what each screen should learn from them.
[DESIGN.md](DESIGN.md) decides how things look. This file is about how they work.

Seen through store listings, help pages and reviews, not yet on the apps' own sites. Check a pattern
against the app before relying on its details.

## What to learn from each

| App          | Pattern                                                                                                           |
| ------------ | ----------------------------------------------------------------------------------------------------------------- |
| Samsung Food | Recipes that use what you have come first. A recipe or a week goes to the list at once.                           |
| KitchenPal   | Food by place. Buying suggestions from what ran out.                                                              |
| SuperCook    | Start from ingredients, not recipe names. Show recipes that are only a little short.                              |
| NoWaste      | Sort by date, name or category. Ask "do I have this?" quickly.                                                    |
| Paprika      | Tick ingredients off. Scale servings. What is in the pantry arrives already ticked.                               |
| AnyList      | Suggestions while typing. Categories by themselves. One tap crosses off, and recent items come back with one tap. |
| Cooklist     | Bought food moves into the kitchen. Lists hold only what is missing.                                              |

## By screen

**Kitchen.** Food grouped by place, with search, filters and order. Dated food can be acted on where it
is listed. Done, apart from photo recognition.

**Cook: finding a recipe.** Ingredients are the way in. Each recipe leads with its picture, name, time
and what you have, such as "6 of 7, missing cream", in words and not color alone. Say why it is
suggested. Allergies and diets are limits, never ranking.

**Recipe.** Large picture, times, difficulty, servings that rescale amounts, ingredients as a ledger
with what you have already ticked, missing ones that go to the list in one tap, then steps. One forest
button: Start cooking.

**Cook: the week.** Seven ruled days with breakfast, lunch and dinner. Meals move between days by
dragging, and by a menu for keyboards and screen readers. Show where an ingredient is used twice.

**Shopping.** The add line stays at the top and suggests as you type. Items sort themselves by aisle.
One tap crosses an item off, and it stays visible, struck through, until cleared. Bought food can go
into the kitchen. Costs are always called estimates.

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
