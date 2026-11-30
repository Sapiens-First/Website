import { createHmac, timingSafeEqual } from "node:crypto";
import { HONEYPOT_FIELD, MIN_FILL_MS } from "./volunteer";

/**
 * Signed open-time. Empty when VOLUNTEER_FORM_SECRET is unset: the action
 * then skips the fill-time check instead of refusing every submit.
 */
export function issueOpenedToken(
  now: number,
  secret: string | undefined,
): string {
  if (!secret) return "";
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
 * skipped. `now` and `secret` are injectable for tests.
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
