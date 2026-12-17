# California special session backend

The pages live in `public/action` and are served at `/action`, `/action/take-action`, `/action/more-info`, and `/action/call-newsom`.

Sign-ups and call logs go to the Convex project `california-must-lead` (team Sapiens First). Production is `deafening-lobster-487`; dev is `wary-curlew-825`. Those URLs are in `public/action/assets/js/config.js`. The same production host is allowed in `contentSecurityPolicy()` in `lib/site.ts`. On localhost the pages use the dev deployment.

The home and More Info pages send "Join the campaign" to https://sapiensfirst.org/join. Take Action still records the caller's name, email, and ZIP in Convex when they start.

This folder is not part of the Next.js build. `convex/convex.config.ts` registers `@convex-dev/static-hosting`, which also serves the standalone campaign at https://deafening-lobster-487.convex.site. After changing `convex/`, from this folder:

```bash
npm install
npx convex deploy
```

Then push. The Next.js build does not deploy `convex/`. Deploying without the static-hosting component removes that temporary host.
