import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

crons.interval(
  "refresh membership clock",
  { hours: 1 },
  internal.clock.refresh,
  {},
);

crons.interval(
  "rebuild special session progress counts",
  { hours: 1 },
  internal.progress.rebuildCounts,
  {},
);

// Daily reconcile against Mercury (the webhook handles new transactions).
// Does nothing while EXPENSES_SYNC_START is unset.
crons.daily(
  "reconcile expenses from Mercury",
  { hourUTC: 13, minuteUTC: 15 },
  internal.expenses.syncFromMercury,
  {},
);

export default crons;
