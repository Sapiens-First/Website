"use client";

import { Eyebrow, Text } from "@/components/shared/text";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MenuIcon, XIcon } from "lucide-react";
import flameLogo from "@/public/favicons/android-chrome-192x192.png";
import { ExternalLink } from "@/components/shared/external-link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { actionCall, navGroups } from "@/lib/site";
import { cn } from "@/lib/cn";
import { Container } from "@/components/shared/container";

type HeaderAccount = { avatar: string | null; initial: string };

const menuLink =
  "inline-block py-1 font-display text-2xl leading-tight font-extrabold uppercase underline decoration-transparent decoration-3 underline-offset-6 transition-colors hover:decoration-primary aria-[current=page]:decoration-primary sm:text-3xl";

function ActionBanner() {
  return (
    <Link
      href={actionCall.href}
      className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b-2 border-border-strong bg-primary px-4 py-2.5 text-center text-primary-foreground focus-visible:outline-3 focus-visible:outline-offset-[-3px] focus-visible:outline-foreground"
    >
      <Text as="span" size="sm" className="font-bold text-primary-foreground">
        {actionCall.prompt}
      </Text>
      <Text
        as="span"
        size="sm"
        className="font-display font-extrabold tracking-wide text-primary-foreground uppercase"
      >
        {actionCall.label} <span aria-hidden="true">→</span>
      </Text>
    </Link>
  );
}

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
    const update = () => setScrolled(window.scrollY > 4);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const close = () => setOpen(false);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40",
          scrolled && "shadow-md shadow-foreground/8",
        )}
      >
        <div
          className={cn(
            "flex h-16 items-center gap-2 border-b border-border bg-background px-4 transition-[background-color] duration-300 sm:h-18 sm:gap-3 sm:px-6 lg:px-10",
            scrolled && "bg-background/85 backdrop-blur-md",
          )}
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
            <Button asChild variant="primary">
              <Link href="/join" aria-current={isJoinPage ? "page" : undefined}>
                Join
              </Link>
            </Button>
          )}
          <Button asChild variant="secondary" className="max-[22.5rem]:hidden">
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
            <SheetContent
              side="top"
              showCloseButton={false}
              className="max-h-svh gap-0 overflow-y-auto"
            >
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <div className="flex h-16 items-center border-b border-border px-4 sm:h-18 sm:px-6 lg:px-10">
                <Link
                  href="/"
                  onClick={close}
                  className="mr-auto inline-flex items-center gap-2 font-display text-xl leading-none font-extrabold tracking-wide whitespace-nowrap sm:text-2xl lg:text-3xl"
                >
                  <Image
                    src={flameLogo}
                    alt=""
                    width={40}
                    height={40}
                    className="size-7 sm:size-9 lg:size-10"
                  />
                  Sapiens First
                </Link>
                <SheetClose asChild>
                  <Button size="icon" aria-label="Close menu">
                    <XIcon className="size-5" />
                  </Button>
                </SheetClose>
              </div>
              <Container
                as="nav"
                width="wide"
                aria-label="Primary"
                className="grid gap-6 py-8 sm:grid-cols-3 sm:gap-8"
              >
                {navGroups.map((group) => (
                  <div key={group.title}>
                    <Eyebrow as="h2" tone="plain" className="mb-3">
                      {group.title}
                    </Eyebrow>
                    <ul className="grid list-none gap-1">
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
              </Container>
              <Container width="wide" className="flex flex-wrap gap-3 pb-7">
                {account ? (
                  <>
                    <Button asChild>
                      <Link
                        href="/dashboard"
                        aria-current={
                          path === "/dashboard" ? "page" : undefined
                        }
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
                    variant="primary"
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
              </Container>
            </SheetContent>
          </Sheet>
        </div>
        {!isCurrent(path, "/action") && <ActionBanner />}
      </header>
    </>
  );
}

export function SkipLink() {
  return (
    <a
      href="#main"
      className="absolute -top-25 left-4 z-50 bg-inverse px-3.5 py-2 text-sm font-bold text-inverse-foreground focus:top-3 focus:outline-3 focus:outline-offset-3 focus:outline-yellow sm:left-6"
    >
      Skip to content
    </a>
  );
}
