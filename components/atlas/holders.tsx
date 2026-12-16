"use client";

import { LockIcon } from "lucide-react";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { loadHolderNames } from "@/app/(site)/atlas/actions";
import { Text } from "@/components/shared/text";

type HolderSession = Awaited<ReturnType<typeof loadHolderNames>>;

const signedOut: HolderSession = { signedIn: false, names: null };

const HoldersContext = createContext(signedOut);

export function HoldersProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState(signedOut);
  useEffect(() => {
    let current = true;
    loadHolderNames()
      .then((next) => {
        if (current) setSession(next);
      })
      .catch(() => {});
    return () => {
      current = false;
    };
  }, []);
  return <HoldersContext value={session}>{children}</HoldersContext>;
}

export function useHolders() {
  return useContext(HoldersContext).names;
}

export function AtlasRolesLink() {
  const { signedIn } = useContext(HoldersContext);
  return (
    <a
      href="/atlas/me"
      className="inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-2"
    >
      {signedIn ? "My roles" : "Sign in to see your roles"} →
    </a>
  );
}

export function AssigneeChip({ id }: { id: string }) {
  const holders = useHolders();
  if (!holders) {
    return (
      <span
        className="inline-flex items-center gap-1.5 bg-subtle px-2.5 py-1 text-xs font-bold text-muted-foreground"
        title="Names are visible to signed-in members"
      >
        <LockIcon className="size-3" aria-hidden="true" />
        Redacted
      </span>
    );
  }
  const names = holders[id];
  return (
    <Text
      as="span"
      size="sm"
      tone={names ? "inherit" : "muted"}
      className="font-bold"
    >
      {names ? names.join(", ") : "Unfilled"}
    </Text>
  );
}
