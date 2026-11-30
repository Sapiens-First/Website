# Volunteer form writes

The on-site form at `/no-tech-kings/volunteer` writes only when both of these are true:

- `VERCEL_ENV` is `production` (Vercel sets this)
- `VOLUNTEER_WRITES` is exactly `on`

If the flag is unset, the page redirects to the Google Form, the Volunteer panel embeds that form, and Atlas shows no "I'm interested" link. Nothing is inserted.

## Stop writes

1. In the Vercel project, open Production environment variables.
2. Unset `VOLUNTEER_WRITES`. Do not set it to `off` or leave it as `on`.
3. Redeploy Production. The running deployment keeps the previous value until a new deployment starts.

No database change is required to stop writes.

## Roll back a deployment

Promote an earlier Production deployment in Vercel. The deployment from before this form launched is `dpl_7mtdpQFkHx5yxMy2ciKVnTBUcH4t` (commit `829f44ed14e7d31a544a7efd0004dccff3f94d7d`). Promoting it removes the on-site form code. It does not change `VOLUNTEER_WRITES` for later deployments, and it does not change the database.

## Roll back the SQL

The live shape added `email_norm`, `ip_hash`, and an 8-argument `submit_volunteer`. The downgrade drops those columns and functions and restores the previous 7-argument function. It runs in one transaction and refuses to run unless `volunteer_submissions` and `role_interests` are both empty.

Do not delete production rows to make that check pass. If anyone has signed up, leave the tables in place and stop writes with the flag instead.

## Daily volume

There is no morning email and no cron in this repo, and no mail provider. A daily alert is not built here.

The read to use, once a free notifier exists, is `volunteer_signups_since` on the service-role client. It returns one row per submission and does not include `ip_hash` or `email_norm`. Treat more than 100 rows in 24 hours as the alert line. The email builder must escape the text fields before HTML.
