"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Circles } from "@/components/atlas/circles";
import { OptionDetail, OptionOverview } from "@/components/atlas/option-detail";
import { OptionSearch } from "@/components/atlas/option-search";
import { useWide } from "@/components/shared/in-view";
import { Section } from "@/components/shared/section";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { circleLayout, hashId } from "@/lib/atlas/circles";
import type { AtlasRow } from "@/lib/atlas/model";

function subscribeHash(notify: () => void) {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
}

export function AtlasExplorer({ rows }: { rows: AtlasRow[] }) {
  const { root, nodes } = useMemo(() => circleLayout(rows), [rows]);
  const hash = useSyncExternalStore(
    subscribeHash,
    () => window.location.hash,
    () => "",
  );
  const wide = useWide("(min-width: 1024px)");
  const selected = nodes.get(hashId(hash));
  const id = selected?.row.id ?? "";
  const [closedId, setClosedId] = useState("");
  const open = id !== "" && id !== closedId;
  const previousId = useRef("");
  const close = useCallback(() => setClosedId(id), [id]);

  useEffect(() => {
    const target = document.getElementById(
      `atlas-node-${open ? id : previousId.current}`,
    );
    previousId.current = id;
    if (!open) {
      target?.focus({ preventScroll: true });
      return;
    }
    document.getElementById("record-title")?.focus({ preventScroll: true });
    const bounds = target?.getBoundingClientRect();
    if (bounds && (bounds.top < 150 || bounds.bottom > window.innerHeight - 16))
      target?.scrollIntoView({ block: "center" });
  }, [id, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close, open]);

  const detail = open && selected && (
    <OptionDetail key={id} node={selected} onClose={close} />
  );

  return (
    <Section
      spacing="none"
      className="z-2 border-b-0 pb-8"
      aria-label="Circles and roles"
      onClick={(event) => {
        if ((event.target as Element).closest("a")) setClosedId("");
      }}
    >
      <div className="sticky top-16 z-20 -mx-4 mb-6 border-y border-border bg-background px-4 py-2 sm:top-18 sm:-mx-6 sm:px-6">
        <OptionSearch
          nodes={nodes}
          onSelect={(next) => {
            setClosedId("");
            window.location.hash = next;
          }}
        />
      </div>
      <div className="grid items-start gap-12 *:min-w-0 lg:grid-cols-[minmax(0,1fr)_25rem]">
        <Circles root={root} nodes={nodes} selected={selected} />
        <aside
          className="sticky top-39.5 hidden max-h-[calc(100vh-11.125rem)] overflow-auto border border-border bg-card shadow-xs lg:block"
          aria-label="Details"
        >
          {(wide && detail) || <OptionOverview root={root} />}
        </aside>
      </div>
      <Sheet open={open && !wide} onOpenChange={close}>
        <SheetContent
          side="bottom"
          showCloseButton={false}
          aria-describedby={undefined}
          className="max-h-[88vh] gap-0 overflow-auto overscroll-contain"
        >
          <SheetTitle className="sr-only">{selected?.row.name}</SheetTitle>
          {detail}
        </SheetContent>
      </Sheet>
      <noscript>
        <p>Enable JavaScript to explore Atlas.</p>
      </noscript>
    </Section>
  );
}
