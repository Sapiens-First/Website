import { defineApp } from "convex/server";
import { v } from "convex/values";
import auth from "@convex-dev/auth/convex.config";
import authGoogle from "@convex-dev/auth/components/google/convex.config";
import authEmail from "@convex-dev/auth/components/email/convex.config";
import authPassword from "@convex-dev/auth/components/password/convex.config";
import resend from "@convex-dev/resend/convex.config";

const app = defineApp({
  env: {
    AUTH_GOOGLE_CLIENT_ID: v.string(),
    AUTH_GOOGLE_CLIENT_SECRET: v.string(),
    SITE_URL: v.optional(v.string()),
    AUTH_EMAIL_SENDER: v.optional(v.string()),
    AUTH_EMAIL_FROM: v.optional(v.string()),
    RESEND_API_KEY: v.optional(v.string()),
    DISCORD_CLIENT_ID: v.optional(v.string()),
    DISCORD_CLIENT_SECRET: v.optional(v.string()),
    DISCORD_BOT_TOKEN: v.optional(v.string()),
    DISCORD_GUILD_ID: v.optional(v.string()),
    DISCORD_MEMBER_ROLE_ID: v.optional(v.string()),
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
app.use(authEmail);
app.use(authPassword);
app.use(resend);

export default app;
