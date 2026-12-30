# Backend

The backend is Convex. The database, its schema, every read and write, Google sign-in and the Discord integration live in `convex/`. Next.js renders pages and runs Server Actions, which call Convex functions with `fetchQuery`, `fetchMutation` and `fetchAction` from `convex/nextjs`. The running website holds no database credentials and no third-party secrets; the only Convex credential on Vercel is `CONVEX_DEPLOY_KEY`, which the production build uses to deploy and the site never reads.

## Convex functions (`convex/`)

| File            | What it does                                                                                              |
| --------------- | --------------------------------------------------------------------------------------------------------- |
| `schema.ts`     | Every table, field and index                                                                              |
| `auth.ts`       | Convex Auth with Google and optional email plus password: sign-in, session refresh and sign-out            |
| `users.ts`      | Creates the member's user and empty profile on first sign-in, and links an existing member by Google account or verified email. The email flow never modifies or retires another member |
| `profiles.ts`   | The signed-in member's profile (`current`, `save`, `acceptAgreement`) and the header badge               |
| `discord.ts`    | Discord status, linking and unlinking (actions that call the Discord API with the bot token)              |
| `atlas.ts`      | Public Atlas rows, the member's own roles and role holder names                                           |
| `intake.ts`     | Public writes: campaign signatures and interest sign-ups                                                  |
| `forms.ts`      | Public writes for the `/action` special session: sign-ups and call logs                                   |
| `admin.ts`      | Internal tools for the `/action` data, run from the CLI or dashboard                                      |
| `clock.ts`, `crons.ts` | An hourly job that records today's date and keeps each assignment's `open` flag current          |
| `importRecords.ts` | Internal upsert used to import the records from the previous database                                  |
| `supporters.ts` | Derived supporter list for email blasts: backfill, consent and the public unsubscribe mutation. Other modules keep it in sync when they write an email |
| `model.ts`      | Shared helpers: `currentMember`, `requireMember` and Atlas lookups                                        |

Every public function declares `args` and `returns` validators. Functions that act for a member find them with `currentMember(ctx)` from the session; they never take a user ID from the caller. Anything only other functions call is `internal`.

Run `npx convex dev` while working on `convex/`: it pushes to your development deployment and regenerates `convex/_generated`. Production deploys Convex itself: `vercel.json` makes the Vercel production build run `npx convex deploy --cmd 'npm run build'`, as Convex recommends. The Convex CLI builds the site first, then pushes `convex/` (functions, indexes and schema) to the production deployment with the `CONVEX_DEPLOY_KEY` Vercel variable (Production only). Vercel publishes the new site only after both succeed, so Convex is always updated before the site. If the build or the push fails, nothing changes. If the push succeeds but Vercel's publish fails, production Convex is already new while the old site stays live. Two rules follow. The Next.js build still talks to the previous Convex functions, so nothing that runs at build time, such as a prerendered page, may call a function or field the same pull request adds. And every Convex change must be backwards compatible with the site already live, both for a failed publish and for the minute or so before Vercel promotes the new build: add arguments, fields and return fields as optional; keep a function, argument or field until a site that no longer uses it is live, and only then remove it in a later pull request; never change the type or meaning of one in place. Preview builds only run `npm run build`; they use whichever deployment their `NEXT_PUBLIC_CONVEX_URL` names, as it is.

## Server Actions

Each action lives in an `actions.ts` file next to the route that uses it and starts with `"use server"`. Every public action follows the same order:

1. **Validate.** Read each field with `readEmail` and `readText` from `lib/validation.ts` (they reject arrays, objects, hidden characters and over-long values). Return a friendly message on the first problem.
2. **Check for bots.** Call `passesBotCheck()` from `lib/validation.ts`. It runs Vercel BotID in production and allows everything elsewhere. Add the page path to `instrumentation-client.ts` so the browser attaches the BotID token.
3. **Write through a Convex mutation.** Call it with `anonymous` from `lib/convex.ts` for public forms, or `await signedIn()` to act as the member. The mutation validates again, because anyone can call a public Convex function directly.
4. **Log and answer.** Log failures without user data and return a generic retry message.

Actions return a plain state object (`{ message, saved }` or similar) for `useActionState`. They never throw for expected errors.

## Auth and membership

Sign-in is Google OAuth through Convex Auth, and email plus password when Resend is configured. Google returns to the Convex deployment at `https://<deployment>.convex.site/oauth/google/callback`, which must be listed in the Google client's authorized redirect URIs.

Email and password are an adapted copy of Convex Auth's `setupEmailPassword`. The copy calls that method's internal password, email, and session functions instead of `setupEmailPassword` itself. `setupEmailPassword` requires a Resend sender whenever the module loads, and this site must keep Google sign-in working while Resend is unset. Its sign-in lookup is also keyed on the Convex caller address, and Next.js sends sign-in through `/auth/signin`, so that lookup would share one server bucket. The copy refuses sign-up for an address a member already holds, and it does not call `setupEmailPassword`'s lookup during the proxied sign-in.

Passwords are hashed by the password component. A new email account must open the confirmation link before the first session. Password reset uses a 10-minute link. Convex Auth currently sends those messages only through Resend.

Turn email sending on by setting these on the Convex deployment (`npx convex env set`, add `--prod` for production):

- `AUTH_EMAIL_SENDER` = `resend`
- `RESEND_API_KEY` = the Resend API key
- `AUTH_EMAIL_FROM` = a from-address on a domain verified in Resend, such as `Sapiens First <no-reply@sapiensfirst.org>`

Until all three are set, `/join` shows only Google. Google sign-in does not depend on Resend. The `sapiensfirst.org` domain must be verified in Resend before `AUTH_EMAIL_FROM` can use it.

The email flow never modifies or retires an existing member. Email sign-up refuses an address already stored on a member, after the rate-limited email check. A pending email sign-up does not store the address on `users.email` until confirmation. If another member took that address before confirmation, confirmation returns `EMAIL_TAKEN`, removes the verified email written by that completion, mints no session, and the page tells the person to continue with Google. Password recovery and email sign-in also refuse an account whose verified address is held by another member. A later Google sign-in still uses the existing `createGoogleUser` lookup, which attaches that Google account to the confirmed email member with the same address. Email sign-in first asks the browser to take a visitor lookup ticket, limited to 60 attempts an hour for that visitor address. The ticket stores the email only when it is at most 254 characters, and each ticket request deletes a bounded batch of expired tickets and limit rows.

These changes ship even while the email flag is off: sign-out accepts `Origin: null` only when `Sec-Fetch-Site` is `same-origin`; the privacy page says a member may sign in with Google or with an email address and password; and the deployment gains the `emailSignInTickets` and `emailSignInLimits` tables plus the Convex Auth email, password, and Resend components.

1. `/join` renders `GoogleSignIn`, which starts sign-in from the browser and asks to come back to `/onboarding`. Convex only returns to the origin in its `SITE_URL` variable. When email password is enabled, the same page also offers email sign-in, sign-up, and forgot password.
2. `/onboarding` finishes Google sign-in: `FinishSignIn` exchanges the one-time code and the session lands in httpOnly cookies through `/auth/signin`. Email sign-in uses the same route after the browser takes a visitor lookup ticket. Email confirmation lands on `/validate-email` and password reset on `/reset-password`. On first Google sign-in `users.ts` creates the user and an empty profile, or links an existing member by Google account, then by verified email. Email confirmation does not merge or retire another member.
3. `proxy.ts` refreshes the session on account routes through `/auth/refresh`, and on the Server Action requests of `/action/take-action`. Server code reads the member's token with `signedIn()`.
4. `getMembershipAccess()` (`lib/members/access.ts`) guards member pages: signed in → profile complete → current agreement accepted. It redirects to the missing step. If Convex cannot be reached it reports an outage instead of signing the member out.
5. Return paths go through `memberReturnPath`, which only allows a fixed list, so redirects cannot leave the site. `/atlas/me` is on that list only while `atlasPublic` is `true`.

`profiles.save` and `profiles.acceptAgreement` repeat the form's checks on the server with `validateProfile` from `lib/members/profile.ts`. Sign-out is a `POST` to `/auth/signout` that checks the request origin, ends the Convex session and clears both cookies. Account pages send `Referrer-Policy: no-referrer`, so the browser posts `Origin: null`; that request is accepted only when `Sec-Fetch-Site` is `same-origin`.

### Discord

Members link Discord from the dashboard. `connectDiscord` stores a random state and PKCE verifier in a cookie scoped to `/auth/discord`. The callback checks both and calls `discord.finishLink`, which exchanges the code, refuses an account already linked to someone else, saves the link, adds the member to the server with their profile name as nickname and grants the member role. The profile name is intentionally the Discord nickname. The callback URL, `APP_URL` + `/auth/discord/callback`, must be a redirect in the Discord application.

## Security

- **Headers** (`next.config.ts`, `proxy.ts`): `nosniff`, referrer policy, permissions policy and a Content-Security-Policy built by `contentSecurityPolicy()` in `lib/csp.ts`. Account routes add `frame-ancestors 'none'`, `X-Frame-Options: DENY` and `Cache-Control: private, no-store`.
- **Content-Security-Policy:** scripts, styles and fonts are same-origin. Connections are limited to the site and the Convex deployment. Frames are limited to Google Calendar and Google Forms. Forms may only post to the site, Google and Discord. Adding a new embed or third-party script means updating that function.
- **Bot protection:** every public form action calls `passesBotCheck()`. `next.config.ts` must stay wrapped in `withBotId`.
- **Access:** tables are never exposed directly. Each public function checks its arguments and the caller, and returns only the fields the page needs. Public Atlas rows never include who holds a role.
- **Secrets:** Google, Discord and Resend secrets live on the Convex deployment (`npx convex env set`), never in code, logs, URLs or the website's environment. The one exception on Vercel is `CONVEX_DEPLOY_KEY`, a build-time deploy credential set for Production only; the site does not read it at runtime.

## Data access patterns

- Public Atlas data is cached with `unstable_cache` for 60 seconds (`lib/atlas/data.ts`). Per-person data (holder names, my roles) is never cached.
- Slow third-party calls (Discord) sit behind `Suspense` so the rest of the page streams first.

## Schema changes

Change `convex/schema.ts` in the same pull request as the code that needs it. A new field on a table that already has rows starts as `v.optional(...)`; `npx convex dev` and `npx convex deploy` refuse a schema that existing documents do not match. Editing Atlas records is covered in the [database guide](database.md).

### `/action` data

Sign-ups and call logs for the special session are in the `signups` and `calls` tables. A `click` row means the visitor tapped a call or email button; a `call` row means they confirmed it. Each sign-up gets one row per email, and `forms.addSignup` returns its ID. The `take-action` action keeps that ID in the httpOnly `cml-signup` cookie (path `/action`) and sends it with every call, so `calls.signupId` names who called. Both actions send the member's session when there is one: `proxy.ts` also matches the page's Server Action requests (the `next-action` header), so the session is refreshed for them while the page itself stays static, so a signed-in member's calls carry `userId`, and a sign-up, new or repeated, carries it only when its email is their verified Google email. The page waits for the sign-up to finish before logging calls, so the first call already has the cookie. Calls logged before this change carry neither. The page keeps the visitor's ZIP in `sessionStorage`, not the URL, so a person who comes back from the phone app returns to their steps, while a shared link always starts at the form.

From a terminal (add `--prod` for the live data):

- `npx convex run admin:pendingReports` lists reports waiting for review, and `npx convex run admin:setApproved '{"id":"<id>"}'` publishes one.
- `npx convex run admin:csv '{"table":"signups","cursor":null}'` returns a page of CSV lines; or export a table from the Convex dashboard.

## Tests

Tests mock `next/headers`, `next/navigation`, `convex/nextjs` and `@/lib/convex` with the fakes in `scripts/fakes.ts`. Convex functions run in memory with `convex-test`: `backend()` gives a fresh database and `auth.userId` sets the signed-in member. Route a call through to it with `convex.on("module:function", ...)` to test a page and its backend together. Follow `scripts/discord.test.ts` for the pattern.
