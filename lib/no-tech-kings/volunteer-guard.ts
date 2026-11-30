import { createHmac, timingSafeEqual } from "node:crypto";
import { HONEYPOT_FIELD, MIN_FILL_MS } from "./volunteer";

/** Logged when production has no form secret. The value is never included. */
export const MISSING_FORM_SECRET_LOG =
  "submit_volunteer: VOLUNTEER_FORM_SECRET is not set";

export type SubmissionSecrets =
  | {
      fillTime: "closed";
      ipHash: "closed";
      log: typeof MISSING_FORM_SECRET_LOG;
    }
  | { fillTime: "skip"; ipHash: "skip"; secret?: undefined }
  | { fillTime: "check"; ipHash: "hash"; secret: string };

/**
 * A blank secret is missing. Production must fail closed for the fill-time
 * token and the IP hash. Other environments may skip both.
 */
export function submissionSecrets(
  env: string | undefined,
  secret: string | undefined,
): SubmissionSecrets {
  const usable =
    typeof secret === "string" && secret.trim() !== "" ? secret : undefined;
  if (!usable) {
    if (env === "production") {
      return {
        fillTime: "closed",
        ipHash: "closed",
        log: MISSING_FORM_SECRET_LOG,
      };
    }
    return { fillTime: "skip", ipHash: "skip" };
  }
  return { fillTime: "check", ipHash: "hash", secret: usable };
}

/**
 * Signed open-time. Empty when the secret is missing. Production does not
 * use that empty token: the action fails closed instead.
 */
export function issueOpenedToken(
  now: number,
  secret: string | undefined,
): string {
  if (typeof secret !== "string" || secret.trim() === "") return "";
  const stamp = String(now);
  const mac = createHmac("sha256", secret).update(stamp).digest("hex");
  return `${stamp}.${mac}`;
}

/** Server pages call this so the render itself does not read the clock. */
export function currentOpenedToken(secret: string | undefined): string {
  return issueOpenedToken(Date.now(), secret);
}

function macMatches(stamp: string, given: string, secret: string): boolean {
  const expected = createHmac("sha256", secret).update(stamp).digest("hex");
  const left = Buffer.from(expected);
  const right = Buffer.from(given);
  return left.length === right.length && timingSafeEqual(left, right);
}

/**
 * Honeypot hits are ignored. With a secret, `opened` must be a signed
 * timestamp at least MIN_FILL_MS old. Without a secret, the time check is
 * skipped. Production must not call this that way: submissionSecrets
 * returns "closed" instead. `now` and `secret` are injectable for tests.
 */
export function reviewSubmission(
  form: FormData,
  now = Date.now(),
  secret?: string,
): "ok" | "honeypot" | "too-fast" {
  const trap = form.get(HONEYPOT_FIELD);
  if (typeof trap === "string" && trap.trim() !== "") return "honeypot";
  if (!secret) return "ok";
  const opened = form.get("opened");
  if (typeof opened !== "string") return "too-fast";
  const dot = opened.indexOf(".");
  if (dot < 10) return "too-fast";
  const stamp = opened.slice(0, dot);
  const mac = opened.slice(dot + 1);
  if (!/^\d{10,16}$/.test(stamp) || !/^[0-9a-f]{64}$/.test(mac)) {
    return "too-fast";
  }
  if (!macMatches(stamp, mac, secret)) return "too-fast";
  const started = Number(stamp);
  if (
    !Number.isFinite(started) ||
    started > now ||
    now - started < MIN_FILL_MS
  ) {
    return "too-fast";
  }
  return "ok";
}

/**
 * HMAC-SHA256 of the first x-forwarded-for hop. The raw address is not
 * returned and must not be logged. Missing secret or missing address
 * returns null, and the SQL then skips the per-IP cap.
 */
export function hashClientIp(
  secret: string | undefined,
  forwardedFor: string | null,
): string | null {
  if (!secret || !forwardedFor) return null;
  const hop = forwardedFor.split(",")[0]?.trim() ?? "";
  if (!hop || hop.length > 200) return null;
  return createHmac("sha256", secret).update(hop).digest("hex");
}
