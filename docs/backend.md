# Backend

All server code runs inside Next.js: Server Components read data, Server Actions write it, and a few route handlers in `app/auth` finish sign-in flows. Supabase holds the data and enforces access with row-level security.

## Server Actions

Each action lives in an `actions.ts` file next to the route that uses it and starts with `"use server"`. Every public action follows the same order:

1. **Validate.** Read each field with `readEmail` and `readText` from `lib/validation.ts` (they reject arrays, objects, hidden characters and over-long values). Return a friendly message on the first problem.
2. **Check for bots.** Call `passesBotCheck()` from `lib/supabase.ts`. It runs Vercel BotID in production and allows everything elsewhere. Add the page path to `instrumentation-client.ts` so the browser attaches the BotID token.
3. **Write through a database function.** Call a Supabase RPC (`sign_campaign`, `register_interest`) rather than inserting into a table. The function owns the insert and the table stays closed to the public.
4. **Log and answer.** Log failures with `logDatabaseError` (code and message only, never user data) and return a generic retry message.

Actions return a plain state object (`{ message, saved }` or similar) for `useActionState`. They never throw for expected errors.

## Supabase clients (`lib/supabase.ts`)

| Client                          | Key                          | Use                                                               |
| ------------------------------- | ---------------------------- | ----------------------------------------------------------------- |
| `createPublicSupabaseClient()`  | Publishable                  | Public reads (Atlas) and public RPCs (signatures, interest)       |
| `createAuthSupabaseClient()`    | Publishable + session cookie | Anything done as the signed-in member; row-level security applies |
| `createServiceSupabaseClient()` | Secret                       | Only where a member cannot act alone: Discord links               |

The module imports `server-only`, so it can never reach the browser. Use the least powerful client that works. Never pass a service client into code that handles user-chosen IDs.

## Auth and membership

Sign-in is Google OAuth. Google returns to this site, and Supabase Auth opens the member session from Google's ID token. The Google client is the same one configured in Supabase, so an existing member stays the same account.

1. `/join` posts to `signInWithGoogle` (`app/auth/actions.ts`), which stores the return path and a one-time state, then redirects to Google with this site's `/auth/callback` as the return address.
2. `/auth/callback` checks the state, exchanges Google's code for an ID token, opens the Supabase session with `signInWithIdToken`, makes sure a `profiles` row exists and sends the member to onboarding.
3. `getMembershipAccess()` (`lib/members/access.ts`) guards member pages: signed in → profile complete → current agreement accepted. It redirects to the missing step.
4. Return paths go through `memberReturnPath`, which only allows a fixed list, so redirects cannot leave the site. `/atlas/me` is on that list only while `atlasPublic` is `true`.

Always verify the user on the server with `getUser()`; never trust a client-side flag. Sign-out is a `POST` that checks the request origin.

### Discord

Members link Discord from the dashboard. `connectDiscord` stores a random state and PKCE verifier in a cookie scoped to `/auth/discord`; the callback checks both, saves the link with the service client, adds the member to the server with their profile name as nickname and grants the member role. The profile name is intentionally the Discord nickname.

## Security

- **Headers** (`next.config.ts`, `proxy.ts`): `nosniff`, referrer policy, permissions policy and a Content-Security-Policy built by `contentSecurityPolicy()` in `lib/site.ts`. Account routes add `frame-ancestors 'none'`, `X-Frame-Options: DENY` and `Cache-Control: private, no-store`.
- **Content-Security-Policy:** scripts, styles, fonts and connections are same-origin. `/action` reaches Convex from its Server Actions, not the browser, so Convex is not in the policy. Frames are limited to Google Calendar, Padlet and Google Forms. Forms may only post to the site, Google, Discord and Supabase. Adding a new embed or third-party script means updating that function.
- **Bot protection:** every public form action calls `passesBotCheck()`. `next.config.ts` must stay wrapped in `withBotId`.
- **Database:** every table has row-level security. Public writes go through `security definer` functions with an empty `search_path`, and private helpers live in non-public schemas.
- **Secrets:** only in Vercel and `.env.local`, never in code, logs or URLs.

## Data access patterns

- Public Atlas data is cached with `unstable_cache` for 60 seconds (`lib/atlas/data.ts`). Per-person data (holder names, my roles) is never cached.
- Slow third-party calls (Discord) sit behind `Suspense` so the rest of the page streams first.

## Migrations

Schema changes are SQL files in `supabase/migrations`, named `YYYYMMDDHHMMSS_description.sql`. A change that adds a campaign, a table or a function needs a migration in the same pull request. Maintainers apply migrations to the live project; contributors never need database credentials. Editing Atlas rows is covered in the [database guide](database.md).

## Tests

Tests for actions and route handlers mock `next/headers`, `next/navigation` and `@/lib/supabase` with the fakes in `scripts/fakes.ts`, then assert on redirects, cookies and database calls. Follow `scripts/membership.test.ts` for the pattern.
