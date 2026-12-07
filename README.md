# Sapiens First website

The public site is a Next.js App Router application using React and TypeScript. Content pages are statically generated; campaign signatures use a Server Action. Styling is Tailwind CSS v4.

## Local development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Run `npm run build` for a production build, `npm run lint` for ESLint, `npm run typecheck` for TypeScript, and `npm run format` to format the source.

Copy `.env.example` to `.env.local` and set `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` and `APP_URL` (the website origin, such as `http://localhost:3000`). Use the deployed origin for `APP_URL` in Vercel and allow its `/auth/callback` URL in Supabase Auth.

Membership is currently free: sign in with Google, complete your profile, accept the member agreement, then open the dashboard. Name, country, postal code and phone are required. Account pages verify identity on the server and use the member's Supabase session and profile permissions.

## Brand colors

Palette C and the logo/favicons share the [brand color guide](docs/brand-colors.md). Preview website changes on localhost for Rohan’s approval before batch publication.

## Current data sources

Use the [Atlas editing guide](docs/database.md) for the Supabase schema, staff permissions, and agent-assisted edits.

Campaign detail pages collect public signatures through a Server Action that calls the `sign_campaign` function in Supabase (see [the migration](supabase/migrations/20261031100423_campaign_signatures.sql)). The No Tech Kings volunteer form is controlled by flags described in [volunteer writes](docs/volunteer-writes.md).

The public [Atlas](https://sapiensfirst.org/atlas) reads from Supabase. Membership, Fellowship, and Start a Circle interest forms are open to everyone and stored in Supabase. Campaign signatures are open to everyone and stored in Supabase. `/learn` redirects to the docs site. Donations go to Zeffy.
