"use client";

import { Text } from "@/components/shared/text";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { loadHolderNames } from "@/app/(site)/atlas/actions";
import { type AtlasRow, type AtlasLookups } from "@/lib/atlas/model";
type HolderSession = {
  signedIn: boolean;
  names: Record<string, string[]> | null;
};

const empty: HolderSession = { signedIn: false, names: null };

const HoldersContext = createContext<HolderSession>(empty);

export function HoldersProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<HolderSession>(empty);
  useEffect(() => {
    let current = true;
    loadHolderNames()
      .then((next) => {
        if (current) setSession(next);
      })
      .catch(() => {
        if (current) setSession(empty);
      });
    return () => {
      current = false;
    };
  }, []);
  return (
    <HoldersContext.Provider value={session}>
      {children}
    </HoldersContext.Provider>
  );
}

function useHolderSession() {
  return useContext(HoldersContext);
}

export function useHolders() {
  return useContext(HoldersContext).names;
}

export function AtlasRolesLink() {
  const { signedIn } = useHolderSession();
  return (
    <a
      href="/atlas/me"
      className="inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-2"
    >
      {signedIn ? "My roles" : "Sign in to see your roles"} →
    </a>
  );
}

function Lock() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      <rect x="2" y="5" width="8" height="6" rx="1.5" fill="currentColor" />
      <path
        d="M4 5V3.6a2 2 0 0 1 4 0V5"
        stroke="currentColor"
        strokeWidth="1.4"
        fill="none"
      />
    </svg>
  );
}

export function AssigneeChip({ row }: { row: AtlasRow }) {
  const holders = useHolders();
  if (!holders) {
    return (
      <span
        className="inline-flex items-center gap-1.5 bg-subtle px-2.5 py-1 text-xs font-bold text-muted-foreground"
        title="Names are visible to signed-in members"
      >
        <Lock />
        Redacted
      </span>
    );
  }
  const names = holders[row.ID] ?? [];
  if (!names.length) {
    return (
      <Text as="span" size="sm" tone="muted" className="font-bold">
        Unfilled
      </Text>
    );
  }
  return (
    <Text as="span" size="sm" className="font-bold">
      {names.join(", ")}
    </Text>
  );
}

const AtlasLookupsContext = createContext<AtlasLookups | null>(null);

export function AtlasLookupsProvider({
  value,
  children,
}: {
  value: AtlasLookups;
  children: ReactNode;
}) {
  return (
    <AtlasLookupsContext.Provider value={value}>
      {children}
    </AtlasLookupsContext.Provider>
  );
}

export function useAtlasLookups() {
  const value = useContext(AtlasLookupsContext);
  if (!value) throw new Error("Atlas lookup context is missing.");
  return value;
}
