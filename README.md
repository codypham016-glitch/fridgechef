# FridgeChef

Everything in your kitchen, working together. One React Native + Expo codebase for web, iOS and
Android, with Supabase behind it.

- [docs/DESIGN.md](docs/DESIGN.md): how it looks and reads. Read it before changing a screen
- [docs/REFERENCES.md](docs/REFERENCES.md): the reference apps, and how each screen should work
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): how the code is organized, and why
- [docs/ROADMAP.md](docs/ROADMAP.md): what works today and what comes next
- [docs/RELEASE.md](docs/RELEASE.md): what is ready for release, what is tested, and what is left
- [docs/OPERATIONS.md](docs/OPERATIONS.md): environments, deploying, backups, logs and problems
- [docs/TESTING.md](docs/TESTING.md): automatic tests, and the list to try on phones
- [docs/STORES.md](docs/STORES.md): store texts, privacy forms and age ratings

## Run it locally

You need Node 22 or newer. Docker is needed only for a local Supabase.

```bash
npm install
cp .env.example .env.local
```

### Option A: local Supabase (no account needed)

```bash
npx supabase start
npx supabase status -o env
```

Put `API_URL` into `EXPO_PUBLIC_SUPABASE_URL` and `ANON_KEY` into `EXPO_PUBLIC_SUPABASE_ANON_KEY` in
`.env.local`. Migrations run automatically. Emails are caught at <http://127.0.0.1:54324>, so open
your sign-up link there.

A phone cannot reach `127.0.0.1` on your computer. To test on one, use your computer's network
address in `EXPO_PUBLIC_SUPABASE_URL`, or use a hosted project.

### Option B: hosted Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Copy the project URL and the anon (or publishable) key into `.env.local`.
3. Apply the database and deploy the account-deletion function:

   ```bash
   npx supabase login
   npx supabase link --project-ref YOUR_PROJECT_REF
   npx supabase db push
   npx supabase functions deploy delete-account
   ```

4. In **Authentication > URL configuration**, set the site URL to your web address and add these
   redirect URLs: `http://localhost:8081/**`, `https://YOUR_DOMAIN/**`, `fridgechef://**`.
5. In **Authentication > Emails**, paste `supabase/templates/confirmation.html`,
   `recovery.html` and `email_change.html` into the matching templates. The default templates work only in the browser that
   asked for the email; these work on any device.
6. In **Authentication > Sign in / Providers > Email**, keep email confirmation on, set the minimum
   password length to 8 and require letters and digits.
7. Before launch, add your own SMTP provider. Supabase's own
   email service only writes to members of your team, twice an hour
   ([docs](https://supabase.com/docs/guides/auth/auth-smtp)), so nobody else can sign up without this.
   Then raise the hourly email limit under **Authentication > Rate limits**.

### Start the app

```bash
npx expo start
```

Press `w` for web, `i` for the iOS simulator, `a` for an Android emulator, or scan the code with a
phone. For web only: `npx expo start --web`.

## Check your work

| Command                 | What it does                                                            |
| ----------------------- | ----------------------------------------------------------------------- |
| `npm run check`         | Types, lint, formatting and unit tests                                  |
| `npm run test:db`       | Database constraints and RLS isolation. Needs `npx supabase start`      |
| `npm run test:e2e`      | The built website in a browser. See [TESTING.md](docs/TESTING.md)       |
| `npm run check:release` | Whether every setting for a store release is there                      |
| `npm run build:web`     | Production web build in `dist/`                                         |
| `npm run types:db`      | Regenerates `types/database.ts` from the local database after migration |

Change the database by adding a migration, never by editing one that has been deployed:

```bash
npx supabase migration new describe_the_change
npx supabase db reset
npm run types:db
```

`db reset` erases your **local** data.

## AI provider

These features use Claude, each through its own server function. "Add several" (`suggest-ingredients`)
turns words or a photo into a list of ingredients to confirm. "Find recipes" (`suggest-recipes`) writes
recipes from what is in the kitchen. "Plan for me" (`suggest-plan`) fills the empty meals of a week. "Ask a question" (`cooking-help`) answers questions about a recipe. "Photo", "Describe" and label photos in the food diary (`read-meal`) turn a meal into a list to confirm. Without these settings the rest of the app works as usual, typed
lists can still be split at the commas, and saved recipes stay readable.

1. Create an API key in the [Claude Console](https://platform.claude.com), and set a monthly spend
   limit there.
2. Choose a model that reads images from the
   [model list](https://platform.claude.com/docs/en/about-claude/models/overview). It decides the
   cost of each request and how long the provider keeps the data.
3. Save both in Supabase, then deploy. The key lives only there, never in the app, Vercel or EAS:

   ```bash
   npx supabase secrets set AI_PROVIDER_API_KEY=your-key AI_MODEL=your-model-id
   npx supabase functions deploy suggest-ingredients suggest-recipes suggest-plan cooking-help read-meal
   ```

| Optional setting       | Default | What it limits, over 24 hours                         |
| ---------------------- | ------- | ----------------------------------------------------- |
| `AI_USER_DAILY_LIMIT`  | 30      | Requests from one person. 0 turns AI off              |
| `AI_TOTAL_DAILY_LIMIT` | 500     | Requests from everyone together, which caps your cost |

Recipes cost more than lists, because the answer is much longer: up to 20,000 output tokens per request,
including the model's reasoning. Multiply that by your model's output price for the most one can cost.

4. When a real recipe has come back on the live website, set `AI_IS_ON` to `true` in
   `features/tour/chapters.ts`. Until then the tour marks recipes, planning, cooking and nutrition as
   "Coming soon".

Each request is logged in `ai_requests` with its model and tokens, never its words or photo. To see
what each day used, run this in the SQL editor:

```sql
select created_at::date as day, feature, model, status,
  count(*), sum(input_tokens) as input_tokens, sum(output_tokens) as output_tokens
from public.ai_requests group by 1, 2, 3, 4 order by 1 desc;
```

To try it locally, put the same settings in `supabase/functions/.env`, which git ignores, and run
`npx supabase functions serve`.

## Kroger deals

"Deals near you" shows what the nearest Kroger store has on sale (`kroger-deals`), once these keys are there. They
are free. Until then the page shows only the stores and links to their weekly ads.

1. Create an account at [developer.kroger.com](https://developer.kroger.com) and register an app with the public
   Products and Locations APIs, for production. It needs no redirect address.
2. Save the client ID and secret in Supabase, then deploy. They live only there:

   ```bash
   npx supabase secrets set KROGER_CLIENT_ID=your-id KROGER_CLIENT_SECRET=your-secret
   npx supabase functions deploy kroger-deals
   ```

## Instacart

"Shop on Instacart" on the shopping list opens the list on Instacart, where people pick a store nearby and see its
prices (`instacart-list`). The button stays hidden until a key is there.

On December 26, 2026, Instacart took [no new developer applications](https://company.instacart.com/business/developers).

1. Create a developer account at [Instacart](https://docs.instacart.com/developer_platform_api) and make a
   development key in its dashboard.
2. Save the key and the email of the one account that tests it, then deploy:

   ```bash
   npx supabase secrets set INSTACART_API_KEY=your-key INSTACART_TEST_EMAIL=you@example.com
   npx supabase functions deploy instacart-list
   ```

3. Test it, then ask for a production key in the same dashboard. Instacart reviews the app first.
4. Once it is approved, save the production key and remove the test email. Everyone then sees the button:

   ```bash
   npx supabase secrets set INSTACART_API_KEY=your-production-key
   npx supabase secrets unset INSTACART_TEST_EMAIL
   ```

## Google sign-in

The website shows "Continue with Google" by itself once Google is on in Supabase. The phone apps don't
offer it yet: Apple wants Sign in with Apple, or something like it, beside it.

1. In the [Google Auth Platform](https://console.cloud.google.com/auth/overview), set up the app for
   external users, then create a client of type **Web application**.
2. Add `https://YOUR_PROJECT.supabase.co/auth/v1/callback` under its **Authorized redirect URIs**.
3. In Supabase, open **Authentication > Sign In / Providers > Google**, switch it on and save the client
   ID and secret. The secret lives only there.
4. Under **Audience** at Google, publish the app. Until then only the test users you list can sign in.

## Deploy the web app to Vercel

1. Import the GitHub repository in Vercel. `vercel.json` already sets the build command, output
   folder, nested-route support and headers.
2. The live website's Supabase address and publishable key are in `scripts/website-env.sh`. Add the
   other `EXPO_PUBLIC_*` values from `.env.example` in Vercel, and all of them for previews, with a
   second Supabase project. They are built into the app, so redeploy after changing them.
3. Add your domain under **Settings > Domains**, then update `EXPO_PUBLIC_SITE_URL` and the Supabase
   redirect URLs to match.

## Build the mobile apps with EAS

One-time setup:

```bash
npx eas-cli login
npx eas-cli init
```

`init` prints a project ID. Set it as `EAS_PROJECT_ID` in your shell and in each EAS environment
(`app.config.ts` reads it). Then add the five `EXPO_PUBLIC_*` values to the `development`,
`preview` and `production` environments on [expo.dev](https://expo.dev).

Before the first store release, confirm `com.fridgechef.app` in `app.config.ts`. It can never change
after publishing.

| Goal                              | Command                                                     |
| --------------------------------- | ----------------------------------------------------------- |
| Development build                 | `npx eas-cli build --profile development`                   |
| Internal test build               | `npx eas-cli build --profile preview`                       |
| iOS production build              | `npx eas-cli build --platform ios --profile production`     |
| Android production build          | `npx eas-cli build --platform android --profile production` |
| Send to App Store and Google Play | `npx eas-cli submit --profile production`                   |
| Update JavaScript and assets only | `npx eas-cli update --channel production`                   |

For development builds, install the dev client first: `npx expo install expo-dev-client`.

Updates reach only builds with the same native code. After adding a native package or changing
`app.config.ts`, make a new build.

## Barcode lookup

Scanned products are looked up in [Open Food Facts](https://world.openfoodfacts.org), a free public
database. It needs no account or key. Before launch:

- Tell them about the app through the form linked from their API documentation, and add a contact
  email to the `User-Agent` in `services/open-food-facts.ts`. They ask both of every app.
- Keep the credit shown with looked-up products. Their licence (ODbL) requires it.

Safari and Firefox need a decoder file, which the app serves itself from `/assets`. After the first
Vercel deployment, scan something in Safari to confirm the file is there.

## Accounts you need

| Service             | For                             | Needed             |
| ------------------- | ------------------------------- | ------------------ |
| Supabase            | Database, sign-in, files        | Now                |
| GitHub, Vercel      | Hosting the code and web app    | To deploy web      |
| Expo                | Mobile builds and updates       | To build mobile    |
| AI provider         | Recipes, photo recognition      | Milestones 2 and 3 |
| SMTP provider       | Real email delivery             | Before launch      |
| Apple Developer     | iOS device builds and App Store | Before iOS beta    |
| Google Play Console | Android store release           | Before release     |
