# Special session campaign progress

`/action/progress` shows how confirmed special-session calls are landing across California. It is **admin-only by default**.

## What the page shows

- All 80 Assembly districts and 40 Senate districts, switchable or side by side.
- Which districts have at least one confirmed call (`kind === "call"`), and how many calls each district has received.
- Legislator name, party and district from `lib/action/legislators.json`.
- Governor confirmed calls and button taps, kept apart from Assembly and Senate district counts.
- Button taps (`kind === "click"`) as a secondary stat. They never count toward the call goal.
- A moving goal: confirmed calls fill a bar toward the current target. When that target is reached, the next tier opens (`startGoal`, then steps of `step`). Defaults are 100 and 100 if no settings row exists.

District outlines are bundled in `lib/action/district-maps.json`, simplified from the U.S. Census Bureau 2024 cartographic boundary files (1:500,000). Those files follow the 2021 Citizens Redistricting Commission maps. The page does not call a map API.

## Admin access

Admin access comes from one Atlas role, `Website administrator` (`G-900`). The signed-in user’s profile is matched to a current assignment on that role. Current means the start date has arrived and the end date has not, using the `clock` day rather than the `open` flag. No other role, the `Staff` label, or an email grants admin.

Create the role if needed and grant it (add `--prod` for the live deployment). Look up the `users` id in the Convex dashboard first:

```bash
npx convex run admin:setWebsiteAdministrator '{"userId":"<users id>","grant":true}'
```

Pass `"grant":false` to end that assignment. The mutation refuses to remove the last current holder.

The page and `progress.summary` both refuse anyone who is not an admin while the campaign is unpublished. `progress.summary` reads the denormalized `progressCounts` row and returns only per-district counts, totals and goal progress. It never loads the `calls` table, and it never returns `signupId`, `userId`, names, emails, ZIPs, or rows from `signups` or `reports`. `forms.addCall` updates those totals when a call is logged. A call that arrives while a rebuild is running is added to the staging totals, and the scan skips calls created after the rebuild started, so the final publish does not drop it. The staging row stores the cursor the rebuild still expects. A repeat of that page, or of any earlier page, does not add calls or schedule another page. If older calls exist and the totals are not ready, the page starts a rebuild and shows that progress is unavailable until that rebuild finishes, rather than publishing a partial count. After this change first ships, run `npx convex run admin:rebuildProgressCounts` so earlier calls are included. An hourly job rebuilds the same totals, and a second rebuild is skipped while one is already running.

While `progressPublic` in `lib/flags.ts` is `false`, the `/action/progress` entry in `lib/routes.ts` stays unpublished:

- The route stays out of the menu, footer, sitemap and robots allow rules.
- `proxy.ts` refreshes the session on `/action/progress`.
- Signed-out visitors are rewritten to the site 404. That response is marked `private, no-store`, because the same URL is the admin dashboard when a session cookie is present. Signed-in visitors who are not admins also get the site 404. A failed access check does too: while the page is unpublished, only a confirmed admin sees it.
- The page is `noindex`.

## Moving goal

Admins can set the starting target and step size on the page. The values live in `progressSettings`. Confirmed calls are the only input to the moving goal.

## Publish later

1. Allow public aggregate reads: on the admin page, choose **Allow public aggregates**, or run `npx convex run admin:setProgressPublic '{"public":true}'`.
2. Set `progressPublic` to `true` in `lib/flags.ts` and deploy.

That flag publishes the route in `lib/routes.ts`. The menu, sitemap and robots file follow the registry, and signed-out visitors can open `/action/progress`. Keep the Convex flag in step so the aggregate query can be read without an admin session. Goal edits stay admin-only.
