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
  { cursor: null },
);

export default crons;
