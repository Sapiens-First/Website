"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { signOut } from "@/app/auth/actions";
import flameLogo from "@/public/favicons/android-chrome-192x192.png";
import { ExternalLink } from "@/components/redesign/ExternalLink";
import { ActionLink, Button } from "@/components/ui/button";
import { footerGroups } from "@/lib/site-nav";
import styles from "./site-header.module.css";

type HeaderAccount = { avatar: string | null; initial: string };

function isCurrent(path: string, href: string) {
  return path === href || path.startsWith(`${href}/`);
}

export default function SiteHeader() {
  const path = usePathname();
  const isJoinPage = path === "/join";
  const [open, setOpen] = useState(false);
  const [seenPath, setSeenPath] = useState(path);
  const [scrolled, setScrolled] = useState(false);
  const [account, setAccount] = useState<HeaderAccount | null>(null);
  const burger = useRef<HTMLButtonElement>(null);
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
  }, [isJoinPage]);

  useEffect(() => {
    const marker = top.current;
    if (!marker) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry) setScrolled(!entry.isIntersecting);
    });
    io.observe(marker);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      burger.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <span
        ref={top}
        className="pointer-events-none absolute top-2 left-0 h-px w-px"
        aria-hidden="true"
      />
      <header
        className={styles.header}
        data-scrolled={scrolled || open ? "" : undefined}
        data-open={open ? "" : undefined}
      >
        <div className={styles.bar}>
          <Link
            href="/"
            className={styles.logo}
            aria-current={path === "/" ? "page" : undefined}
          >
            <Image src={flameLogo} alt="" width={32} height={32} priority />
            Sapiens First
          </Link>
          {!account && (
            <Link
              href="/join"
              className={styles.joinBar}
              aria-current={isJoinPage ? "page" : undefined}
            >
              Join
            </Link>
          )}
          <Link
            href="/donate"
            className={styles.donate}
            aria-current={path === "/donate" ? "page" : undefined}
          >
            Donate
          </Link>
          {account && (
            <Link
              href="/dashboard/profile"
              className={styles.avatar}
              aria-label="Edit your profile"
              aria-current={path === "/dashboard/profile" ? "page" : undefined}
              onClick={close}
            >
              {account.avatar ? (
                <Image
                  src={account.avatar}
                  alt=""
                  width={44}
                  height={44}
                  unoptimized
                  referrerPolicy="no-referrer"
                />
              ) : (
                <span aria-hidden="true">{account.initial}</span>
              )}
            </Link>
          )}
          <button
            ref={burger}
            type="button"
            className={styles.burger}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>

        <div id="site-menu" className={styles.panel} inert={!open}>
          <div className={styles.panelInner}>
            <nav className={styles.groups} aria-label="Primary">
              {footerGroups.map((group, g) => (
                <div
                  className={styles.group}
                  key={group.title}
                  style={{ "--i": g } as React.CSSProperties}
                >
                  <h2>{group.title}</h2>
                  <ul>
                    {group.links.map((link) => (
                      <li key={link.href}>
                        {link.external ? (
                          <ExternalLink href={link.href} onClick={close}>
                            {link.label}
                          </ExternalLink>
                        ) : (
                          <Link
                            href={link.href}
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
            {account ? (
              <div className={styles.accountActions}>
                <ActionLink
                  href="/dashboard"
                  aria-current={path === "/dashboard" ? "page" : undefined}
                  onClick={close}
                >
                  Account overview
                </ActionLink>
                <form action={signOut} onSubmit={close}>
                  <Button type="submit">Sign out</Button>
                </form>
              </div>
            ) : (
              <Link
                href="/join"
                className={styles.join}
                onClick={close}
                aria-current={isJoinPage ? "page" : undefined}
              >
                Join →
              </Link>
            )}
          </div>
        </div>
        <button
          type="button"
          className={styles.scrim}
          tabIndex={-1}
          aria-hidden="true"
          onClick={close}
        />
      </header>
    </>
  );
}
