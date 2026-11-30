# Volunteer form writes

The on-site form at `/no-tech-kings/volunteer` writes only when both of these are true:

- `VERCEL_ENV` is `production` (Vercel sets this)
- `VOLUNTEER_WRITES` is exactly `on`

If the flag is unset, the page redirects to the Google Form, the Volunteer panel embeds that form, and Atlas shows no "I'm interested" link. Nothing is inserted.

## Rollback

Do these in order. Stop at the first tier that is enough.

### 1. Stop writes only

Unset `VOLUNTEER_WRITES` in Vercel Production. Do not set it to `off` or leave it as `on`. Then redeploy Production. The running deployment keeps the previous value until a new deployment starts.

Or promote `dpl_6vLqiiAK423BZkQ88sJNxr2wvxHh`. That deployment is the merged form code with the flag unset, so it does not write. It keeps the on-site form and the Atlas Apply links in the build.

No database change is required to stop writes.

### 2. Full code rollback to before the launch

Promote `dpl_7mtdpQFkHx5yxMy2ciKVnTBUcH4t` (commit `829f44ed14e7d31a544a7efd0004dccff3f94d7d`). That deployment is from before the form launched. Promoting it also drops the Atlas Apply links. It does not change the database.

### 3. SQL downgrade, run last

Run this only after writes are already stopped. The live shape added `email_norm`, `ip_hash`, and an 8-argument `submit_volunteer`. The downgrade drops those columns and functions and restores the previous 7-argument function. It runs in one transaction and refuses to run unless `volunteer_submissions` and `role_interests` are both empty.

Do not delete production rows to make that check pass. If anyone has signed up, leave the tables in place and stop at tier 1.

## Daily volume

There is no morning email and no cron in this repo, and no mail provider. A daily alert is not built here.

The read to use, once a free notifier exists, is `volunteer_signups_since` on the service-role client. It returns one row per submission and does not include `ip_hash` or `email_norm`. Treat more than 100 rows in 24 hours as the alert line. The email builder must escape the text fields before HTML.
