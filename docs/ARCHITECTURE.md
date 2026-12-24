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
(1100px and up). `constants/navigation.ts` lists the six sections once, and `AppNavigation` renders
them as bottom tabs, an icon rail or a sidebar.

**Route guards.** `useAccountStatus` reduces session and profile to one status, and
`app/_layout.tsx` maps it to the part of the app that is open: sign-in, onboarding, or the main
tabs. `auth/callback` and `reset-password` are always reachable because emails link to them.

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

**"Ready to cook" is conservative.** `get_kitchen_overview` counts a recipe only if every essential
ingredient is present in at least the required amount and the same unit.

**Freshness describes dates, not safety.** `features/inventory/freshness.ts` owns the thresholds.
Never add wording that suggests food is safe or unsafe because of a date.

**React Query owns retries,** so retries in the Supabase client are off. Everything derived from
inventory is cached under `kitchenKey`; invalidating it refreshes the list, shelf and overview.

**Secrets live only in Edge Functions.** Each function verifies its caller with `requireUser` before
using the service role.

## Differences from the PRD's suggested schema

- `ingredients.consumed_at` supports "mark as consumed" without losing history.
- `planned_meals`, `recipe_ingredients` and `shopping_items` carry `user_id` for the isolation above.
- `user_preferences` is keyed by `user_id`, and notification settings are separate columns, off by
  default.
- `cooking_history.recipe_title` keeps history readable after a recipe is deleted.
- Times are named `prep_minutes` and `cook_minutes`.

## Design system

Tokens are in `constants/theme.ts`; components never use raw colours. Text pairs are tested for WCAG
AA contrast. Headings use Bricolage Grotesque, everything else Figtree (both open source and
bundled).

The signature element is the **"Use first" shelf** on Home: food stands on a shelf in date order with
shelf-edge tags for the day. Keep other decoration quiet so it stays the thing people remember.

Amber means "needs attention" and red means "past its recorded date" or a destructive action. Colour
is never the only signal.

Use `Touchable` for anything pressable. With `href` it is a real link on web, so opening in a new tab
and screen readers work.

## Conventions

- Files uploaded to Storage go directly in `<user id>/<file>`, with no subfolders. Account deletion
  relies on it.
- Dates without a time are `YYYY-MM-DD` strings (`DateKey`), never `Date` objects, so they cannot
  shift between time zones.
- Error text says what failed and what to do. Raw server messages are never shown.
- Do not ship a control that does nothing. Unbuilt sections use `ComingSoon`.
