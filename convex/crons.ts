import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

crons.interval(
  "refresh membership clock",
  { hours: 1 },
  internal.clock.refresh,
  {},
);

export default crons;
