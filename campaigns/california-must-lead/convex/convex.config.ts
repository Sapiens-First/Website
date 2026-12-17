/*
 * Convex app config. The static-hosting component serves the site itself at https://<deployment>.convex.site
 * (temporary hosting while Vercel/the domain isn't switched over). Upload with `npm run host` (see README).
 * The app has no HTTP routes of its own; if it ever adds convex/http.ts, those routes live under /api.
 */
import { defineApp } from "convex/server";
import staticHosting from "@convex-dev/static-hosting/convex.config";

const app = defineApp({ httpPrefix: "/api" });
app.use(staticHosting, { httpPrefix: "/" });

export default app;
