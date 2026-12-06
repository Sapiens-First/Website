"use client";

import { Eyebrow } from "@/components/shared/text";
import { ntkFontVars, campaignConfig } from "@/lib/no-tech-kings/config";
import {
  useState,
  useActionState,
  useEffect,
  useId,
  useRef,
  type ReactNode,
  useSyncExternalStore,
} from "react";
import { MenuIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { campaignMeta, ntkCopy, redesignCopy } from "@/lib/no-tech-kings/copy";
import Link from "next/link";
import { saveInterest } from "@/app/(site)/interest-actions";
import type { Interest } from "@/lib/members/profile";
import { Alert } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Section } from "@/components/shared/section";
import { cn } from "@/lib/cn";
import styles from "./ntk.module.css";

const when = `${campaignConfig.eventDateLabel.replace(/, \d{4}$/, "")} · ${campaignConfig.eventTimeLabel}`;

export function NtkCountdown({ className }: { className?: string }) {
  const state = useCountdown();
  if (state.kind !== "live") return null;
  const units = [
    [state.days, "Days"],
    [state.hours, "Hours"],
    [state.minutes, "Minutes"],
  ] as const;
  return (
    <div
      className={`flex justify-center gap-2 sm:gap-3.5 ${className ?? ""}`}
      role="timer"
      aria-label={`${state.days} days, ${state.hours} hours, ${state.minutes} minutes until ${when}`}
    >
      {units.map(([amount, unit]) => (
        <div
          key={unit}
          className="min-w-21 border-2 border-input bg-background/45 px-3 pt-3.5 pb-3 text-center sm:min-w-32 sm:pt-4.5 sm:pb-4"
          aria-hidden="true"
        >
          <strong className="block font-display text-4xl leading-none font-normal tracking-tight sm:text-5xl">
            {amount}
          </strong>
          <Eyebrow as="span" tone="muted" className="mt-2 block">
            {unit}
          </Eyebrow>
        </div>
      ))}
    </div>
  );
}

export type BarLink = { label: string; href: string };

export function NtkMenu({
  nav,
  cta,
}: {
  nav: readonly BarLink[];
  cta: BarLink;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          data-theme="ntk"
          size="icon"
          aria-label="Open menu"
          className="size-10 border-input bg-transparent text-foreground hover:bg-accent max-sm:ml-auto sm:size-10 lg:hidden"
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
        <Button asChild variant="primary" className="mt-4 w-full sm:hidden">
          <a href={cta.href} onClick={() => setOpen(false)}>
            {cta.label}
          </a>
        </Button>
      </SheetContent>
    </Sheet>
  );
}

export function NtkShare() {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href.split("#")[0];
    if (navigator.share) {
      try {
        await navigator.share({ title: campaignMeta.title, url });
      } catch {}
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.prompt("Copy this link:", url);
    }
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      className="mt-8 tracking-widest text-primary hover:bg-transparent hover:text-primary hover:underline"
      onClick={share}
    >
      <span aria-live="polite">
        {copied ? ntkCopy.shareCopied : ntkCopy.share}
      </span>
    </Button>
  );
}

const supporterList = "membership" satisfies Interest;

export function NtkSignup() {
  const [state, action, pending] = useActionState(saveInterest, {
    message: "",
  });
  const statusRef = useRef<HTMLParagraphElement>(null);
  const inputId = useId();

  useEffect(() => {
    if (state.saved) statusRef.current?.focus();
  }, [state.saved]);

  if (state.saved) {
    return (
      <p
        ref={statusRef}
        role="status"
        tabIndex={-1}
        className="mx-auto mt-8 max-w-152 text-lg font-medium text-balance"
      >
        {redesignCopy.signupSuccess}
      </p>
    );
  }

  return (
    <div className="mx-auto mt-8 max-w-152">
      <form
        action={action}
        aria-busy={pending}
        className="flex flex-wrap justify-center gap-2"
      >
        <input type="hidden" name="interest" value={supporterList} />
        <div className="w-full sm:min-w-64 sm:flex-1">
          <Label className="sr-only" htmlFor={inputId}>
            Email address
          </Label>
          <Input
            id={inputId}
            className="h-14 bg-background/60"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            required
            placeholder="Email address"
          />
        </div>
        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={pending}
          className="h-14 max-sm:w-full"
        >
          {pending ? "Saving…" : ntkCopy.signupButton}
        </Button>
      </form>
      {state.message ? (
        <Alert variant="destructive" className="mt-3.5">
          {state.message}
        </Alert>
      ) : null}
      <p className="mx-auto mt-3.5 max-w-md text-sm text-muted-foreground text-shadow-md">
        {redesignCopy.signupPrivacy}{" "}
        <Link href="/privacy" className="font-bold underline">
          Privacy
        </Link>
      </p>
    </div>
  );
}

const FIRST_LIGHT = 0.22;

const smooth = (t: number) => t * t * (3 - 2 * t);

export function NtkStage({
  className,
  children,
  firstLightId = "demand",
  sunUpId = "involved",
}: {
  className?: string;
  children: ReactNode;
  firstLightId?: string;
  sunUpId?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    const demand = document.getElementById(firstLightId);
    const signup = document.getElementById(sunUpId);
    if (!root || !demand || !signup) return;
    const targets = root.querySelectorAll<HTMLElement>("[data-rise]");

    let firstLight = 1;
    let sunUp = 2;
    const measure = () => {
      const vh = window.innerHeight;
      const y = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const at = (el: HTMLElement) =>
        el.getBoundingClientRect().top + y - vh * 0.15;
      sunUp = Math.max(1, Math.min(at(signup), maxScroll));
      firstLight = Math.max(1, Math.min(at(demand), sunUp - 1));
    };

    let frame = 0;
    let last = "";
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const rise =
        y <= firstLight
          ? FIRST_LIGHT * (y / firstLight) ** 2
          : FIRST_LIGHT +
            (1 - FIRST_LIGHT) *
              smooth(Math.min(1, (y - firstLight) / (sunUp - firstLight)));
      const value = rise.toFixed(3);
      if (value === last) return;
      last = value;
      targets.forEach((el) => el.style.setProperty("--rise", value));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onLayout = () => {
      measure();
      onScroll();
    };

    measure();
    update();
    const layout = new ResizeObserver(onLayout);
    layout.observe(root);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onLayout);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      layout.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onLayout);
    };
  }, [firstLightId, sunUpId]);

  useEffect(() => {
    const root = ref.current;
    if (!root || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    root.setAttribute("data-reveal", "");
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-in", "");
          io.unobserve(entry.target);
        }
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" },
    );
    root
      .querySelectorAll<HTMLElement>("[data-inview]")
      .forEach((block) => io.observe(block));
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-theme="ntk"
      className={cn(
        styles.stage,
        ntkFontVars,
        "relative isolate flex-1 bg-background font-body text-lg leading-relaxed text-foreground",
        className,
      )}
    >
      {children}
    </div>
  );
}

export const ntkLede =
  "max-w-136 text-lg leading-snug font-medium text-balance sm:text-xl";

export function NtkScene({
  left = false,
  className,
  ...props
}: React.ComponentProps<typeof Section> & { left?: boolean }) {
  return (
    <Section
      tone="clear"
      spacing="none"
      className={cn(
        "relative z-1 flex min-h-[calc(100svh-4rem)] scroll-mt-14 px-5 pt-18 pb-16 sm:px-10 lg:px-15",
        left
          ? "items-start pt-24 text-left"
          : "items-center justify-center text-center",
        className,
      )}
      {...props}
    />
  );
}

const start = Date.parse(campaignConfig.eventStart);

const hideAfter = Date.parse(campaignConfig.hideCountdownAfter);

function snapshot() {
  const now = Date.now();
  if (now >= hideAfter) return "hidden";
  if (now >= start) return "date";
  const remaining = start - now;
  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor((remaining % 86400000) / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  return `live:${days}:${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, 30000);
  return () => window.clearInterval(id);
}

type CountdownState =
  | { kind: "hidden" }
  | { kind: "date" }
  | { kind: "live"; days: string; hours: string; minutes: string };

function useCountdown(): CountdownState {
  const value = useSyncExternalStore(subscribe, snapshot, () => "date");
  if (value === "hidden" || value === "date") return { kind: value };
  const [, days, hours, minutes] = value.split(":");
  return { kind: "live", days, hours, minutes };
}
