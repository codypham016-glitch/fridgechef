# Testing

| Command            | What it checks                                           | Needs          |
| ------------------ | -------------------------------------------------------- | -------------- |
| `npm run check`    | Types, lint, formatting and unit tests of the rules      | Nothing        |
| `npm run test:db`  | Tables, access rules and SQL functions                   | Local Supabase |
| `npm run test:e2e` | The website in a real browser, with a real local backend | See below      |

GitHub runs all three on every pull request and after every push to `main`.

## Browser tests

They sign up, reset a password, delete an account, keep a kitchen, find a recipe, shop, plan a meal, set
food goals, watch the tour, play Fridge Catch, and
use the app with a lost, slow or broken connection. They run against the production build, with the
security headers of `vercel.json`. They refuse to run against anything but a local Supabase.

```bash
npx playwright install chromium
npx supabase start
npx supabase status -o env      # put API_URL, ANON_KEY and SERVICE_ROLE_KEY in your shell:
export EXPO_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
export EXPO_PUBLIC_SUPABASE_ANON_KEY=... SUPABASE_SERVICE_ROLE_KEY=...
npm run build:web
node scripts/serve-web.mjs &    # http://localhost:8081
```

AI features run the real Edge Functions against `e2e/ai-stand-in.mjs`, which answers with fixed text. **It
shows that the app handles answers, not that real answers are good.** Put this in
`supabase/functions/.env`, then start both:

```bash
AI_PROVIDER_API_KEY=stand-in
AI_MODEL=stand-in
ANTHROPIC_BASE_URL=http://host.docker.internal:8098
```

```bash
node e2e/ai-stand-in.mjs &
npx supabase functions serve &
npm run test:e2e
```

`node e2e/shots.mjs <folder> [width] [height] [scale]` saves pictures of the main screens
with sample data.

## By hand, on phones

Nothing here has run on a real iPhone or Android phone yet. Before a release, install a `preview` build on
both and go through this list:

- [ ] Sign up and reset a password from the phone's mail app. The link opens the website, then sign in
- [ ] Scan a barcode, refuse the camera, then allow it in the phone's settings
- [ ] Add a photo from the camera and from the library
- [ ] Turn on reminders, and get one the next morning
- [ ] Start a cooking timer, lock the phone, and hear it ring
- [ ] Turn on airplane mode, close the app, open it again, and cross off the shopping list
- [ ] In Where to buy, open a store's weekly ad and its map
- [ ] Largest text size, and VoiceOver or TalkBack on Home, Kitchen and Shopping
- [ ] Android's back gesture from every kind of screen
- [ ] Delete the account
