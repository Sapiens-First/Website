"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import flameLogo from "@/public/favicons/android-chrome-192x192.png";
import { ExternalLink } from "@/components/redesign/ExternalLink";
import { DiscordMark } from "@/components/DiscordMark";
import { join } from "@/lib/community";
import { footerGroups } from "@/lib/site-nav";
import styles from "./site-header.module.css";

function isCurrent(path: string, href: string) {
  return path === href || path.startsWith(`${href}/`);
}

export default function SiteHeader() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [seenPath, setSeenPath] = useState(path);
  const [scrolled, setScrolled] = useState(false);
  const burger = useRef<HTMLButtonElement>(null);
  const top = useRef<HTMLSpanElement>(null);

  if (path !== seenPath) {
    setSeenPath(path);
    setOpen(false);
  }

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
          <ExternalLink href={join.href} className={styles.joinBar}>
            <DiscordMark className={styles.joinMark} />
            <span className={styles.joinLong}>{join.label}</span>
            <span className={styles.joinShort} aria-hidden="true">
              Join
            </span>
          </ExternalLink>
          <Link
            href="/donate"
            className={styles.donate}
            aria-current={path === "/donate" ? "page" : undefined}
          >
            Donate
          </Link>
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
            <ExternalLink
              href={join.href}
              className={styles.join}
              onClick={close}
            >
              <DiscordMark />
              {join.label} ↗
            </ExternalLink>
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
