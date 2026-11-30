"use client";

import { useEffect, useRef } from "react";
import type { OpenRoleItem } from "@/lib/atlas/open-roles";
import { LevelChip, RoleApplyLink, StatusPill } from "./RoleRow";

export function RoleDetailDialog({
  item,
  opener,
  onClose,
  apply = false,
}: {
  item: OpenRoleItem | null;
  opener: HTMLElement | null;
  onClose: () => void;
  apply?: boolean;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  const openerRef = useRef(opener);

  useEffect(() => {
    onCloseRef.current = onClose;
    openerRef.current = opener;
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !item) return;
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const finish = () => {
      document.body.style.overflow = "";
      openerRef.current?.focus();
      onCloseRef.current();
    };
    dialog.addEventListener("close", finish);
    return () => {
      dialog.removeEventListener("close", finish);
      document.body.style.overflow = "";
      if (dialog.open) dialog.close();
    };
  }, [item]);

  return (
    <dialog
      ref={dialogRef}
      className="role-dialog"
      aria-labelledby="role-dialog-title"
      onMouseDown={(event) => {
        if (event.target === dialogRef.current) dialogRef.current?.close();
      }}
    >
      {item ? (
        <div className="absolute right-0 bottom-0 left-0 max-h-[92dvh] overflow-auto rounded-t-xl border-t-2 border-ink bg-paper p-5 shadow-2xl sm:inset-y-0 sm:left-auto sm:max-h-none sm:w-[440px] sm:rounded-none sm:border-t-0 sm:border-l-2">
          <div className="flex items-start justify-between gap-4">
            <span className="text-xs font-bold tracking-[.12em] text-muted-foreground uppercase">
              {item.place} · {item.circleTitle}
            </span>
            <button
              ref={closeRef}
              type="button"
              className="grid min-h-11 min-w-11 place-items-center rounded-full"
              aria-label="Close role details"
              onClick={() => dialogRef.current?.close()}
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>
          <div className="mt-2 border-b border-rule pb-5">
            <h3
              id="role-dialog-title"
              className="font-display text-4xl leading-none font-extrabold normal-case"
            >
              {item.title}
            </h3>
            <div className="mt-4 flex flex-wrap gap-2">
              <LevelChip level={item.level} />
              <StatusPill outgoing={item.outgoing} />
            </div>
          </div>
          <p className="mt-5 text-base leading-7">{item.purpose}</p>
          <h4 className="mt-6 font-display text-2xl font-extrabold normal-case">
            What you&apos;d do
          </h4>
          <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-6">
            {item.accountabilities.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p className="mt-5 text-sm text-muted-foreground">
            Roles open top-down: a role opens once the role above it is filled.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {apply ? (
              <RoleApplyLink
                id={item.id}
                className="inline-flex min-h-11 items-center rounded-full bg-brand-yellow px-4 text-sm font-bold text-ink no-underline"
              />
            ) : null}
            <a
              href={`#buildout/chart/${item.id}`}
              className="inline-flex min-h-11 items-center rounded-full border-2 border-ink px-4 text-sm font-bold text-ink"
            >
              See on chart
            </a>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
