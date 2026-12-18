# California special session backend

The pages are part of the Next.js site, in `app/(site)/action`: `/action`, `/action/take-action`, `/action/more-info`, and `/action/call-newsom`. Their config, call scripts and links are in `lib/action/campaign.ts`; the ZIP-to-district table and the legislators are in `lib/action/zip-districts.json` and `lib/action/legislators.json`.

Sign-ups and call logs go to the Convex project `california-must-lead` (team Sapiens First). Production is `deafening-lobster-487`; dev is `wary-curlew-825`. The Server Actions in `app/(site)/action/take-action/actions.ts` call the `forms:addSignup` and `forms:addCall` mutations through Convex's HTTP API. Only the production Vercel deployment (`VERCEL_ENV=production`) writes to production; local and preview builds write to dev.

Take Action records the caller's name, email, and ZIP in Convex when they start. "Join Sapiens First" links go to `/join`.

This folder is not part of the Next.js build. After changing `convex/`, from this folder:

```bash
npm install
npx convex deploy
```

Without a `.env.local` in this folder, name the project first: `CONVEX_DEPLOYMENT=dev:wary-curlew-825 npx convex deploy`.

Then push. The Next.js build does not deploy `convex/`.
