"use client";

import { Eyebrow } from "@/components/ui/text";
import { Heading } from "@/components/ui/heading";
import type { OpenRoleItem } from "@/lib/atlas/open-roles";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { LevelChip, RoleApplyLink, StatusPill } from "./role-row";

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
  return (
    <Sheet open={!!item} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        aria-describedby={undefined}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          opener?.focus();
        }}
        className="gap-0 overflow-auto p-5 max-sm:inset-x-0 max-sm:top-auto max-sm:h-auto max-sm:max-h-[92dvh] max-sm:w-full max-sm:border-t-2 max-sm:border-l-0 sm:w-110 sm:max-w-none"
      >
        {item ? (
          <>
            <Eyebrow as="span" tone="muted" className="pr-12">
              {item.place} · {item.circleTitle}
            </Eyebrow>
            <div className="mt-2 border-b border-rule pb-5">
              <SheetTitle className="text-4xl normal-case">
                {item.title}
              </SheetTitle>
              <div className="mt-4 flex flex-wrap gap-2">
                <LevelChip level={item.level} />
                <StatusPill outgoing={item.outgoing} />
              </div>
            </div>
            <p className="mt-5 text-base leading-7">{item.purpose}</p>
            <Heading
              as="h4"
              size="sm"
              className="mt-6 leading-normal tracking-normal normal-case"
            >
              What you&apos;d do
            </Heading>
            <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-6">
              {item.accountabilities.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <p className="mt-5 text-sm text-muted-foreground">
              Roles open top-down: a role opens once the role above it is
              filled.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {apply ? (
                <Button asChild variant="secondary">
                  <RoleApplyLink id={item.id} />
                </Button>
              ) : null}
              <Button asChild>
                <a href={`#buildout/chart/${item.id}`}>See on chart</a>
              </Button>
            </div>
          </>
        ) : (
          <SheetTitle className="sr-only">Role details</SheetTitle>
        )}
      </SheetContent>
    </Sheet>
  );
}
