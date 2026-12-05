"use client";

import { useState } from "react";
import { MenuIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ntkFontVars } from "@/lib/no-tech-kings/fonts";

type BarLink = { label: string; href: string };

export function NtkMenu({ nav }: { nav: readonly BarLink[] }) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          data-theme="ntk"
          size="icon"
          aria-label="Open menu"
          className="size-10 border-input bg-transparent text-foreground hover:bg-accent min-[1000px]:hidden sm:size-10"
        >
          <MenuIcon className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="top"
        data-theme="ntk"
        className={`${ntkFontVars} border-border px-5 pt-14 pb-5`}
      >
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <nav aria-label="On this page" className="flex flex-col">
          {nav.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="border-b border-border py-3.5 font-display text-xl leading-tight uppercase last:border-b-0 hover:text-primary"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
