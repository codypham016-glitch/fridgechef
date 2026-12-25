# Design direction

How FridgeChef looks and reads. Read it before building or changing a screen. It replaces the earlier
"kitchen ledger" direction: the product owner chose the apps in [REFERENCES.md](REFERENCES.md) as the
visual reference, and gave us the logo.

## The idea

A real grocery app, not a dashboard. Food is always shown as a picture with its name, and the next thing
to do with it is one tap away. A deep green header holds the title and tools. The content sits on a light
sheet that curves up over it.

## Logo

- `assets/brand/logo.webp` is the original. Everything in `assets/images` is cut from it. Don't redraw or
  recolor it.
- Always on white or off-white, also in the dark scheme. Its lettering is dark green and disappears on the green header.
- `Logo` where the name can be read, from about 130 wide. `LogoMark` in smaller places.

## Color

Tokens are in `constants/theme.ts`, and `__tests__/theme.test.ts` checks their contrast.

- **Forest**: headers, the main button, whatever is selected. Not headings, not cards.
- **Orange**: adding food, and food to use soon. The text on it is ink, never white.
- **Clay**: past its date, errors, throwing away. Nothing else.
- **Paper, white, neutral**: the page, the groups on it, and pressed rows.
- **Food colors**: the tile behind a food picture, one per kind of food. They carry no other meaning.
- **Dark**: follows the device, read when the app opens. `forest`, `orange` and `clay` are fills and stay the
  same. As text or icons on the page, use `leaf`, `ink` and `rust`. Text on a fill is `white` or `night`,
  never `ink`, which turns light. The logo gets a white plate.
- No gradients. No purple.

## Type

Figtree, in three weights. Bold for titles and headings, semibold for names and labels, regular for the
rest. Sizes come from `typography`. Inputs are at least 16px, so iOS doesn't zoom in on them.

## Layout

- **Tab screens** use `TabScreen`: green header, light sheet. **Forms and details** use `Screen`: a plain
  page, one column.
- White groups hold lists. A card never holds another card.
- Three radii: 12 for controls, 16 for groups, 24 for the sheet. Pills for tabs, chips and badges.
- One shadow, on what floats: the + button and the toast.
- Food appears as tiles in Kitchen, a sideways row on Home and rows in Shopping. Give a new screen the
  shape its job needs, not the shape of the last one.
- One filled main button per screen.

## Food pictures

- `FoodPicture` draws the food by name. With no true match it shows the category's icon. Never a
  similar food: a wrong picture is worse than none.
- Your own photo comes first on an ingredient's page.
- Lucide for every other icon. No emoji.

## Dates

A badge in words: "today", "3 days left", "past date". Orange gets stronger as the date nears, and clay
means it has passed. A date never says food is safe or unsafe, so past-date food is kept apart from "Use
first" and has no "Used it up" shortcut.

## The happy fridge

- The chef on Home reacts to the kitchen: cheering after a rescue today, worried about food for today or
  tomorrow, happy otherwise. `features/rescue/chef-says.ts` has the words.
- It rewards cooking and saving food. Never eating less, calories, or eating something past its date.
- A missed week is a quiet gray mark. The chef never blames anyone.

## Words

- Short and plain, as a person would say it: "half a loaf", "5 things to buy".
- A title doesn't get a sentence that repeats it.
- Empty states say what to do, in a few words. Errors say what happened and what to do next.
- No em dashes. No sales talk. No made-up numbers, and no row of zeros on a new account.

## Every platform

- Phones: five bottom tabs and the + button. Tablets: a narrow rail. Desktop: a sidebar and more columns.
- Touch targets of 44 or more, safe areas respected, and the device's own date picker.
- Selected is never shown by color alone.
- Hovering fades by 15% at most, so text stays readable.

## Before shipping a screen

1. Put it beside the reference apps. Does it hold up?
2. Look at it at 320, 390, 820 and 1280 wide, and at double text size.
3. Check loading, empty, error and saved.
4. Does everything that looks tappable work?
