# Architecture

The site is a Next.js 16 App Router application in TypeScript, styled with Tailwind CSS v4 and deployed on Vercel. Supabase (Postgres and Auth) is the source of all data. There is no separate API server: pages read data on the server, and forms write through Server Actions.

## Folders

| Path                        | What lives there                                                                                   |
| --------------------------- | -------------------------------------------------------------------------------------------------- |
| `app/(site)`                | Pages that share the Sapiens First header and footer (`layout.tsx`), plus their `actions.ts` files |
| `app/no-tech-kings`         | The No Tech Kings campaign, with its own theme, header and footer                                  |
| `app/auth`                  | Route handlers for Google and Discord sign-in callbacks, sign-out and the header account lookup    |
| `app/layout.tsx`            | Root HTML, fonts, analytics                                                                        |
| `app/globals.css`           | Design tokens and base styles (see [design system](design-system.md))                              |
| `components/ui`             | shadcn primitives                                                                                  |
| `components/shared`         | Components reused across pages                                                                     |
| `components/pages`          | Components used by a single page                                                                   |
| `components/atlas`          | The Atlas explorer                                                                                 |
| `components/members`        | Join, onboarding, agreement and dashboard                                                          |
| `lib`                       | Server and shared logic: Supabase clients, validation, site config, campaign content, Atlas model  |
| `supabase/migrations`       | SQL migrations for the database (see [database](database.md))                                      |
| `scripts`                   | Vitest tests, one file per feature, and the shared mocks in `fakes.ts`                             |
| `proxy.ts`                  | Request proxy (Next 16's middleware) that refreshes the Supabase session on account routes         |
| `instrumentation-client.ts` | Vercel BotID setup for pages whose forms post                                                      |

## Rendering

Pages are prerendered at build unless they need the visitor. `/campaigns/[slug]` is prerendered for each campaign in `lib/campaigns.ts`, and `/atlas` revalidates every 60 seconds. Account pages (`/join`, `/onboarding`, `/agreement`, `/dashboard`, `/atlas/me`) render per request. `/no-tech-kings/volunteer` redirects to `/join`. Keep a page static unless it reads cookies, headers or search params. Environment variables are read at build time, so changing one needs a redeploy.

## Features

| Feature                                    | Where                                                                                                   |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| Campaigns and signatures                   | `lib/campaigns.ts`, `app/(site)/campaigns`, `components/pages/campaign.tsx`                             |
| Membership, Fellowship and Circle interest | `app/(site)/interest-actions.ts`, `components/members/interest-form.tsx`                                |
| Sign-in, onboarding, agreement, dashboard  | `app/auth`, `app/(site)/{join,onboarding,agreement,dashboard}`, `lib/members`, `components/members`     |
| Discord linking                            | `app/(site)/dashboard/discord-actions.ts`, `app/auth/discord`, `lib/members/discord.ts`                 |
| Atlas                                      | `app/(site)/atlas`, `components/atlas`, `lib/atlas`                                                     |
| No Tech Kings                              | `app/no-tech-kings`, `lib/no-tech-kings`, `components/pages/ntk*.tsx`                                   |
| Email to the Governor                      | `app/no-tech-kings/act`, `lib/no-tech-kings/act.ts`, `components/pages/email-governor.tsx`              |
| Volunteer form                             | `/no-tech-kings` and `/no-tech-kings/volunteer` send people to `/join`. Form code remains in `components/pages/volunteer-form.tsx` and `lib/no-tech-kings/volunteer*.ts` |
| Journey model                              | `app/(site)/journey`, `lib/journey-model.ts`, `components/pages/growth-journey.tsx`                     |
| SEO and sharing                            | `pageMetadata()` in `lib/site.ts`, `app/sitemap.ts`, `app/robots.ts`, `app/no-tech-kings/*-image.tsx`   |
| Errors and loading                         | `error.tsx`, `loading.tsx` and `not-found.tsx` in `app`                                                 |

## Request flow

1. **Static pages** are served from Vercel's cache. Interactive parts hydrate as client components.
2. **Forms** call a Server Action next to the route; see [backend](backend.md) for the pattern every action follows.
3. **Account routes** pass through `proxy.ts`, which refreshes the Supabase session cookie and marks the response private. The page then verifies the user on the server with `getMembershipAccess()` and redirects to join, onboarding or the agreement if a step is missing.
4. **Atlas** loads public rows through a 60-second cache. Holder names load per request for signed-in members (see [database](database.md)).

## Environment variables

| Variable                                    | Needed for                                                                                                                                   |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`  | Atlas, forms, sign-in                                                                                                                        |
| `SUPABASE_SECRET_KEY`                       | Volunteer form writes and Discord links (server only)                                                                                        |
| `APP_URL`                                   | Sign-in redirects; the site origin, such as `http://localhost:3000`                                                                          |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`  | Google sign-in. Server only, and the same client configured in Supabase Auth                                                                 |
| `DISCORD_*`                                 | Linking member accounts to Discord                                                                                                           |
| `VOLUNTEER_FORM_SECRET`, `VOLUNTEER_WRITES` | Volunteer form writes, only in production when `VOLUNTEER_WRITES` is `on`. `/no-tech-kings` and `/no-tech-kings/volunteer` send people to `/join` instead of showing the form |

Copy `.env.example` to `.env.local`. Without Supabase variables the site still builds and runs; Atlas and forms show that they are unavailable. No variable is exposed to the browser, so none uses the `NEXT_PUBLIC_` prefix.
