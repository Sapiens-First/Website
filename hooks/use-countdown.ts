"use client";

import { useSyncExternalStore } from "react";
import { campaignConfig } from "@/lib/no-tech-kings/config";

const start = Date.parse(campaignConfig.eventStart);
const hideAfter = Date.parse(campaignConfig.hideCountdownAfter);

function snapshot() {
  const now = Date.now();
  if (now >= hideAfter) return "hidden";
  if (now >= start) return "date";
  const remaining = start - now;
  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor((remaining % 86400000) / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  return `live:${days}:${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, 30000);
  return () => window.clearInterval(id);
}

type CountdownState =
  | { kind: "hidden" }
  | { kind: "date" }
  | { kind: "live"; days: string; hours: string; minutes: string };

export function useCountdown(): CountdownState {
  const value = useSyncExternalStore(subscribe, snapshot, () => "date");
  if (value === "hidden" || value === "date") return { kind: value };
  const [, days, hours, minutes] = value.split(":");
  return { kind: "live", days, hours, minutes };
}
