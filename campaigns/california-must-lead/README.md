# California special session backend

The pages live in `public/action` and are served at `/action`, `/action/take-action`, `/action/more-info`, and `/action/call-newsom`.

Sign-ups and call logs go to the Convex project `california-must-lead` (team Sapiens First). Production is `deafening-lobster-487`; dev is `wary-curlew-825`. Those URLs are in `public/action/assets/js/config.js`. The same production host is allowed in `contentSecurityPolicy()` in `lib/site.ts`. On localhost the pages use the dev deployment.

This folder is not part of the Next.js build. After changing `convex/`, from this folder:

```bash
npm install
npx convex deploy
```

Then push. Vercel does not deploy `convex/`.
