# Atlas editing guide

Convex is the source for all data in Sapiens First. Atlas is not on the public website while `atlasPublic` in `lib/flags.ts` is `false`. The notes below describe the page once it is published. That page shows circles and roles from the `governance` table. Those rows refresh from a shared cache about every 60 seconds. Who fills a role is loaded per request for signed-in members and is not part of that cache. Refresh the website to check a public edit.

Edit records in the Convex dashboard (`npx convex dashboard`, then Data), on the production deployment for the live site. Field names are in `convex/schema.ts`.

## What lives where

| Table                      | What it holds                                                                                   |
| -------------------------- | ----------------------------------------------------------------------------------------------- |
| `governance`               | Circles, roles and their responsibilities. `publicId` is the Atlas ID; `parentCircleId` points to a circle's `publicId`. |
| `assignments`              | Who holds each circle or role, with start and end dates. `profileLegacyId` is the holder's profile `legacyId`. `userId` is optional until every row is backfilled; readers still use `profileLegacyId`. |
| `users` and `profiles`     | The member's account and profile. `profiles.legacyId` is the member's stable ID.                |
| `discordLinks`             | Each member's linked Discord account.                                                           |
| `signatures`, `interests`  | Campaign signatures and interest in membership, Fellowship, or starting a Circle.               |
| `signups`, `calls`, `reports` | The `/action` special session.                                                               |
| `supporters`               | One row per email, gathered from interests, signatures, sign-ups, profiles and accounts. Holds consent and unsubscribe state for mailings. The backfill rebuilds it from those tables and keeps an unsubscribe. Only `supporters.unsubscribeByToken` is public, and it returns nothing. |
| `progressSettings`, `progressCounts` | The moving call goal and the denormalized call totals. See [progress](special-session-progress.md). |
| `clock`                    | Today's date, refreshed hourly. Atlas uses it to tell current assignments from past ones.       |

Sign-in sessions are stored by Convex Auth in its own component tables. Do not edit them.

Membership is currently free. Dashboard access requires a verified sign-in, a complete profile and acceptance of the current member agreement.

The public Atlas page reads only rows whose `status` is `Active`, and returns no person fields (`profileLegacyId`, `displayInitials`, `engagementLevel`, `assignmentBasis`). Signed-out visitors see Redacted in place of a person. Full holder names come from `atlas.roleHolders`, only for a signed-in member, and are not part of the shared Atlas cache. A member who holds a current role sees every holder; anyone else sees only themselves. Keep personal contact details, private notes, and secrets out of Atlas. Atlas roles and the `Staff` engagement label describe contributions. The one exception is the Active `Website administrator` role (`G-900`): a current assignment to that role, judged by the start and end dates, lets that signed-in user open campaign progress. No other role, circle, or engagement label grants access.

## Editing rules

- **Keep IDs stable.** New IDs use `G-` or `D-` followed by digits, and links such as `/atlas#G-052` depend on them. Names must be nonblank. Use the exact types and statuses in the schema. A `parentCircleId` must point to a record of type `Circle`, and parent chains cannot loop.
- **Assign a person.** Have them sign in and save their profile. Find their `legacyId` and `userId` in `profiles`, then add an `assignments` row with that `profileLegacyId` and `userId`, the `governanceId` of the circle or role, a `startedAt` date (`YYYY-MM-DD`), a unique `legacyId`, `createdAt` and `open: true`. When they step down, set `endedAt` instead of deleting the row. The hourly job corrects `open` from the dates. Existing rows without `userId` are filled by `assignmentUsers:backfill`; `assignmentUsers:reconcile` reports how many rows still lack a matching `userId`, and `assignmentUsers:undoBackfill` clears only a `userId` that the backfill wrote.
- **Hide a record.** Set its `status` to `Planned` or `Retired`. Circles and roles inside a hidden circle move to the top level, so hide those too.

## Workflow

1. Find the exact rows. Use the Atlas record IDs and check the current values. If anything is ambiguous, ask before editing.
2. Edit only Atlas. For routine changes, add or edit documents in `governance` and `assignments`. Keep accounts, intake, and schema changes out of Atlas edits.
3. Verify. Change only the requested fields, then re-read the affected documents to confirm the changes.
