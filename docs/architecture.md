# Architecture

The site is a Next.js 16 App Router application in TypeScript, styled with Tailwind CSS v4 and deployed on Vercel. Supabase (Postgres and Auth) is the source of all data, except the California special-session pages at `/action`. Those pages are static files in `public/action`, and their sign-ups and call logs go to Convex. There is no separate API server for the rest of the site: pages read data on the server, and forms write through Server Actions.

## Folders

| Path                        | What lives there                                                                                   |
| --------------------------- | -------------------------------------------------------------------------------------------------- |
| `app/(site)`                | Pages that share the Sapiens First header and footer (`layout.tsx`), plus their `actions.ts` files |
| `app/auth`                  | Route handlers for Google and Discord sign-in callbacks, sign-out and the header account lookup    |
| `app/layout.tsx`            | Root HTML, fonts, analytics                                                                        |
| `app/globals.css`           | Design tokens and base styles (see [design system](design-system.md))                              |
| `components/ui`             | shadcn primitives                                                                                  |
| `components/shared`         | Components reused across pages                                                                     |
| `components/pages`          | Components used by a single page                                                                   |
| `components/atlas`          | The Atlas circles view, its details panel and search                                               |
| `components/members`        | Join, onboarding, agreement and dashboard                                                          |
| `lib`                       | Server and shared logic: Supabase clients, validation, site config, campaign content, Atlas model  |
| `supabase/migrations`       | SQL migrations for the database (see [database](database.md))                                      |
| `campaigns/california-must-lead` | Convex functions for that campaign. Deploy with `npx convex deploy` from that folder; the Next.js build does not deploy them |
| `scripts`                   | Vitest tests, one file per feature, and the shared mocks in `fakes.ts`                             |
| `proxy.ts`                  | Request proxy (Next 16's middleware) that returns 404 for `/learn`, unpublished Atlas routes and unpublished campaign routes, and refreshes the Supabase session on account routes |
| `instrumentation-client.ts` | Vercel BotID setup for pages whose forms post                                                      |

## Rendering

Pages are prerendered at build unless they need the visitor. Campaigns stay unpublished while `campaignsPublic` in `lib/site.ts` is `false`: `proxy.ts` rewrites `/campaigns` and everything under it to the site 404, and the pages call `notFound()`. The campaign source stays in `app/(site)/campaigns`. Account pages (`/join`, `/onboarding`, `/agreement`, `/dashboard`) render per request. Atlas is withheld while `atlasPublic` in `lib/site.ts` is `false`. `proxy.ts` rewrites `/atlas` and everything under it to the site 404 before the page renders, the pages call `notFound()` as well, and the menu, footer, sitemap and robots file omit them. To publish Atlas, set `atlasPublic` to `true` and set `dynamic` in `app/(site)/atlas/me/page.tsx` back to `"force-dynamic"`. The proxy already matches those routes: once the flag is on, `/atlas/me` refreshes the session and `/atlas` is served as a normal page. When it is public, `/atlas` revalidates every 60 seconds and `/atlas/me` renders per request. `/no-tech-kings` and everything under it redirect to `/action`. `/learn` is not a page. `proxy.ts` returns 404 for it and for anything under it, and nothing in the menu, footer, or page copy links to it. Keep a page static unless it reads cookies, headers or search params. Environment variables are read at build time, so changing one needs a redeploy.

## Features

| Feature                                    | Where                                                                                                 |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| Campaigns and signatures                   | `lib/campaigns.ts`, `app/(site)/campaigns`, `components/pages/campaign.tsx`                           |
| Membership, Fellowship and Circle interest | `app/(site)/interest-actions.ts`, `components/members/interest-form.tsx`                              |
| Sign-in, onboarding, agreement, dashboard  | `app/auth`, `app/(site)/{join,onboarding,agreement,dashboard}`, `lib/members`, `components/members`   |
| Discord linking                            | `app/(site)/dashboard/discord-actions.ts`, `app/auth/discord`, `lib/members/discord.ts`               |
| Atlas                                      | `app/(site)/atlas`, `components/atlas`, `lib/atlas`                                                   |
| California special session                 | `app/(site)/action`, `lib/action`, `components/pages/action*.tsx`, `campaigns/california-must-lead`   |
| Journey model                              | `app/(site)/journey`, `lib/journey-model.ts`, `components/pages/growth-journey.tsx`                   |
| SEO and sharing                            | `pageMetadata()` in `lib/site.ts`, `app/sitemap.ts`, `app/robots.ts` |
| Errors and loading                         | `error.tsx`, `loading.tsx` and `not-found.tsx` in `app`                                               |

## Request flow

1. **Static pages** are served from Vercel's cache. Interactive parts hydrate as client components.
2. **Forms** call a Server Action next to the route; see [backend](backend.md) for the pattern every action follows.
3. **`/learn`** is stopped in `proxy.ts` with a 404, and the visitor sees the site's not-found page. The handbook is not linked from the public site.
4. **Account routes** pass through `proxy.ts`, which refreshes the Supabase session cookie and marks the response private. The page then verifies the user on the server with `getMembershipAccess()` and redirects to join, onboarding or the agreement if a step is missing.
5. **Atlas** is unpublished. `proxy.ts` rewrites `/atlas` and `/atlas/me` to the site 404. The circles, roles and holder-name code stay in `app/(site)/atlas`, `components/atlas` and `lib/atlas`. When `atlasPublic` is `true`, public rows load through a 60-second cache and holder names load per request for signed-in members (see [database](database.md)).
6. **Campaigns** are unpublished. `proxy.ts` rewrites `/campaigns` and every campaign URL to the site 404. The campaign pages and signature action stay in `app/(site)/campaigns`. When `campaignsPublic` is `true`, those routes are served as normal public pages.

## Environment variables

| Variable                                   | Needed for                                                                   |
| ------------------------------------------ | ---------------------------------------------------------------------------- |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | Atlas, forms, sign-in                                                        |
| `SUPABASE_SECRET_KEY`                      | Discord links (server only)                                                  |
| `APP_URL`                                  | Sign-in redirects; the site origin, such as `http://localhost:3000`          |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google sign-in. Server only, and the same client configured in Supabase Auth |
| `DISCORD_*`                                | Linking member accounts to Discord                                           |

Copy `.env.example` to `.env.local`. Without Supabase variables the site still builds and runs, and forms show that they are unavailable. Atlas routes return the site 404 while `atlasPublic` is `false`, so they do not show an unavailable message. No variable is exposed to the browser, so none uses the `NEXT_PUBLIC_` prefix.
