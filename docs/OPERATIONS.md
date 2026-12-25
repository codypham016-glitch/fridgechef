# Running FridgeChef

## Environments

| Environment | App                                        | Database                  | Website                |
| ----------- | ------------------------------------------ | ------------------------- | ---------------------- |
| Development | `FridgeChef Dev`, `com.fridgechef.app.dev` | Local Supabase            | `npx expo start --web` |
| Staging     | `FridgeChef Preview`, `….app.preview`      | A second Supabase project | Vercel preview         |
| Production  | `FridgeChef`, `com.fridgechef.app`         | The production project    | Vercel production      |

The three apps install next to each other, because `eas.json` sets `APP_VARIANT` for each profile. Give
staging its own values of every `EXPO_PUBLIC_*` setting, in the `preview` environment on expo.dev and
under "Preview" in Vercel, and its own AI key with a low spend limit. Never point staging at production.

`scripts/check-release.mjs` runs in every build. A production build for the stores stops when a setting is
missing or a secret key is about to be bundled. `npm run check:release` runs the same check in your shell.

## Changing the database

1. Add a migration, never edit one that has been deployed. See the README.
2. `npm run test:db`, and update `types/database.ts` with `npm run types:db`.
3. Staging first: `npx supabase link --project-ref STAGING && npx supabase db push`. Try the app.
4. Make a backup of production (below), then link and push there.
5. Deploy changed functions, then the website, then the apps.

People keep old versions of the app for months, so a change must keep working with them: add columns
and functions first, and remove the old ones a few versions later.

**The next deployment** adds `ai_allowed_at`. Everyone who had an account is asked once before AI works
again. Push the migration before deploying the functions, because the functions read the new column.

**Vercel's daily limit.** The free plan allows 100 deployments a day for the whole account, and every project
connected to this repository uses one per push. So `vercel.json` builds no previews for `claude/` branches. A merge
that hits the limit is not built later by itself: merge again or redeploy once the limit has passed.

**Going back.** Website: "Instant Rollback" in Vercel. Apps: `npx eas-cli update:rollback`, or a new build.
Functions: deploy them from the earlier commit. Database: write a new migration that undoes the change.
Restore a backup only when data is lost, because it also throws away everything since.

## Backups

- Supabase backs up **Pro** projects every day and keeps 7 days. **Free projects have no automatic
  backups** ([docs](https://supabase.com/docs/guides/platform/backups)). Use Pro, or run this every day:

  ```bash
  npx supabase db dump --linked -f schema.sql
  npx supabase db dump --linked --data-only --use-copy -f data.sql
  ```

  The files hold everyone's data. Keep them encrypted, outside the repository, and delete them after 30
  days: the privacy policy says that backups expire.

- **Photos are not in any database backup.** Copy the bucket with
  `npx supabase storage cp -r ss:///ingredient-photos ./photos --linked --experimental`.

### Restoring into a new project

```bash
npx supabase link --project-ref NEW_PROJECT && npx supabase db push
psql "$NEW_DB_URL" -v ON_ERROR_STOP=1 --single-transaction \
  -c "set session_replication_role = replica" \
  -c "delete from storage.buckets" \
  -f data.sql
```

Then upload the photos, set the function secrets, deploy the functions, and point the website and apps at
the new project. Everyone has to sign in again.

Rehearsed on December 24, 2026 with a local database: 32 accounts and their rows came back in full, and a
restored account could sign in and see its food. Not yet rehearsed with a hosted project or photos.
Do that once before launch, and twice a year after.

## Watching it

Look at these every day in the first weeks. Run them in the Supabase SQL editor.

```sql
-- What breaks in the app, most often first. Messages hold no names, amounts or addresses.
select message, screen, platform, app_version, count(*), count(distinct user_id) as people,
  max(created_at) as latest
from public.app_errors where created_at > now() - interval '7 days'
group by 1, 2, 3, 4 order by people desc, count desc limit 30;

-- AI answers people reported. Read "unsafe" and "allergy" the same day.
select created_at, reason, content from public.content_reports order by created_at desc limit 50;

-- AI use, and how much of it fails.
select created_at::date as day, feature, status, count(*), sum(output_tokens) as output_tokens
from public.ai_requests group by 1, 2, 3 order by 1 desc;
```

- **Server functions:** Edge Functions > (function) > Logs. Each failure is one line that starts with the
  function's name. "The total daily AI limit has been reached" means nobody gets AI until tomorrow.
- **Sign-in and database:** Logs > Auth and Postgres. Reports > Database for size and slow queries.
- **From outside:** let an uptime service open the website and `https://PROJECT.supabase.co/auth/v1/health`
  (with the anon key as `apikey` header) every few minutes, and email you.
- **Costs:** a spend limit in the Claude Console, and a spend cap in Supabase.

Error reports are sent only for people who are signed in, 50 a day each at most, and go away after 90
days. A crash of the phone app itself is not in there: see Xcode Organizer and Play Console > Vitals.

## When something is wrong

| What happens                  | First look                                                                     |
| ----------------------------- | ------------------------------------------------------------------------------ |
| Nobody can sign up            | Auth logs. Is the SMTP service up, and the hourly email limit not reached?     |
| AI features don't work        | Function logs, then the key, the spend limit and the daily limits              |
| Everything fails              | [status.supabase.com](https://status.supabase.com). The app shows what it kept |
| AI is unsafe or too expensive | `npx supabase secrets set AI_USER_DAILY_LIMIT=0` turns it off for everyone     |
| A secret key leaked           | Replace it in its dashboard first, then find out how                           |
| Personal data leaked          | Stop the leak, write down what and who, and get legal advice the same day      |

## Someone asks for their data, or to delete it

Check that they write from the account's address. To delete: Authentication > Users > delete the user, and
the folder with their id in the `ingredient-photos` bucket. Every table follows by itself. To send a copy:
export the rows with their `user_id` from the tables in `supabase/migrations`.

## If FridgeChef ever charges

It is free, and there is no payment code. These are the places where a paid option would go:

- **What someone gets:** a table `entitlements (user_id, feature, valid_until)` that only the server
  writes. `askForData` in `supabase/functions/_shared/ai.ts` already decides each person's daily limit in
  one place. It would read the entitlement there. Nothing in the app may grant itself anything.
- **Buying:** features used inside the app have to go through Apple's and Google's own billing. A webhook
  function writes `entitlements` after checking the store's signature. The success screen never does.
- **Showing it:** a row in Profile, and the daily-limit message in `recipeErrorMessage`.
- **Don't charge for** allergy checks, deleting an account, or data people already saved.
- The terms, the landing page and both store listings say "free", and would change first.
