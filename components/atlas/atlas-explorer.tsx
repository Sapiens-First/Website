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
import { Card } from "@/components/ui/card";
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
    if (selected?.row.type !== "Role") return;
    const bounds = target?.getBoundingClientRect();
    if (bounds && (bounds.top < 190 || bounds.bottom > window.innerHeight - 16))
      target?.scrollIntoView({ block: "center" });
  }, [id, open, selected]);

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
      <div className="sticky top-26 z-20 -mx-4 mb-6 border-y border-border bg-background px-4 py-2 sm:top-28 sm:-mx-6 sm:px-6">
        <OptionSearch
          nodes={nodes}
          onSelect={(next) => {
            setClosedId("");
            window.location.hash = next;
          }}
        />
      </div>
      <div className="flex items-start gap-12">
        <Circles root={root} nodes={nodes} selected={selected} />
        <Card
          asChild
          tone="subtle"
          className="sticky top-49.5 hidden max-h-120 w-100 shrink-0 gap-0 overflow-auto p-0 lg:flex"
        >
          <aside aria-label="Details">
            {(wide && detail) || <OptionOverview root={root} />}
          </aside>
        </Card>
      </div>
      <Sheet open={open && !wide} onOpenChange={close}>
        <SheetContent
          side="bottom"
          showCloseButton={false}
          aria-describedby={undefined}
          className="max-h-7/8 gap-0 overflow-auto overscroll-contain"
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
