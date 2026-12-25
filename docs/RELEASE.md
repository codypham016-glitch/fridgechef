# Release status, version 1.0.0

As of December 24, 2026. **Tested** means that an automatic test ran it and passed. **By hand** means that
someone looked at it in a browser. Nothing has run on a real phone yet.

## Built

| Part                                                       | Tested                                             | Not tested yet                                   |
| ---------------------------------------------------------- | -------------------------------------------------- | ------------------------------------------------ |
| Sign up, confirm, sign in and out, reset password          | Browser, with real emails from a local mail server | Real email delivery, phones                      |
| Delete account, in the app and from the website            | Browser and database                               | Hosted project                                   |
| Kitchen: add, edit, use up, throw away, dates, amounts     | Browser, database, unit tests                      | Phones                                           |
| Barcode scanning, photos                                   | Unit tests                                         | A real camera                                    |
| Same data on two devices                                   | Browser                                            |                                                  |
| Recipes from your food, allergies and diets, missing items | Browser and unit tests, **with fixed AI answers**  | **Real AI answers**                              |
| Plan for me, Ask a question, Add several with AI           | Unit tests and a stand-in                          | **Real AI answers**                              |
| Meal plan, saved weeks, shopping list, putting food away   | Browser, database, unit tests                      | Phones                                           |
| Cooking Mode with timers                                   | Unit tests, by hand                                | Sound and screen lock on phones                  |
| Reminders, off until turned on                             | Unit tests                                         | Phones                                           |
| Trying again never saves twice                             | Browser and database                               |                                                  |
| Offline: read, cook, cross off, catch up                   | Browser                                            | Phones                                           |
| Slow or broken server, app restart                         | Browser                                            | Phones                                           |
| Unfinished input kept                                      | Browser                                            | Phones                                           |
| Dark mode, small and large screens                         | Contrast tests, by hand                            | Large text and screen readers on phones          |
| Nutrition, food goals, weekly insights                     | Unit, database and browser tests                   | Real recipes: how many ingredients have no value |
| Permission before AI, reporting an AI answer               | Browser and server                                 |                                                  |
| Landing page, privacy, terms, support, account deletion    | Browser                                            | Read by a lawyer                                 |
| Error reports, logs, AI usage                              | Database                                           | Hosted project                                   |
| Backup and restore of the database                         | Rehearsed locally                                  | Hosted project, photos                           |
| Website build, iPhone and Android app code                 | Built                                              | Installable apps, which need EAS                 |

**Left out on purpose:** payments (the app is free, see OPERATIONS.md), product analytics, recipe photos,
guest access, calories, food scores, weight goals and medical conditions. Added sugar is shown as unknown,
because the USDA table has no reliable values for it.

**Known package warnings:** `npm audit` reports some in tools used to build and test, and in parts of
`react-native-svg` that FridgeChef doesn't use. None of the affected code is in the built website or apps.
Look again with every Expo upgrade.

## Needs your accounts

In this order. None of it can be done without you, and nothing goes live by itself.

1. **Name and address.** The name FridgeChef is already used in both stores: see Listing in STORES.md, and
   settle it first. Who runs the app, and a support email you read: `EXPO_PUBLIC_LEGAL_NAME` and
   `EXPO_PUBLIC_SUPPORT_EMAIL`. Have a lawyer read `/privacy` and `/terms`, which are drafts.
2. **Supabase:** a production and a staging project. Pro for production, for daily backups. README, Option B.
3. **Email:** an SMTP service and a domain. Without it only your own team can sign up.
4. **Claude API key** with a spend limit. Then try 20 real recipes, 5 plans, 10 questions about food safety
   and 10 photos, with allergies set, before anyone else does.
5. **Vercel and a domain** for the website. The stores need its address.
6. **Expo account** for the installable apps. Then the list for phones in TESTING.md.
7. **Apple Developer** and **Google Play Console** accounts. Start with Google: a new personal account has
   to run a test with 12 people for 14 days first.
8. **Store forms:** copy them from STORES.md, take real screenshots, and make a test account for reviewers.

## Before each release

1. All checks on GitHub are green, and `npm run check:release` passes.
2. Raise `version` in `app.config.ts` and `package.json` together.
3. Back up, then deploy in the order of OPERATIONS.md: database, functions, website, apps.
4. On the live site: sign up, add food, find a recipe, reset the password, delete the account.
5. Go through the phone list in TESTING.md with TestFlight and Google Play internal testing.
6. Submit, and release by hand once it is approved.
