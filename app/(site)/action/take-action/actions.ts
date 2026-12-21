"use server";

import { cookies } from "next/headers";
import { fetchMutation } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { anonymous, signedIn } from "@/lib/convex";
import legislatorData from "@/lib/action/legislators.json";
import zipData from "@/lib/action/zip-districts.json";
import {
  governorElect,
  isZip,
  leaderFor,
  stateForZip,
  type Chamber,
  type DistrictOption,
  type Member,
  type ZipLookup,
} from "@/lib/action/campaign";
import { passesBotCheck, readEmail, readText } from "@/lib/validation";

type ZipEntry = { a: number[][]; s: number[][] };
type Result = { ok: true } | { ok: false; error: string };

const zips: Record<string, ZipEntry | undefined> = zipData;
const legislators: Record<
  Chamber,
  Record<string, Member | undefined>
> = legislatorData;

const failed = "Something went wrong. Please try again.";
const signupCookie = "cml-signup";

async function record<T extends { ok: true } | { ok: false; error: string }>(
  run: (as: typeof anonymous) => Promise<T>,
  path: string,
): Promise<T | { ok: false; error?: string }> {
  try {
    const member = await signedIn();
    const result = member.token
      ? await run(member).catch(() => run(anonymous))
      : await run(anonymous);
    if (!result.ok) console.error(`${path} failed`);
    return result;
  } catch (error) {
    console.error(`${path} failed`, error);
    return { ok: false };
  }
}

function options(entries: number[][], chamber: Chamber) {
  return entries.flatMap(([district, share = 0]): DistrictOption[] => {
    const member = legislators[chamber][String(district)];
    return member ? [{ district: member.district, share, member }] : [];
  });
}

function districtsFor(zip: string) {
  const entry = Object.hasOwn(zips, zip) ? zips[zip] : undefined;
  return {
    assembly: options(entry?.a ?? [], "assembly"),
    senate: options(entry?.s ?? [], "senate"),
  };
}

function elapsedFrom(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

export async function lookupZip(zip: unknown): Promise<ZipLookup | null> {
  if (typeof zip !== "string" || !isZip(zip)) return null;
  const districts = districtsFor(zip);
  const homeState = stateForZip(zip);
  const found = districts.assembly.length > 0 || districts.senate.length > 0;
  return {
    zip,
    homeState,
    inCalifornia: found || homeState === "California",
    ...districts,
  };
}

export async function signUp(input: {
  first: string;
  last: string;
  email: string;
  zip: string;
  website: string;
  elapsed: number;
}): Promise<Result> {
  if (typeof input !== "object" || input === null)
    return { ok: false, error: failed };
  const first = readText(input.first, 60);
  const last = readText(input.last, 80);
  const email = readEmail(input.email);
  const zip = readText(input.zip, 5);
  if (!first || !last)
    return { ok: false, error: "Please enter your first and last name." };
  if (!email) return { ok: false, error: "Please enter a valid email." };
  if (!zip || !isZip(zip))
    return { ok: false, error: "Please enter a 5-digit ZIP code." };
  if (readText(input.website, 200)) return { ok: true };
  if (!(await passesBotCheck())) return { ok: false, error: failed };

  const { assembly, senate } = districtsFor(zip);
  const others = [
    assembly.length > 1
      ? `AD ${assembly
          .slice(1)
          .map((option) => option.district)
          .join(", ")}`
      : "",
    senate.length > 1
      ? `SD ${senate
          .slice(1)
          .map((option) => option.district)
          .join(", ")}`
      : "",
  ].filter(Boolean);
  const result = await record(
    (as) =>
      fetchMutation(
        api.forms.addSignup,
        {
          first,
          last,
          email,
          zip,
          assembly: assembly[0] ? String(assembly[0].district) : "",
          senate: senate[0] ? String(senate[0].district) : "",
          otherDistricts: others.join("; "),
          page: "take-action#start",
          website: "",
          elapsed: elapsedFrom(input.elapsed),
        },
        as,
      ),
    "forms:addSignup",
  );
  if (result.ok && result.signupId)
    (await cookies()).set(signupCookie, result.signupId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/action",
      maxAge: 60 * 60 * 24 * 180,
    });
  return result.ok
    ? { ok: true }
    : { ok: false, error: result.error ?? failed };
}

export async function logCall(input: {
  kind: "call" | "click";
  step: string;
  district: number | null;
  elapsed: number;
}): Promise<void> {
  if (typeof input !== "object" || input === null) return;
  if (input.kind !== "call" && input.kind !== "click") return;
  let call: { office: string; district: string; official: string } | null =
    null;
  const leader = leaderFor(String(input.step));
  if (input.step === "becerra") {
    call = {
      office: "governor",
      district: "",
      official: `${governorElect.name} (email)`,
    };
  } else if (leader) {
    call = {
      office: leader.chamber,
      district: String(leader.district),
      official: leader.official,
    };
  } else if (input.step === "assembly" || input.step === "senate") {
    const member = legislators[input.step][String(input.district)];
    if (member)
      call = {
        office: input.step,
        district: String(member.district),
        official: member.name,
      };
  }
  if (!call || !(await passesBotCheck())) return;
  const signup = (await cookies()).get(signupCookie)?.value;
  await record(
    (as) =>
      fetchMutation(
        api.forms.addCall,
        {
          kind: input.kind,
          ...call,
          ...(signup ? { signup } : {}),
          elapsed: elapsedFrom(input.elapsed),
        },
        as,
      ),
    "forms:addCall",
  );
}
