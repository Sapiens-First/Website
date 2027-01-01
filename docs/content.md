# Content

Most copy lives in the page that shows it. Shared or structured content lives in `lib/`.

## Where content lives

| Content                                               | File                                                                                                                          |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Campaigns                                             | `lib/campaigns.ts`                                                                                                            |
| Member agreement                                      | `lib/members/profile.ts` (`commitments`, `AGREEMENT_VERSION`)                                                                 |
| Publication flags                                     | `lib/flags.ts`                                                                                                                |
| Public and flagged routes                             | `lib/routes.ts`                                                                                                               |
| Navigation and social links                           | `lib/navigation.ts`                                                                                                           |
| Calendar, current action call, site metadata          | `lib/site.ts` (`actionCall` links to `/action`)                                                                               |
| Local chapters                                        | `lib/site.ts` (`discordCommunity`, `localChapters`)                                                                           |
| Brand colors, rules, voice, formats and agent prompts | `lib/brand.ts`                                                                                                                |
| Page copy                                             | The page in `app/` or its component in `components/pages`                                                                     |
| Images                                                | `public/assets`                                                                                                               |
| California special session                            | `app/(site)/action`; config, call scripts and links in `lib/action/campaign.ts`; legislators in `lib/action/legislators.json` |
| Special session progress                              | `app/(site)/action/progress`; maps in `lib/action/district-maps.json`; see [progress](special-session-progress.md)            |

## Add a campaign

A campaign needs both code and a schema change, in the same pull request.

1. Add an entry to `campaigns` in `lib/campaigns.ts`. The key is the URL slug (`/campaigns/your-slug`); fill every field the other campaigns have: title, objective, summary, metrics, headline, description, demand, intro, three points and the letter paragraphs.
2. Add the slug to `campaignId` in `convex/schema.ts`. Without it, every signature for the new campaign fails. The production build deploys the schema together with the page.
3. Run `npm test`. A test checks that the slugs in `lib/campaigns.ts` match the schema.
4. Open a pull request with a screenshot of the new page. The campaign page and the campaigns list pick it up automatically. The sitemap includes it only while `campaignsPublic` in `lib/flags.ts` is `true`.

Campaign text is a public demand made in Sapiens First's name, so maintainers review wording as closely as code.

## Edit copy

- Keep sentences short and plain. Use the existing voice: direct, hopeful, specific.
- Use typographic apostrophes and quotes (`’`, `“ ”`) and an en dash for ranges.
- Body copy goes in `Text`, headings in `Heading`, small labels in `Eyebrow` (see [design system](design-system.md)).
- Changing the member agreement means bumping `AGREEMENT_VERSION`, which asks every member to agree again. Do this only with maintainer approval.

## Pages, metadata and SEO

- Every public page exports `metadata` built with `pageMetadata()` from `lib/site.ts` (title, description, canonical path, Open Graph).
- Private pages set `robots: { index: false, follow: false }`.
- A new public page is added to `lib/routes.ts`. The sitemap reads that list. If the page belongs in the menu, give the route a `nav` entry; `navGroups` in `lib/navigation.ts` is built from the registry. A newly hidden path also needs a `matcher` entry in `proxy.ts`.
- Put a feature's tests in `scripts/<feature>.test.ts`. Do not append them to `scripts/site.test.ts` or another shared test file. Assert only the items that feature owns, for example that a hidden menu link is absent, rather than the full Resources list.
- Atlas stays out of the menu, footer, sitemap and robots allow rules while `atlasPublic` in `lib/flags.ts` is `false`. `proxy.ts` rewrites its routes to the site 404. Set the flag to `true`, and set `dynamic` in `app/(site)/atlas/me/page.tsx` back to `"force-dynamic"`, to publish it.
- Campaigns stay unpublished while `campaignsPublic` in `lib/flags.ts` is `false`. `proxy.ts` rewrites `/campaigns` and everything under it to the site 404, the pages call `notFound()`, and the sitemap, robots file and Circle page omit them. The campaign pages stay in `app/(site)/campaigns`. Set `campaignsPublic` to `true` to publish them again, then update the tests that expect them to stay hidden.
- Do not link to the handbook or add a public `/learn` page. That address stays unpublished while `learnPublic` in `lib/flags.ts` is `false` and returns 404. The registry holds menu and sitemap fields for `/learn`, and they stay unused while the flag is `false`.
- `/brand` is the brand guide for people. It shows and does not tell: a slideshow of finished pieces, then titled sections of examples, with no rules or reasons on the page. `/brand/agents` explains everything for AI agents, `/brand/agents.md` serves the same text, and `/brand/SKILL.md` serves it as a skill. A copy of the skill is in `.claude/skills/sapiens-first-brand`. All of them read from `lib/brand.ts`, so change a rule, line or format there, then run `npx vitest run scripts/brand.test.ts -u` to rewrite the copy.
  - **Versions:** `v2027-01-01` is the suggested version, and the website has not moved to it. `?v=old` shows the same pieces in the website's current colors and font. The colors are not final: people change them with a color wheel, and the link keeps their seven colors, the logo included. The values are in `lib/brand-options.ts`.
  - **Boards:** each example is a board in `components/pages/brand-boards.tsx`, `brand-compositions.tsx`, `brand-formats.tsx` or `brand-documents.tsx`, listed once as a plate in `brand.tsx`. `brand-stage.tsx` holds the slideshow, the version switch and the full-screen view, and `brand-popup.tsx` holds the pop-up call to action.
  - **Headlines** go through `brand-headline.tsx`, which sizes them to fill their box. Put `[brackets]` around the marked phrase and `|` before each word that must start a line. Every headline box needs a height, or a `hug` ratio. The stencil letters are our own edit of Londrina Solid, in `app/fonts` with its license.
  - **Photos** in `public/assets/brand` are openly licensed stand-ins: credit each one in the `photos` list, and do not use them elsewhere. Never crop through a head, at any width.
  - **Unlisted:** `/brand` and `/brand/agents` are in `lib/routes.ts` with no `nav` entry and no sitemap number, and both pages set `robots: { index: false, follow: false }`. The text routes send a `noindex` header, and `/brand/reference` redirects to `/brand/agents`. Do not add any of them to the menu, footer or sitemap.
- Special session progress stays admin-only while `progressPublic` in `lib/flags.ts` is `false`. The route in `lib/routes.ts` stays out of the menu, sitemap and robots allow rules. See [progress](special-session-progress.md) to publish it.

## The Policy page

The Policy page is kept in `app/(site)/_policy/page.tsx`. The leading underscore makes that folder private, so Next.js does not serve it and `/policy` shows the site 404. `policyPublished` in `lib/flags.ts` is `false`, which leaves the page out of the menu, footer, sitemap, About page and Campaigns page.

Edit the copy in `app/(site)/_policy/page.tsx`. To publish the page again, rename `app/(site)/_policy` to `app/(site)/policy`, set `policyPublished` to `true`, and update `scripts/policy.test.ts` so it expects the public page. That restores the route, the Policy item in the menu and footer, the sitemap entry, and the links on About and Campaigns.

## Images

- Put files in `public/assets`, compressed (WebP or optimized JPEG; SVG for line art).
- Show them with `next/image` and meaningful `alt` text, or `alt=""` when the image is decorative.
- `next/image` serves AVIF when the browser supports it, with WebP as the fallback. Device sizes include 2560, 2880 and 3264 so large and Retina screens can pick a sharp candidate without jumping to 3840.
- Only use photos you have the right to publish. Get consent from people who are recognizable.
