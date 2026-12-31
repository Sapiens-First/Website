# Architecture

The site is a Next.js 16 App Router application in TypeScript, styled with Tailwind CSS v4 and deployed on Vercel. Convex is the backend for all data and for sign-in: the database, the functions that read and write it, Google sign-in through Convex Auth, and the Discord integration. There is no separate API server: pages read data on the server through Convex queries, and forms write through Server Actions that call Convex mutations.

## Folders

| Path                        | What lives there                                                                                                                                                                                                                         |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app/(site)`                | Pages that share the Sapiens First header and footer (`layout.tsx`), plus their `actions.ts` files                                                                                                                                       |
| `app/auth`                  | Route handlers for the Convex Auth session (`signin`, `refresh`, `signout`), the Discord callback and the header account lookup                                                                                                          |
| `app/layout.tsx`            | Root HTML, fonts, analytics                                                                                                                                                                                                              |
| `app/globals.css`           | Design tokens and base styles (see [design system](design-system.md))                                                                                                                                                                    |
| `components/ui`             | shadcn primitives                                                                                                                                                                                                                        |
| `components/shared`         | Components reused across pages                                                                                                                                                                                                           |
| `components/pages`          | Components used by a single page                                                                                                                                                                                                         |
| `components/atlas`          | The Atlas circles view, its details panel and search                                                                                                                                                                                     |
| `components/members`        | Join, onboarding, agreement and dashboard                                                                                                                                                                                                |
| `lib`                       | Server and shared logic: the Convex connection (`lib/convex.ts`), validation, site metadata, flags, routes, navigation, CSP, campaign content, Atlas model                                                                               |
| `convex`                    | The Convex backend: schema, queries, mutations, actions, auth and crons (see [backend](backend.md)). `convex/_generated` is written by the Convex CLI                                                                                    |
| `scripts`                   | Vitest tests, one file per feature, shared mocks in `fakes.ts`, repo-walking helpers in `test-utils.ts`, `pr-merge-matches-review.sh` for the staff auto-merge check, and the Financial Plan export in `scripts/apps-script/`            |
| `proxy.ts`                  | Request proxy (Next 16's middleware) that returns 404 for `/learn`, unpublished Atlas routes and unpublished campaign routes, and refreshes the Convex Auth session on account routes and on the Server Actions of `/action/take-action` |
| `instrumentation-client.ts` | Vercel BotID setup for pages whose forms post                                                                                                                                                                                            |

## Rendering

Pages are prerendered at build unless they need the visitor. Public and flagged paths live in `lib/routes.ts`. `navGroups` and `app/sitemap.ts` read that registry, and `proxy.ts` reads it for hidden-route rewrites. Adding a new unpublished path prefix also requires adding it to the static `matcher` in `proxy.ts`, because Next.js requires a static matcher, or the rewrite never runs. Campaigns stay unpublished while `campaignsPublic` in `lib/flags.ts` is `false`: `proxy.ts` rewrites `/campaigns` and everything under it to the site 404, and the pages call `notFound()`. The campaign source stays in `app/(site)/campaigns`. Account pages (`/join`, `/onboarding`, `/agreement`, `/dashboard`) render per request. Atlas is withheld while `atlasPublic` in `lib/flags.ts` is `false`. `proxy.ts` rewrites `/atlas` and everything under it to the site 404 before the page renders, the pages call `notFound()` as well, and the menu, footer, sitemap and robots file omit them. To publish Atlas, set `atlasPublic` to `true` and set `dynamic` in `app/(site)/atlas/me/page.tsx` back to `"force-dynamic"`. The proxy already matches those routes: once the flag is on, `/atlas/me` refreshes the session and `/atlas` is served as a normal page. When it is public, `/atlas` revalidates every 60 seconds and `/atlas/me` renders per request. `/no-tech-kings` and everything under it redirect to `/action`. `/learn` is not a page. It stays unpublished while `learnPublic` in `lib/flags.ts` is `false`. `proxy.ts` returns 404 for it and for anything under it, and the menu, footer, and sitemap omit it. Keep the flag `false`; there is no Learn page to publish. Keep a page static unless it reads cookies, headers or search params. Environment variables are read at build time, so changing one needs a redeploy.

Keep feature work in the matching files. Put a feature's tests in `scripts/<feature>.test.ts` and its notes in the guide for that area. Do not append checks or write-ups to `scripts/site.test.ts`, `lib/site.ts`, or another shared file.

## Features

| Feature                                    | Where                                                                                                                                                                                                        |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Campaigns and signatures                   | `lib/campaigns.ts`, `app/(site)/campaigns`, `components/pages/campaign.tsx`                                                                                                                                  |
| Membership, Fellowship and Circle interest | `app/(site)/interest-actions.ts`, `components/members/interest-form.tsx`                                                                                                                                     |
| Sign-in, onboarding, agreement, dashboard  | `app/auth`, `app/(site)/{join,onboarding,agreement,dashboard}`, `lib/members`, `components/members`, `convex/auth.ts`, `convex/users.ts`, `convex/profiles.ts`                                               |
| Discord linking                            | `app/(site)/dashboard/discord-actions.ts`, `app/auth/discord`, `lib/members/discord.ts`, `convex/discord.ts`                                                                                                 |
| Atlas                                      | `app/(site)/atlas`, `components/atlas`, `lib/atlas`, `convex/atlas.ts`                                                                                                                                       |
| California special session                 | `app/(site)/action`, `lib/action`, `components/pages/action*.tsx`, `convex/forms.ts`, `convex/admin.ts`                                                                                                      |
| Supporter list                             | `convex/supporters.ts`, kept in sync from intake, sign-ups, imports, profiles and sign-in                                                                                                                    |
| Friends of the Movement list               | `convex/friendsOfTheMovement.ts`, a private Convex table separate from `supporters`                                                                                                                          |
| Donations ledger                           | `convex/gifts.ts`, private gift rows and aggregate totals. The sheet endpoint stays off until `GIFT_TOTALS_SECRET` is set. Apps Script setup is in `scripts/apps-script/README.md`                           |
| Journey model                              | `app/(site)/journey`, `lib/journey-model.ts`, `components/pages/growth-journey.tsx`                                                                                                                          |
| SEO and sharing                            | `pageMetadata()` in `lib/site.ts`, `lib/routes.ts`, `app/sitemap.ts`, `app/robots.ts`                                                                                                                        |
| Brand preview                              | `app/(site)/brand`, `app/(site)/brand/reference`, `components/pages/brand.tsx`, `components/pages/brand-reference.tsx`. Internal only: no menu, footer or sitemap entry, and both pages set `robots` noindex |
| Errors and loading                         | `error.tsx`, `loading.tsx` and `not-found.tsx` in `app`                                                                                                                                                      |

## Request flow

1. **Static pages** are served from Vercel's cache. Interactive parts hydrate as client components.
2. **Forms** call a Server Action next to the route; see [backend](backend.md) for the pattern every action follows.
3. **`/learn`** is stopped in `proxy.ts` with a 404, and the visitor sees the site's not-found page. The handbook is not linked from the public site.
4. **Account routes** pass through `proxy.ts`, which refreshes the Convex Auth session cookies and marks the response private. The page then verifies the user on the server with `getMembershipAccess()` and redirects to join, onboarding or the agreement if a step is missing.
5. **Atlas** is unpublished. `proxy.ts` rewrites `/atlas` and `/atlas/me` to the site 404. The circles, roles and holder-name code stay in `app/(site)/atlas`, `components/atlas` and `lib/atlas`. When `atlasPublic` is `true`, public rows load through a 60-second cache and holder names load per request for signed-in members (see [database](database.md)).
6. **Campaigns** are unpublished. `proxy.ts` rewrites `/campaigns` and every campaign URL to the site 404. The campaign pages and signature action stay in `app/(site)/campaigns`. When `campaignsPublic` is `true`, those routes are served as normal public pages.

## Environment variables

The website reads these from Vercel or `.env.local`:

| Variable                                                              | Needed for                                                                                         |
| --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_CONVEX_URL`                                              | The Convex deployment, such as `https://<name>.convex.cloud`. Required on every Vercel environment |
| `CONVEX_DEPLOYMENT`                                                   | Local only: the deployment `npx convex dev` pushes to. Written by the Convex CLI                   |
| `CONVEX_DEPLOY_KEY`                                                   | Vercel Production only: the production deploy key the build uses to run `npx convex deploy`        |
| `APP_URL`                                                             | Sign-in redirects; the site origin, such as `http://localhost:3000`                                |
| `DISCORD_CLIENT_ID`, `DISCORD_GUILD_ID`, `DISCORD_WELCOME_CHANNEL_ID` | The Discord authorize link and the community link. None of them is secret                          |

Secrets live on the Convex deployment, never in the website. The one exception is `CONVEX_DEPLOY_KEY`, which only the Vercel production build uses, to deploy Convex. Set the Convex secrets with `npx convex env set` (add `--prod` for production):

| Convex variable                                                                                                 | Needed for                                                                                                     |
| --------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `AUTH_GOOGLE_CLIENT_ID`, `AUTH_GOOGLE_CLIENT_SECRET`                                                            | Google sign-in                                                                                                 |
| `SITE_URL`                                                                                                      | The only origin sign-in may return to, such as `https://sapiensfirst.org`. Defaults to `http://localhost:3000` |
| `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, `DISCORD_BOT_TOKEN`, `DISCORD_GUILD_ID`, `DISCORD_MEMBER_ROLE_ID` | Discord linking. Without all five, Discord shows as unavailable                                                |
| `GIFT_TOTALS_SECRET`                                                                                            | Optional. Enables the read-only `/gift-totals` route. Leave unset to keep the route disabled                   |
| `GIFT_DONOR_REF_SALT`                                                                                           | Optional. Salt for sheet `donor_ref` values. Use the same value on every deployment that feeds the sheet       |

Copy `.env.example` to `.env.local`. Without `NEXT_PUBLIC_CONVEX_URL` the site still builds and runs locally, and sign-in and forms show that they are unavailable; a Vercel build without it fails. Atlas routes return the site 404 while `atlasPublic` in `lib/flags.ts` is `false`. `NEXT_PUBLIC_CONVEX_URL` is the only variable the browser sees: the join and onboarding pages connect to Convex to start and finish Google sign-in, so `contentSecurityPolicy()` allows that origin in `connect-src`.
