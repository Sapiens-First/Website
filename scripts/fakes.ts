/// <reference types="vite/client" />
import { vi } from "vitest";
import { convexTest } from "convex-test";
import { getFunctionName, type FunctionReference } from "convex/server";
import schema from "@/convex/schema";
import type { Doc, Id } from "@/convex/_generated/dataModel";

type Reference = FunctionReference<"query" | "mutation" | "action">;
type Handler = (args: Record<string, unknown>) => unknown;
type Call = { name: string; args: Record<string, unknown>; token?: string };

const handlers = new Map<string, Handler>();

export const convex = {
  calls: [] as Call[],
  on(name: string, handler: Handler) {
    handlers.set(name, handler);
  },
  called(name: string) {
    return convex.calls.filter((call) => call.name === name);
  },
  reset() {
    handlers.clear();
    convex.calls = [];
  },
};

async function run(
  reference: Reference,
  args: Record<string, unknown> = {},
  options: { token?: string } = {},
) {
  const name = getFunctionName(reference);
  convex.calls.push({ name, args, token: options.token });
  const handler = handlers.get(name);
  if (!handler) throw new Error(`Unplanned call to ${name}`);
  return handler(args);
}

export const convexNextjs = {
  fetchQuery: vi.fn(run),
  fetchMutation: vi.fn(run),
  fetchAction: vi.fn(run),
};

export const memberToken = "member-token";

export async function convexLib(
  importOriginal: () => Promise<typeof import("@/lib/convex")>,
) {
  return {
    ...(await importOriginal()),
    signedIn: vi.fn(async () => ({
      url: "https://test.convex.cloud",
      token: memberToken,
    })),
  };
}

const modules = import.meta.glob([
  "../convex/**/*.{ts,js}",
  "!../convex/**/*.d.ts",
]);

export const auth = { userId: null as Id<"users"> | null };

export async function convexAuthServer(
  importOriginal: () => Promise<typeof import("@convex-dev/auth/server")>,
) {
  return {
    ...(await importOriginal()),
    getAuthUserId: async () => auth.userId,
  };
}

export function backend() {
  auth.userId = null;
  return convexTest(schema, modules);
}

type Backend = ReturnType<typeof backend>;

export async function seedMember(
  t: Backend,
  legacyId: string,
  profile: Partial<Doc<"profiles">> = {},
) {
  return t.run(async (ctx) => {
    const userId = await ctx.db.insert("users", { legacyId });
    await ctx.db.insert("profiles", {
      userId,
      legacyId,
      createdAt: 0,
      updatedAt: 0,
      ...profile,
    });
    return userId;
  });
}

const values = new Map<string, string>();
const options = new Map<string, Record<string, unknown>>();

export const jar = {
  values,
  options,
  get: (name: string) =>
    values.has(name) ? { name, value: values.get(name) as string } : undefined,
  getAll: () => [...values].map(([name, value]) => ({ name, value })),
  set(name: string, value: string, settings: Record<string, unknown> = {}) {
    values.set(name, value);
    options.set(name, settings);
  },
  delete(target: string | { name: string }) {
    values.delete(typeof target === "string" ? target : target.name);
  },
  reset() {
    values.clear();
    options.clear();
  },
};

export class Redirect extends Error {
  constructor(readonly url: string) {
    super(`Redirected to ${url}`);
  }
}

export const nextHeaders = {
  cookies: async () => jar,
  headers: async () => new Headers(),
};

export const nextNavigation = {
  redirect: (url: string) => {
    throw new Redirect(url);
  },
};

export function form(entries: Record<string, string | string[]>) {
  const data = new FormData();
  for (const [name, value] of Object.entries(entries))
    for (const item of [value].flat()) data.append(name, item);
  return data;
}
