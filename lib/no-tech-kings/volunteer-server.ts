import "server-only";
import { createHmac } from "node:crypto";
import {
  openRoleItems,
  roleInterestChoices,
} from "@/lib/no-tech-kings/volunteer";
import { loadPublicAtlas } from "@/lib/atlas/data";
import type { AtlasRow } from "@/lib/atlas/model";

export function formSecret(
  env = process.env.VERCEL_ENV,
  raw = process.env.VOLUNTEER_FORM_SECRET,
): string | undefined | null {
  const secret = raw?.trim() ? raw : undefined;
  return !secret && env === "production" ? null : secret;
}

function addressKey(address: string): string | null {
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

export function clientIpHash(
  secret: string | undefined,
  forwardedFor: string | null,
): string | null {
  const hop = forwardedFor?.split(",")[0]?.trim() ?? "";
  const key = hop.length <= 200 ? addressKey(hop) : null;
  return secret && key
    ? createHmac("sha256", secret).update(key).digest("hex")
    : null;
}

export async function loadRoleInterestChoices() {
  let live: AtlasRow[] = [];
  if (process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY) {
    try {
      live = (await loadPublicAtlas()).governance;
    } catch {
      console.error("loadRoleInterestChoices: Atlas unavailable");
    }
  }
  return roleInterestChoices(openRoleItems(live));
}
