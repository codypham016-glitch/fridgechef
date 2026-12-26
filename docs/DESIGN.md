# Design direction

How FridgeChef looks and reads. Read it before building or changing a screen. It replaces the earlier
"kitchen ledger" direction: the product owner chose the apps in [REFERENCES.md](REFERENCES.md) as the
visual reference, gave us the logo, picked the "Little chef" look, and on December 26, 2026 asked for the app to be completely different on the same
foundation.

## The idea

A home with rooms, not a dashboard. Every section is a room in a color of its own: a wall with a very big
title, a striped awning, and a pale floor with the content. You know where you are before you read a word.
Food is always shown as a picture with its name, and the next thing to do with it is one tap away. The little fridge from the logo is a character who talks you through
your food, and the food itself has faces.

## Rooms

| Room     | Color       | Pages in it                                       |
| -------- | ----------- | ------------------------------------------------- |
| Today    | Butter      | Today, games, onboarding, signing in              |
| Kitchen  | Mint        | Kitchen, fridge check, everything about one food  |
| Recipes  | Soft orange | Recipes, the week, good for you, cooking, lessons |
| Shopping | Rose        | The list, stores and prices                       |
| Me       | Sky         | Profile, settings, what I ate, nutrition          |

- `rooms` in `constants/theme.ts` has a `wall`, a `stripe` for the awning and a `floor`. `Screen` finds its room
  from the page's address, `TabScreen` is told. The title goes on the wall: pass `title`, don't write a heading.
- `Awning` is the one decoration. Only between a wall and what lies under it, never on a card.
- The navigation is dark forest: a floating bar with the orange + in the middle on phones, a sidebar with an
  orange "Add" button on wider screens. The current room lights up in its own color. Profile is in the corner on phones.
- The + opens `/add`, every way to add something in one place. Don't put more add buttons on a page.
- Today answers one question, "What's for dinner?", with one dish and the reasons for it. "Something else"
  brings the next. It is never a list.

## The chef

- `Chef` and `ChefSays` in `components/common/chef.tsx`. One chef on a screen, never two.
- Four moods. `happy`: every day. `cheering`: something went well. `worried`: food to use very soon, or
  something that didn't work. `sleepy`: nothing to do yet.
- It says one short, useful thing, always in words. The drawing is decorative for screen readers.
- It guides the tour, looking over the top of each screen, and its mood follows what happens there.
- Cute comes from its shape: a soft body with a heavy, round bottom, stubby arms and feet, big eyes set low
  and far apart, round cheeks and a small mouth. It is our own character. Never borrow the ears, tail, marks,
  colors or poses of a known one.
- It never stops. It sways, breathes, looks around and gestures, each at its own pace. A rest is a small move.
- It belongs in greetings, empty screens and finished meals. Not in lists, forms or error messages about
  someone's account.
- It never jokes about food that is past its date, and never says food is safe.

- It wears what someone picked in the game, or the outfit of the season. Outfits are drawn in
  `components/common/chef-outfit.tsx`: a hat, and something around the neck. The face always stays free.

## Prices, calories and lessons

- A price says where it is from: "Your price" with its date, or "US average" with its month. What has no price is
  named and not counted. Something is only "on sale" when the store itself says so today,
  with its own words and both prices. Never beside another store's prices.
- Calories are a big number and three colors, for people who want them. The app never suggests a daily number,
  never praises or scolds, and shows no zeros on an empty day. The only streak counts days written down, whatever
  was eaten. No gifts or ranking for eating, no goal weight, and exercise never earns food.
- Writing down a meal takes as few taps as possible: photo, words, barcode or search, then one list to confirm.
  A guess says so, and what the app isn't sure of starts unticked. Calorie screens lie on sky blue.
- Say "at least" when something could not be counted.
- Every step of a lesson has a title, how to do it, and a drawing of exactly that step. All of them are drawings, in the
  style of the food drawings, and never photos or AI pictures. They are put together from the hands, tools and signs in
  `scripts/lesson-art`: change `scenes-1.mjs` or `scenes-2.mjs`, then run `node scripts/build-lesson-art.mjs`. A drawing
  must show the right technique. A wrong way is crossed out, and never told by color alone.
- A lesson is one skill: why, a few steps, something to try and one question. A wrong answer gets the reason, not
  a red cross. Lessons don't expire and nothing is lost by skipping a day.

## Good for you

- What foods are good for, by topic, in `constants/food-facts.ts`. Each fact has a source that was read, and says how
  sure it is. It says no more than the source: "had a lower risk", never "prevents". Nothing about losing weight.
- It encourages by showing something good to eat next: what is already in the kitchen, dishes, and one tap to
  the shopping list. It never calls a food bad or tells someone off.
- "Dishes that do you good" follows a fixed rule, `doesGood` in `features/good-for/good-for.ts`. Only those get
  facts on their page, so a dish full of cheese isn't sold as healthy because it has spinach in it.
- Foods that go against someone's allergies, diet or dislikes are left out. Where medicine matters, the page says so.

## Games

- Produce Kart (`/kart`) is open without an account and keeps the best run on each track on the device, which
  comes back as a ghost. Its karts and drivers are food and our chef, with the shared colors in
  `constants/game-art.ts`. Every part has a good and a weak side.
- Three tracks, each a place in the kitchen with its own wall, colors and trouble. A track is always laid out the
  same, so people can learn it. The first is the easiest. Nobody wins by pressing buttons at random.
- There is always something good to go for, not only things to avoid: blueberries, lunch bags, jumps, bubbles.
- Everything a game does is told three ways: a drawing, a word or two that rise up, and a sound. The sounds are our own
  (`scripts/build-game-sounds.mjs`), can be turned off on the game's screen, and never carry anything alone.
- Fridge Catch has one scene, the chef's kitchen, in `components/games/kitchen-scene.tsx`. It has its own colors in
  `constants/game-art.ts`, with the ink outline of everything else.
- Cute through simple, round shapes, dots for eyes and one clear expression. Everything is drawn by us. No
  characters, names or sounds that remind of a brand or another game.
- Fresh food smiles. Mold is told by its fuzzy shape, stink lines and a grumpy face, not only by green. This
  is the only place where spoiled food gets a face.
- A catch answers at once: the chef cheers and dips, and the points rise from the basket. The rules under
  Motion are for the rest of the app: a game moves all the time. With less motion there is no snow, wobble,
  dip, shaking or streaks.
- The games page may show more than one chef, because the outfits and the leaderboard are about them.
- Gifts are fixed and shown beforehand. No chance, no countdown, no lost streak, nothing for eating less.
  Every gift can be had without playing.

## Logo

- The chef in `assets/brand/mark.svg`, with the name in live Gabarito letters beside it. The product owner may
  still change the name: edit `constants/brand.json`, then run `node scripts/apply-brand.mjs`, which also draws
  the app icons and the favicon. Never type the name in a screen, use `brand.name`.
- On white, off-white or the yellow header. The lettering is dark green and disappears on dark green.
- `Logo` where the name can be read, from about 130 wide. `LogoMark` in smaller places.

## Color

Tokens are in `constants/theme.ts`, and `__tests__/theme.test.ts` checks their contrast.

- **Walls**: the five colors above. Text and controls on any of them use
  `onHeader`, `headerSoft`, `headerLift` and `onHeaderLift`. `header` is the yellow by itself.
- **Forest**: the main button, whatever is selected. Not headings. The navigation, cooking's header and
  the next meal on Today are the only large surfaces in it.
- **Orange**: adding food, and food to use soon. The text on it is ink, never white.
- **Clay**: past its date, errors, throwing away. Nothing else.
- **Paper, white, neutral**: the page, the groups on it, and pressed rows.
- **Food colors**: the tile behind a food picture, in the food's own color, or one per kind of food when
  the picture has no clear color. They carry no other meaning. Use `tileColor`.
- **Light only**: the product owner prefers the light colors, so the app looks the same on a device set to dark. Don't add
  a dark palette. As text or icons on the page, use `leaf`, `ink` and `rust`. Text on a fill is `white` or `night`.
- No gradients. No purple.

## Type

Gabarito ExtraBold for titles, headings and buttons. Figtree for everything else: semibold for names and
labels, regular for the rest. Sizes come from `typography`. Inputs are at least 16px, so iOS doesn't zoom in on them.

## Layout

- **Tab screens** use `TabScreen`. Today puts the chef in its `figure`, standing on the awning. **Forms and
  details** use `Screen`: one column, or `wide` for two.
- Lists lie on the page itself, with hairlines between the rows. White is for what someone fills in, opens or
  chooses. A card never holds another card.
- Food in the kitchen stands on `Shelves`: blue for the refrigerator and the freezer, wood for the pantry. The
  words go under the shelf's edge, like the labels in a store.
- Three radii: 16 for controls, 24 for groups, 32 for large panels. Pills for tabs, chips and badges.
- One shadow, on what floats: the navigation bar on phones and the toast.
- Food stands on shelves in Kitchen and in a wooden box on Today, and lies in rows in Shopping. Give a new screen the
  shape its job needs, not the shape of the last one.
- One filled main button per screen.
- A button that opens another page says where it goes, in words: "Edit my kitchen", never a lone icon or just "Edit".
  Only Back, Home and Profile may be an icon.

## No empty rooms

A page never ends in a blank half. Fill it with something that helps right now, made from what the person
has, and leave it out when there is nothing true to say.

- `MakeItLast`: how to keep the foods that are here fresh. The tips and their sources are in
  `features/inventory/keeping.ts`. They are about freshness, never about safety.
- `PickFoods`: tap up to three foods, and the recipes that use them come first. `AddTiles`: everyday things not at home or on the list.
- An empty kitchen is `FoodToggles`: tap what you have. No amount or date is made up.
- `WhatsIn`: everyday dishes from the foods you tap, from a fixed list, without AI.
- On desktop, places in the kitchen with little in them share a line.
- On desktop, tools and side lists stand beside the main column, never a single column with a blank half.
- The front page is a stack of wide bands. What waits for the Claude key says "Coming soon" there, as in the
  tour. No reviews, awards or numbers we don't have.

## A way out

- A page that covers the navigation passes `onBack` to `Screen`, which puts Back and Home at the top. A Cancel
  at the end of a long form is not enough.
- The logo always goes home (`HomeLogo`). The sign-in pages also link back to the front page.
- What a dish still needs is shown as well as named: `ToBuy`, with a picture of each product.

## Food pictures

- `FoodPicture` draws the food by name. With no true match it shows the category's icon. Never a
  similar food: a wrong picture is worse than none.
- The drawings are colored in, with a dark ink outline. `FoodDrawing` adds a face when it gets a mood and
  `constants/food-faces.ts` has a place for one: happy, or worried when the food is due very soon. Food
  past its date gets no face, and neither do small list pictures.
- No two types of a food look the same, and a test checks that. Whole milk and oat milk are different
  packages. Our own drawings are in `constants/food-art.ts`: a shape, two colors and a sign of what is inside.
- **Finished meals are photographs**, ingredients are drawings. `MealPhotoFrame` crops every photo to the same
  shape, and `IngredientStickers` puts up to four of the dish's own ingredients on its edge, never over the food.
- A photo must show the dish. They come from Wikimedia Commons under a free license, and each one is credited in
  `constants/meal-photos.ts`, on the recipe and on `/photos`. **Never a photo made by AI.** Every dish in
  the cookbook has one, and a test checks that. Any other recipe shows a handwritten card with its name and what
  goes in. A drawing never stands where a photo of the dish would.
- Brands are words, never pictures. Don't copy a logo or a package, and don't dress a drawing in a brand's
  colors. The page with brands says that the names belong to their owners.
- Your own photo comes first on an ingredient's page.
- Lucide for every other icon. No emoji.

## My kitchen

- Nothing is required, and an empty part is "Not set", never a fault.
- People's own names for places are section titles in Kitchen, exactly as they wrote them.
- A recipe that needs a missing appliance says it plainly and offers another way. It isn't hidden or red.

## Dates

A badge in words: "today", "3 days left", "past date". Orange gets stronger as the date nears, and clay
means it has passed. A date never says food is safe or unsafe, so past-date food is kept apart from "Eat
me first" and has no "Used it up" shortcut.

## Motion

Food and the chef feel alive, and controls answer the finger. The pieces are in
`components/common/motion.tsx`; use those before writing an animation of your own.

- `Appear`: things come in once, a row one after the other. With `leaves`, a removed thing shrinks away and
  the rest closes the gap. `useSpringTo`: a change of state springs over instead of jumping.
- `Fidget`: a short move every few seconds. `shiver` is for food to use very soon, `hop` for food on show.
  Nothing else moves by itself except the chef, who is never still, and `Pulse` while loading.
- `squish` on `Touchable`: what stands by itself gives under the finger. Rows in a list only change color.
- Celebrate rarely. Food flies up when a meal is finished, and nowhere else.
- Quick: under half a second, and nobody ever waits for it. Movement never says something the words don't.
- A press goes down in about a tenth of a second and springs back when let go.
- With reduced motion everything stands still and changes at once. Check it both ways.

## The happy fridge

- The chef on Today reacts to the kitchen: cheering after a rescue today, worried about food for today or
  tomorrow, happy otherwise. `features/rescue/chef-says.ts` has the words.
- It rewards cooking and saving food. Never eating less or eating something past its date.
- A missed week is a quiet gray mark. The chef never blames anyone.

## Words

- Short and plain, as a person would say it: "half a loaf", "5 things to buy".
- A title doesn't get a sentence that repeats it.
- Empty states say what to do, in a few words. Errors say what happened and what to do next.
- No em dashes. No sales talk. No made-up numbers, and no row of zeros on a new account.

## Every platform

- Phones: four sections and the +. Tablets: a narrow rail. Desktop: a sidebar and more columns.
- Touch targets of 44 or more, safe areas respected, and the device's own date picker.
- Selected is never shown by color alone.
- Hovering fades by 15% at most, so text stays readable.

## Before shipping a screen

1. Put it beside the reference apps. Does it hold up?
2. Look at it at 320, 390, 820 and 1280 wide, and at double text size.
3. Check loading, empty, error and saved.
4. Does everything that looks tappable work?
