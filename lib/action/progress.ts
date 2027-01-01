import legislatorData from "@/lib/action/legislators.json";
import type { Chamber, Member } from "@/lib/action/campaign";

export { progressPath } from "@/lib/routes";

export const defaultGoal = { startGoal: 100, step: 100 } as const;

export type DistrictCount = {
  district: number;
  calls: number;
  clicks: number;
};

export type ProgressSummary = {
  confirmedCalls: number;
  clicks: number;
  governorCalls: number;
  governorClicks: number;
  assemblyCalled: number;
  senateCalled: number;
  assembly: DistrictCount[];
  senate: DistrictCount[];
  goal: { startGoal: number; step: number; current: number };
  public: boolean;
};

export type DistrictRow = {
  chamber: Chamber;
  district: number;
  name: string;
  party: string;
  calls: number;
  clicks: number;
  called: boolean;
};

const legislators: Record<
  Chamber,
  Record<string, Member | undefined>
> = legislatorData;

export const districtCount = { assembly: 80, senate: 40 } as const;

export function movingGoal(confirmed: number, startGoal: number, step: number) {
  const start = Math.max(1, Math.floor(startGoal));
  const size = Math.max(1, Math.floor(step));
  const total = Math.max(0, Math.floor(confirmed));
  if (total < start) return start;
  return start + (Math.floor((total - start) / size) + 1) * size;
}

export function emptySummary(): ProgressSummary {
  const zeros = (count: number) =>
    Array.from({ length: count }, (_, index) => ({
      district: index + 1,
      calls: 0,
      clicks: 0,
    }));
  return {
    confirmedCalls: 0,
    clicks: 0,
    governorCalls: 0,
    governorClicks: 0,
    assemblyCalled: 0,
    senateCalled: 0,
    assembly: zeros(80),
    senate: zeros(40),
    goal: {
      startGoal: defaultGoal.startGoal,
      step: defaultGoal.step,
      current: defaultGoal.startGoal,
    },
    public: false,
  };
}

export function memberFor(chamber: Chamber, district: number) {
  return legislators[chamber][String(district)];
}

export function districtRows(
  chamber: Chamber,
  counts: DistrictCount[],
): DistrictRow[] {
  const byDistrict = new Map(counts.map((row) => [row.district, row]));
  return Array.from({ length: districtCount[chamber] }, (_, index) => {
    const district = index + 1;
    const count = byDistrict.get(district);
    const member = memberFor(chamber, district);
    const calls = count?.calls ?? 0;
    return {
      chamber,
      district,
      name: member?.name ?? `District ${district}`,
      party: member?.party ?? "",
      calls,
      clicks: count?.clicks ?? 0,
      called: calls > 0,
    };
  });
}

export function callFill(calls: number, max: number) {
  if (calls <= 0) return "fill-muted";
  const share = max <= 1 ? 1 : calls / max;
  if (share < 0.34) return "fill-blue-light";
  if (share < 0.67) return "fill-blue";
  return "fill-navy";
}

export function sortRows(
  rows: DistrictRow[],
  key: "district" | "name" | "party" | "calls" | "clicks",
  direction: "asc" | "desc",
) {
  const sign = direction === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const left = a[key];
    const right = b[key];
    if (typeof left === "number" && typeof right === "number")
      return (left - right) * sign;
    return String(left).localeCompare(String(right), "en") * sign;
  });
}

export function filterRows(
  rows: DistrictRow[],
  query: string,
  status: "all" | "called" | "uncalled",
) {
  const needle = query.trim().toLowerCase();
  return rows.filter((row) => {
    if (status === "called" && !row.called) return false;
    if (status === "uncalled" && row.called) return false;
    if (!needle) return true;
    return (
      String(row.district).includes(needle) ||
      row.name.toLowerCase().includes(needle) ||
      row.party.toLowerCase().includes(needle)
    );
  });
}
