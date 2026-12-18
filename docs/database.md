# Atlas editing guide

Supabase is the source for all data in Sapiens First, except the `/action` campaign, whose sign-ups and call logs are stored in Convex. Atlas is not on the public website while `atlasPublic` in `lib/site.ts` is `false`. The notes below describe the page once it is published. That page shows circles and roles from `atlas_governance`. Those rows refresh from a shared cache about every 60 seconds. Who fills a role is loaded per request for signed-in members and is not part of that cache. Refresh the website to check a public edit.

## What lives where

| Table                                        | What it holds                                                                     |
| -------------------------------------------- | --------------------------------------------------------------------------------- |
| `atlas_governance`                           | Circles, roles and their responsibilities. `parent_circle_id` points to a circle. |
| `role_assignments`                           | Who holds each circle or role, with start and end dates.                          |
| `atlas_domains`                              | Work, from missions and programs to projects. Not shown on the website.           |
| `atlas_relationships`                        | Past ownership and succession between Atlas records. Not shown on the website.    |
| `profiles` and `auth.users`                  | Profile and sign-in data. `profiles.id` is the Auth user UUID.                    |
| `campaign_signatures` and `member_interests` | Campaign signatures and interest in membership, Fellowship, or starting a Circle. |

Membership is currently free. Dashboard access requires a verified sign-in, a complete profile and acceptance of the current member agreement.

The public Atlas page reads only rows whose `status` is `Active`, and does not select `profile_id`, `display_initials`, `engagement_level`, or `assignment_basis`. Signed-out visitors see Redacted in place of a person. Full holder names are loaded only for a signed-in role holder, from `role_holders()`, and are not part of the shared Atlas cache. A role holder is someone with a current assignment. Keep personal contact details, private notes, and secrets out of Atlas. The profile and Auth tables have separate access rules. Atlas roles and the `Staff` engagement label describe contributions and grant no database permissions.

## Editing rules

- **Keep IDs stable.** New IDs use `G-` or `D-` followed by digits, and links such as `/atlas#G-052` depend on them. Names must be nonblank. Use the exact types and statuses in the schema. A `parent_circle_id` must point to a record of type `Circle`, and parent chains cannot loop.
- **Assign a person.** Have them sign in and save their profile. Look up their profile UUID, then add a `role_assignments` row with that `profile_id` and the `governance_id` of the circle or role. When they step down, set `ended_at` instead of deleting the row. Leave the person columns on `atlas_governance` empty; the database rejects values there.
- **Hide a record.** Set its `status` to `Planned` or `Retired`. Circles and roles inside a hidden circle move to the top level, so hide those too.

The exact columns, allowed values, and checks live in the [Atlas migration](../supabase/migrations/20261019133342_atlas.sql) and the [role assignments migration](../supabase/migrations/20261127010000_my_roles.sql).

## Workflow

1. Find the exact rows. Use the Atlas record IDs and check the current values. If anything is ambiguous, ask before editing.
2. Edit only Atlas. For routine changes, use INSERT or UPDATE on `atlas_governance` and `role_assignments`. Keep accounts, intake, and schema changes out of Atlas edits.
3. Apply and verify. Update only the requested fields. Put related edits in one transaction, then re-read the affected rows to confirm the changes.
