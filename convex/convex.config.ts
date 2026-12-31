import { defineApp } from "convex/server";
import { v } from "convex/values";
import auth from "@convex-dev/auth/convex.config";
import authGoogle from "@convex-dev/auth/components/google/convex.config";

const app = defineApp({
  env: {
    AUTH_GOOGLE_CLIENT_ID: v.string(),
    AUTH_GOOGLE_CLIENT_SECRET: v.string(),
    SITE_URL: v.optional(v.string()),
    DISCORD_CLIENT_ID: v.optional(v.string()),
    DISCORD_CLIENT_SECRET: v.optional(v.string()),
    DISCORD_BOT_TOKEN: v.optional(v.string()),
    DISCORD_GUILD_ID: v.optional(v.string()),
    DISCORD_MEMBER_ROLE_ID: v.optional(v.string()),
    GIFT_TOTALS_SECRET: v.optional(v.string()),
    GIFT_DONOR_REF_SALT: v.optional(v.string()),
    ZEFFY_INGEST_SECRET: v.optional(v.string()),
    MERCURY_API_KEY: v.optional(v.string()),
    MERCURY_WEBHOOK_SECRET: v.optional(v.string()),
    EXPENSES_SYNC_START: v.optional(v.string()),
  },
});

app.use(auth);
app.use(authGoogle, {
  httpPrefix: "/oauth/google",
  env: {
    CLIENT_ID: app.env.AUTH_GOOGLE_CLIENT_ID,
    CLIENT_SECRET: app.env.AUTH_GOOGLE_CLIENT_SECRET,
  },
});

export default app;
