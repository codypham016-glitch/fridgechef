# Design direction

This file is the source of truth for how this app looks. Read it before building or changing any screen. If a request conflicts with this file, follow this file and say so.

## 1. The reference

A kitchen ledger. A warm paper notebook where someone writes down what's in the pantry: ruled lines, a serif hand for headings, stamped labels for quantities and dates, ink that has settled into the paper.

Not "clean and modern." Not a SaaS dashboard. Not a card grid.

Every decision answers one question: what would a paper kitchen ledger do here?

A ledger uses ruled lines, not floating boxes. It right-aligns numbers so they stack. It writes the date small at the top of the page. It has one color of ink plus a red pencil for things that need attention.

## 2. Type

Three faces, each with one job. All free on Google Fonts.

| Role    | Face     | Use for                                                 |
| ------- | -------- | ------------------------------------------------------- |
| Display | Fraunces | Screen titles, greetings, large numerals. Nothing else. |
| Body    | Figtree  | All body copy, buttons, form labels, list items.        |
| Label   | DM Mono  | Quantities, units, dates, section headers, metadata.    |

Rules:

- Fraunces appears at most twice per screen. It is for the title and one hero number. Set opsz high and SOFT around 30 so it reads warm rather than editorial-cold.
- DM Mono metadata is always uppercase, 11px, letter-spacing 0.08em, in --ink-soft. This is what makes quantities read as pantry labels instead of form values.
- Body text is 15px/1.55. Not 14, not 16.
- Never use Inter, Poppins, Roboto, Manrope, or system-ui as the display face.

## 3. Color

```
--paper        #F7F2E8   app background, warm cream
--raised       #FFFDF9   the one elevated block per screen
--ink          #1F1B16   primary text, warm near-black, never pure gray
--ink-soft     #6E6559   secondary text, metadata
--rule         #DFD6C5   hairlines, borders, dividers

--forest       #1B3A2F   primary action, active state
--forest-tint  #D8E3D6   selected chip background, hero block background

--honey        #C2860F   use soon
--clay         #A6442E   expired, urgent, destructive
--sage         #7D9471   fresh, plenty of time
```

Rules:

- Forest is for exactly one primary action per screen. If two buttons are forest, one of them is wrong.
- Honey, clay and sage are status only. Never decoration, never a background fill for something that isn't about time remaining.
- Category colors derive from honey/clay/sage/forest at 12% opacity. Do not invent a new hue per category.
- No gradients anywhere. No purple, no blue-violet.

## 4. Structure

This is the part that currently reads as generated. Fix it here first.

**Containers.** The default container is nothing. A list is a list: full-bleed, 1px --rule hairline between rows, 20px horizontal padding. No card wrapper.

- Maximum one raised block per screen, in --raised with a 1px --rule border.
- Never nest a card inside a card.
- Elevation comes from borders, not shadows. One shadow is permitted app-wide, on the toast, and it is `0 2px 12px rgba(31,27,22,0.10)`.

**Radius.** Mixed on purpose.

- Inputs and buttons: 3px
- The one raised block: 10px
- Chips and pills: 999px

Nothing else is rounded. Uniform 16px radius on every element is the single loudest generated-app tell.

**Spacing scale.** 4, 8, 12, 20, 32, 52, 80. The jumps are deliberately uneven. Use 52 and 80 between sections so the page has breathing room instead of an even drumbeat.

**Rhythm.** Screens must not share a skeleton. If two screens both open with title + gray subtitle + stack of equal cards, one of them is wrong.

## 5. Copy

- One subtitle in the entire app. Pick the screen that genuinely needs explaining. Every other screen title stands alone.
- Never write a sentence that restates the title. "My Kitchen / Everything you have, and where it is" is one idea written twice.
- No em dashes. Use a period or a comma.
- Avoid the cadence of short declarative, comma, parallel clause. It is the most recognizable AI sentence shape.
- Quantities read as a person would say them: 400 g, 2 cups, half a bag.
- Dates read as use by Fri or 3 days left, not Expires: 12/27/2026.
- Empty states say what to do, in under eight words. They do not apologize or explain.

## 6. Platform

- 4 tabs maximum. Current six collapse to: Kitchen, Cook, Shopping, You. Home folds into Kitchen. Discover and Planner fold into Cook.
- Tab icons are filled when active, outline when not. Color alone is not enough.
- Use the native date picker. A raw mm/dd/yyyy input with the browser calendar glyph is the clearest sign this is a web page in a phone frame.
- Touch targets 44x44 minimum.
- Inputs 16px font minimum so iOS does not zoom on focus.
- Respect safe areas. The tab bar sits above the home indicator, not on it.

## 7. Screen directives

### Kitchen (was Home + Kitchen)

- Date at top in DM Mono, uppercase, --ink-soft. Small. Like a ledger page header.
- Greeting in Fraunces, 30px, --ink.
- Delete the four-stat grid. 0 / 0 / 0 / 0 on first open is a report card that says the user has failed four times. Replace with one honest sentence once there is data: 6 things in, 2 to use this week. On empty, show nothing but the add button.
- "Use first" is the one raised block. --forest-tint background, 10px radius.
- Below it, the pantry as a flat grouped list. Section headers in DM Mono uppercase. Item name in Figtree, quantity in DM Mono right-aligned so the numbers stack.
- No card wrapper around the list. The hairlines are the structure.

### Add ingredient

Three groups with 52px between them, not seven evenly spaced fields:

1. What it is (name, brand)
2. Where it lives (storage chips)
3. How much, how long (amount, unit, use-by, category)

- The Open Food Facts notice becomes one line of 12px --ink-soft fine print under the name field. It is not a boxed callout with an icon.
- Native date picker.
- Amount and unit sit on one row, amount 60% width.

### Scan

- Full-bleed camera viewfinder, edge to edge, dark. Controls overlay it.
- The permission error is not a white card on cream. It is centered text on the dark viewfinder with one action.
- Manual entry collapses behind a text link, not a second visible field group.

### Cook, Shopping, You

Same rules. Each gets a different opening gesture: a full-bleed image, a mono section header, a large Fraunces numeral. Not all three the same.

## 8. Never do

- Uniform border radius on every element
- Shadow-based elevation as the default
- Stat grids, KPI tiles, metric rows
- A gray explanatory subtitle under every screen title
- Inter, Poppins, Roboto or system-ui as the display face
- Purple or blue-violet accents, gradients of any kind
- Emoji used as icons
- More than 5 bottom tabs
- A card containing a card
- Equal vertical spacing between every section on a screen
- Em dashes in UI copy

## 9. Done check

Before shipping a screen, confirm:

1. Could a stranger tell this from a default Lovable or v0 build at a glance? If no, stop.
2. Does this screen's skeleton differ from the last screen's?
3. Is there exactly one forest-colored primary action?
4. Is every number in DM Mono and right-aligned where it sits in a list?
5. Is there at most one raised block?
6. Did any sentence restate its own heading?
7. Does it still look right at 320px wide and at 200% text size?
