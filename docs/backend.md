# Backend

The backend is Convex. The database, its schema, every read and write, Google sign-in and the Discord integration live in `convex/`. Next.js renders pages and runs Server Actions, which call Convex functions with `fetchQuery`, `fetchMutation` and `fetchAction` from `convex/nextjs`. The running website holds no database credentials and no third-party secrets; the only Convex credential on Vercel is `CONVEX_DEPLOY_KEY`, which the production build uses to deploy and the site never reads.

## Convex functions (`convex/`)

| File                      | What it does                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `schema.ts`               | Every table, field and index                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `auth.ts`                 | Convex Auth with Google: sign-in, session refresh and sign-out                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `users.ts`                | Creates the member's user and empty profile on first sign-in, and links an existing member by Google account or verified email                                                                                                                                                                                                                                                                                                                                                          |
| `profiles.ts`             | The signed-in member's profile (`current`, `save`, `acceptAgreement`) and the header badge                                                                                                                                                                                                                                                                                                                                                                                              |
| `discord.ts`              | Discord status, linking and unlinking (actions that call the Discord API with the bot token)                                                                                                                                                                                                                                                                                                                                                                                            |
| `atlas.ts`                | Public Atlas rows, the member's own roles and role holder names                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `intake.ts`               | Public writes: campaign signatures and interest sign-ups                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `forms.ts`                | Public writes for the `/action` special session: sign-ups and call logs                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `admin.ts`                | Internal tools for the `/action` data, run from the CLI or dashboard                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `progress.ts`             | Admin-only special session progress: aggregate call counts, moving goal, and publication of those aggregates                                                                                                                                                                                                                                                                                                                                                                            |
| `clock.ts`, `crons.ts`    | Hourly jobs that record today's date, keep each assignment's `open` flag current, and rebuild special session progress counts                                                                                                                                                                                                                                                                                                                                                           |
| `importRecords.ts`        | Internal upsert used to import the records from the previous database                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `assignmentUsers.ts`      | Backfill, undo and reconciliation for the optional `assignments.userId`                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `supporters.ts`           | Derived supporter list for email blasts: backfill, consent and the public unsubscribe mutation. Other modules keep it in sync when they write an email                                                                                                                                                                                                                                                                                                                                  |
| `friendsOfTheMovement.ts` | Private Friends of the Movement list: internal import, add, unsubscribe and recipient queries. Rows key by email or `legacyId`. Does not write `supporters` and sends no email. `add` can also record a Zeffy gift when a notification is passed                                                                                                                                                                                                                                        |
| `gifts.ts`                | Private donations ledger: fee rule, Zeffy recording, `importGifts` with dry run and undo, Mercury match, aggregate totals, and `sheetRows` for the Financial Plan. Names stay off unless `includeNames` is true. Stages are `pipeline`, `committed`, `received` and `banked`. Zeffy auto-log starts at `received` and moves to `banked` when Mercury-matched. Fee rows link to a parent gift and are excluded from gross. `ingestZeffyGift` upserts a Zeffy friend and records one gift |
| `http.ts`                 | `/gift-totals` stays 404 unless `GIFT_TOTALS_SECRET` is set. `?view=rows` returns sheet rows. `includeNames=1` adds `donor_name` and still never returns emails. `POST /zeffy-gift` stays 404 unless `ZEFFY_INGEST_SECRET` is set                                                                                                                                                                                                                                                       |
| `model.ts`                | Shared helpers: `currentMember`, `requireMember` and Atlas lookups                                                                                                                                                                                                                                                                                                                                                                                                                      |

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

Sign-in is Google OAuth through Convex Auth. Google returns to the Convex deployment at `https://<deployment>.convex.site/oauth/google/callback`, which must be listed in the Google client's authorized redirect URIs.

1. `/join` renders `GoogleSignIn`, which starts sign-in from the browser and asks to come back to `/onboarding`. Convex only returns to the origin in its `SITE_URL` variable.
2. `/onboarding` finishes sign-in: `FinishSignIn` exchanges the one-time code and the session lands in httpOnly cookies through `/auth/signin`. On first sign-in `users.ts` creates the user and an empty profile, or links an existing member by Google account, then by verified email.
3. `proxy.ts` refreshes the session on account routes through `/auth/refresh`, and on the Server Action requests of `/action/take-action`. Server code reads the member's token with `signedIn()`.
4. `getMembershipAccess()` (`lib/members/access.ts`) guards member pages: signed in → profile complete → current agreement accepted. It redirects to the missing step. If Convex cannot be reached it reports an outage instead of signing the member out.
5. Return paths go through `memberReturnPath`, which only allows a fixed list, so redirects cannot leave the site. `/atlas/me` is on that list only while `atlasPublic` is `true`.

`profiles.save` and `profiles.acceptAgreement` repeat the form's checks on the server with `validateProfile` from `lib/members/profile.ts`. Sign-out is a `POST` to `/auth/signout` that checks the request origin, ends the Convex session and clears both cookies.

### Discord

Members link Discord from the dashboard. `connectDiscord` stores a random state and PKCE verifier in a cookie scoped to `/auth/discord`. The callback checks both and calls `discord.finishLink`, which exchanges the code, refuses an account already linked to someone else, saves the link, adds the member to the server with their profile name as nickname and grants the member role. The profile name is intentionally the Discord nickname. The callback URL, `APP_URL` + `/auth/discord/callback`, must be a redirect in the Discord application.

## Security

- **Headers** (`next.config.ts`, `proxy.ts`): `nosniff`, referrer policy, permissions policy and a Content-Security-Policy built by `contentSecurityPolicy()` in `lib/csp.ts`. Account routes add `frame-ancestors 'none'`, `X-Frame-Options: DENY` and `Cache-Control: private, no-store`.
- **Content-Security-Policy:** scripts, styles and fonts are same-origin. Connections are limited to the site and the Convex deployment. Frames are limited to Google Calendar and Google Forms. Forms may only post to the site, Google and Discord. Adding a new embed or third-party script means updating that function.
- **Bot protection:** every public form action calls `passesBotCheck()`. `next.config.ts` must stay wrapped in `withBotId`.
- **Access:** tables are never exposed directly. Each public function checks its arguments and the caller, and returns only the fields the page needs. Public Atlas rows never include who holds a role.
- **Secrets:** Google and Discord secrets live on the Convex deployment (`npx convex env set`), never in code, logs, URLs or the website's environment. The one exception on Vercel is `CONVEX_DEPLOY_KEY`, a build-time deploy credential set for Production only; the site does not read it at runtime.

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
- `npx convex run admin:setWebsiteAdministrator '{"userId":"<users id>","grant":true}'` gives that user the website administrator role, which opens `/action/progress`. See [progress](special-session-progress.md).
- `npx convex run admin:rebuildProgressCounts` recounts existing call rows into the progress totals. An hourly job also rebuilds those totals.

## Zeffy gift ingest

`POST /zeffy-gift` on the Convex `.convex.site` host records one Zeffy gift. The route returns 404 unless the Convex variable `ZEFFY_INGEST_SECRET` is set. Callers send `Authorization: Bearer <ZEFFY_INGEST_SECRET>`. The body is JSON, at most 16KB:

```json
{
  "gmailMessageId": "msg-fake-1",
  "donationDate": "2026-12-15",
  "amountCents": 10000,
  "email": "ada@example.org",
  "name": "Ada Example",
  "anonymous": false,
  "recurring": false,
  "fund": "sapiens_first_general",
  "notes": "optional"
}
```

`gmailMessageId`, `donationDate` (`YYYY-MM-DD`), `amountCents` (integer greater than 0), `anonymous` and `recurring` are required. `email`, `name`, `fund` and `notes` are optional. `fund` defaults to `sapiens_first_general`. The gift is stored with `source` `zeffy` and `externalId` equal to `gmailMessageId`, which is the same key a backfill must use for Zeffy rows. A repeat `gmailMessageId` returns `{ "gift": "unchanged", "friend": "unchanged" }` and writes nothing. Anonymous gifts store no email or name. An unsubscribed friend stays unsubscribed. The response contains only outcome codes. Error responses name the field and do not echo donor data.

## Financial Plan sheet

`gifts.sheetRows` returns one row per non-fee gift. `gift_id` is `source:externalId`. `donor_ref` is a salted hash of the friend's `legacyId` or normalized email, the supporter email, or the gift key when the gift is anonymous. The salt is the Convex variable `GIFT_DONOR_REF_SALT`, and every deployment that feeds the sheet must use the same value. Names stay off unless `includeNames` is true. Emails are never returned. Fund, stage, type and channel labels are fixed strings. The Google Apps Script in `scripts/apps-script/gifts-from-convex.gs` writes those rows to the `Gifts (from Convex)` tab. Setup is in `scripts/apps-script/README.md`.

## Tests

Tests mock `next/headers`, `next/navigation`, `convex/nextjs` and `@/lib/convex` with the fakes in `scripts/fakes.ts`. Convex functions run in memory with `convex-test`: `backend()` gives a fresh database and `auth.userId` sets the signed-in member. Route a call through to it with `convex.on("module:function", ...)` to test a page and its backend together. Follow `scripts/discord.test.ts` for the pattern.
