import { readdirSync, readFileSync } from "node:fs";
import { vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";

type Result = { data?: unknown; error?: unknown };
type Call = { method: string; args: unknown[] };
export type Query = { calls: Call[] };

const migrations = new URL("../supabase/migrations/", import.meta.url);

export function migrationSql() {
  return readdirSync(migrations)
    .filter((name) => name.endsWith(".sql"))
    .sort()
    .map((name) => readFileSync(new URL(name, migrations), "utf8"))
    .join("\n");
}

const knownTables = new Set(
  [...migrationSql().matchAll(/create table public\.(\w+)/gi)].map(
    (match) => match[1],
  ),
);

const writes = ["insert", "upsert", "update", "delete"];
const filters = ["eq", "neq", "in", "is", "order", "limit"];

function query(table: string, result: Result): Query {
  const calls: Call[] = [];
  let stage: "start" | "filter" | "done" = "start";
  let selected = false;
  const fail = (method: string) => {
    const chain = calls.map((call) => `.${call.method}()`).join("");
    throw new Error(`Unexpected .${method}() after from("${table}")${chain}`);
  };
  const step = (method: string) => {
    if (stage === "start" && (method === "select" || writes.includes(method))) {
      stage = "filter";
      selected = method === "select";
    } else if (stage === "filter" && filters.includes(method)) {
    } else if (stage === "filter" && method === "select" && !selected) {
      selected = true;
    } else if (
      stage === "filter" &&
      selected &&
      (method === "single" || method === "maybeSingle")
    ) {
      stage = "done";
    } else fail(method);
  };
  const chain: Query = new Proxy(
    { calls },
    {
      get(target, method) {
        if (method === "calls") return target.calls;
        if (method === "then") {
          if (stage === "start") fail("then");
          return (
            resolve: (value: Result) => unknown,
            reject: (error: unknown) => unknown,
          ) =>
            Promise.resolve({ data: null, error: null, ...result }).then(
              resolve,
              reject,
            );
        }
        return (...args: unknown[]) => {
          step(String(method));
          calls.push({ method: String(method), args });
          return chain;
        };
      },
    },
  );
  return chain;
}

export function fakeSupabase({
  user = null as { id: string; is_anonymous?: boolean } | null,
  userError = null as unknown,
  tables = {} as Record<string, Result | Result[]>,
  rpcError = null as unknown,
} = {}) {
  for (const table of Object.keys(tables))
    if (!knownTables.has(table))
      throw new Error(`No migration creates table "${table}"`);
  const queries: Record<string, Query[]> = {};
  const client = {
    auth: {
      getUser: vi.fn(async () => ({ data: { user }, error: userError })),
      exchangeCodeForSession: vi.fn(async () => ({ error: null as unknown })),
      signInWithOAuth: vi.fn(async () => ({
        data: { url: "https://accounts.google.com/o/oauth2" as string | null },
        error: null as unknown,
      })),
      signOut: vi.fn(async () => ({ error: null as unknown })),
    },
    from: vi.fn((table: string) => {
      const planned = tables[table];
      if (!planned) throw new Error(`Unplanned query on table "${table}"`);
      const result = Array.isArray(planned)
        ? ((planned.length > 1 ? planned.shift() : planned[0]) ?? {})
        : planned;
      const built = query(table, result);
      (queries[table] ??= []).push(built);
      return built;
    }),
    rpc: vi.fn(async (name: string, args?: object) => {
      void name;
      void args;
      return { data: null as unknown, error: rpcError };
    }),
    queries,
  };
  return client;
}

export type FakeSupabase = ReturnType<typeof fakeSupabase>;

export const asClient = (client: FakeSupabase) =>
  client as unknown as SupabaseClient;

export function methods(table: Query[] | undefined) {
  return (table ?? []).flatMap((built) => built.calls);
}

export function chains(table: Query[] | undefined) {
  return (table ?? []).map((built) => built.calls.map((call) => call.method));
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

export const requestHeaders = new Headers();

export class Redirect extends Error {
  constructor(readonly url: string) {
    super(`Redirected to ${url}`);
  }
}

export const nextHeaders = {
  cookies: async () => jar,
  headers: async () => requestHeaders,
};

export const nextNavigation = {
  redirect: (url: string) => {
    throw new Redirect(url);
  },
};

export const nextFont = {
  Archivo_Black: () => ({ variable: "" }),
  Inter: () => ({ variable: "" }),
};

export function form(entries: Record<string, string | string[]>) {
  const data = new FormData();
  for (const [name, value] of Object.entries(entries))
    for (const item of [value].flat()) data.append(name, item);
  return data;
}
