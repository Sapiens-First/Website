"use client";

import { Heading } from "@/components/ui/heading";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MenuIcon } from "lucide-react";
import flameLogo from "@/public/favicons/android-chrome-192x192.png";
import { ExternalLink } from "@/components/ui/external-link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { navGroups } from "@/lib/site";

type HeaderAccount = { avatar: string | null; initial: string };

const menuLink =
  "inline-block py-1 font-display text-2xl leading-tight font-extrabold uppercase underline decoration-transparent decoration-3 underline-offset-6 transition-colors hover:decoration-coral aria-[current=page]:decoration-coral sm:text-3xl";

function isCurrent(path: string, href: string) {
  return path === href || path.startsWith(`${href}/`);
}

export function SiteHeader() {
  const path = usePathname();
  const isJoinPage = path === "/join";
  const [open, setOpen] = useState(false);
  const [seenPath, setSeenPath] = useState(path);
  const [scrolled, setScrolled] = useState(false);
  const [account, setAccount] = useState<HeaderAccount | null>(null);
  const top = useRef<HTMLSpanElement>(null);

  if (path !== seenPath) {
    setSeenPath(path);
    setOpen(false);
  }

  useEffect(() => {
    let ignore = false;
    const signedIn = /(?:^|; )sb-[^=]*-auth-token/.test(document.cookie);
    (signedIn
      ? fetch("/auth/header", { cache: "no-store" })
          .then((response) => (response.ok ? response.json() : null))
          .catch(() => null)
      : Promise.resolve(null)
    ).then((result: HeaderAccount | null) => {
      if (!ignore) setAccount(result);
    });
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    const marker = top.current;
    if (!marker) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry) setScrolled(!entry.isIntersecting);
    });
    io.observe(marker);
    return () => io.disconnect();
  }, []);

  const close = () => setOpen(false);

  return (
    <>
      <span
        ref={top}
        className="pointer-events-none absolute top-2 left-0 size-px"
        aria-hidden="true"
      />
      <header
        data-scrolled={scrolled ? "" : undefined}
        className="group/header sticky top-0 z-40 flex min-h-18 items-center gap-2 border-b border-transparent px-4 transition-[min-height,border-color] duration-500 ease-out-expo data-scrolled:min-h-15 data-scrolled:border-rule data-scrolled:bg-background sm:gap-3 sm:px-6 lg:px-10"
      >
        <Link
          href="/"
          aria-current={path === "/" ? "page" : undefined}
          className="group mr-auto inline-flex items-center gap-2 font-display text-xl leading-none font-extrabold tracking-wide whitespace-nowrap sm:text-2xl lg:text-3xl"
        >
          <Image
            src={flameLogo}
            alt=""
            width={40}
            height={40}
            priority
            className="size-7 transition-transform duration-500 ease-out-expo group-hover:scale-105 group-hover:-rotate-8 sm:size-9 lg:size-10"
          />
          Sapiens First
        </Link>
        {!account && (
          <Button asChild variant="brand" size="nav">
            <Link href="/join" aria-current={isJoinPage ? "page" : undefined}>
              Join
            </Link>
          </Button>
        )}
        <Button
          asChild
          variant="secondary"
          size="nav"
          className="max-[22.5rem]:hidden"
        >
          <Link
            href="/donate"
            aria-current={path === "/donate" ? "page" : undefined}
          >
            Donate
          </Link>
        </Button>
        {account && (
          <Link
            href="/dashboard/profile"
            aria-label="Edit your profile"
            aria-current={path === "/dashboard/profile" ? "page" : undefined}
            className="rounded-full"
          >
            <Avatar className="size-10 sm:size-11">
              {account.avatar && (
                <AvatarImage
                  src={account.avatar}
                  alt=""
                  referrerPolicy="no-referrer"
                />
              )}
              <AvatarFallback>{account.initial}</AvatarFallback>
            </Avatar>
          </Link>
        )}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button size="icon" aria-label="Open menu">
              <MenuIcon className="size-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="top" className="max-h-svh overflow-y-auto">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <nav
              aria-label="Primary"
              className="mx-auto grid w-full max-w-6xl gap-6 px-4 pt-16 sm:grid-cols-3 sm:gap-8 sm:px-6 lg:px-10"
            >
              {navGroups.map((group) => (
                <div key={group.title}>
                  <Heading size="sm" className="mb-3 text-lg tracking-widest">
                    {group.title}
                  </Heading>
                  <ul className="grid gap-1">
                    {group.links.map((link) => (
                      <li key={link.href}>
                        {link.external ? (
                          <ExternalLink
                            href={link.href}
                            className={menuLink}
                            onClick={close}
                          >
                            {link.label}
                          </ExternalLink>
                        ) : (
                          <Link
                            href={link.href}
                            className={menuLink}
                            onClick={close}
                            aria-current={
                              isCurrent(path, link.href) ? "page" : undefined
                            }
                          >
                            {link.label}
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
            <div className="mx-auto flex w-full max-w-6xl flex-wrap gap-3 px-4 pb-7 sm:px-6 lg:px-10">
              {account ? (
                <>
                  <Button asChild>
                    <Link
                      href="/dashboard"
                      aria-current={path === "/dashboard" ? "page" : undefined}
                      onClick={close}
                    >
                      Account overview
                    </Link>
                  </Button>
                  <form action="/auth/signout" method="post" onSubmit={close}>
                    <Button type="submit">Sign out</Button>
                  </form>
                </>
              ) : (
                <Button
                  asChild
                  variant="brand"
                  size="lg"
                  className="w-full font-display text-2xl font-extrabold"
                >
                  <Link
                    href="/join"
                    onClick={close}
                    aria-current={isJoinPage ? "page" : undefined}
                  >
                    Join →
                  </Link>
                </Button>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </header>
    </>
  );
}

export function SkipLink() {
  return (
    <a
      href="#main"
      className="absolute -top-25 left-[clamp(1rem,4vw,2.5rem)] z-10050 bg-ink px-3.5 py-2 text-sm font-bold text-paper focus:top-3 focus:outline-3 focus:outline-offset-3 focus:outline-brand-yellow"
    >
      Skip to content
    </a>
  );
}
