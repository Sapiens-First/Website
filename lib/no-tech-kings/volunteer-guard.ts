import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { HONEYPOT_FIELD, MIN_FILL_MS } from "./volunteer";

/** A fill token older than this is rejected. */
export const MAX_FILL_MS = 2 * 60 * 60 * 1000;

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
 * Signed open-time for this call. Empty when the secret is missing.
 * Pages must render this per request, not from a static build.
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
): "ok" | "honeypot" | "too-fast" | "expired" {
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
  if (now - started > MAX_FILL_MS) return "expired";
  return "ok";
}

/**
 * Address used as HMAC input. IPv4 is the address. IPv6 is its /64 prefix,
 * so hosts in one network share a hash. The raw address is not returned.
 */
export function addressKey(address: string): string | null {
  let value = address.trim();
  if (value.startsWith("[")) {
    const end = value.indexOf("]");
    if (end < 2) return null;
    value = value.slice(1, end);
  }
  const zone = value.indexOf("%");
  if (zone !== -1) value = value.slice(0, zone);
  const lower = value.toLowerCase();
  const mapped = lower.match(/::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/);
  if (mapped?.[1]) return ipv4Key(mapped[1]);
  if (lower.includes(".")) return ipv4Key(lower);
  if (lower.includes(":")) return ipv6Prefix(lower);
  return null;
}

function ipv4Key(value: string): string | null {
  const parts = value.split(".");
  if (parts.length !== 4) return null;
  const octets = parts.map((part) =>
    /^\d{1,3}$/.test(part) ? Number(part) : Number.NaN,
  );
  if (octets.some((octet) => octet > 255 || Number.isNaN(octet))) return null;
  return octets.join(".");
}

function ipv6Prefix(value: string): string | null {
  const halves = value.split("::");
  if (halves.length > 2) return null;
  const left = halves[0] ? halves[0].split(":") : [];
  const compressed = halves.length === 2;
  const right = compressed && halves[1] ? halves[1].split(":") : [];
  const missing = 8 - left.length - right.length;
  if (!compressed && missing !== 0) return null;
  if (compressed && missing < 1) return null;
  const groups = [
    ...left,
    ...Array.from({ length: missing }, () => "0"),
    ...right,
  ];
  if (groups.length !== 8) return null;
  const normalized: string[] = [];
  for (const group of groups) {
    if (!/^[0-9a-f]{1,4}$/.test(group)) return null;
    normalized.push(Number.parseInt(group, 16).toString(16));
  }
  return normalized.slice(0, 4).join(":");
}

/**
 * HMAC-SHA256 of the first x-forwarded-for hop. Missing secret or address
 * returns null. Production must not store that null.
 */
export function hashClientIp(
  secret: string | undefined,
  forwardedFor: string | null,
): string | null {
  if (!secret || !forwardedFor) return null;
  const hop = forwardedFor.split(",")[0]?.trim() ?? "";
  if (!hop || hop.length > 200) return null;
  const key = addressKey(hop);
  if (!key) return null;
  return createHmac("sha256", secret).update(key).digest("hex");
}

export type IpHashForWrite =
  { kind: "hash"; value: string } | { kind: "omit" } | { kind: "refused" };

/** Production never writes a null ip_hash. Other environments may omit it. */
export function ipHashForWrite(input: {
  env: string | undefined;
  secret: string | undefined;
  forwardedFor: string | null;
}): IpHashForWrite {
  const value = hashClientIp(input.secret, input.forwardedFor);
  if (value !== null) return { kind: "hash", value };
  if (input.env === "production") return { kind: "refused" };
  return { kind: "omit" };
}
