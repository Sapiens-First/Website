"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import {
  lookupZip,
  logCall,
  signUp,
} from "@/app/(site)/action/take-action/actions";
import poppy from "@/public/assets/action/poppy.svg";
import { Alert } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ExternalLink } from "@/components/shared/external-link";
import { Heading } from "@/components/shared/heading";
import { Eyebrow, Text } from "@/components/shared/text";
import {
  buildSteps,
  callScripts,
  chosenDistrict,
  fillScript,
  governorElect,
  isZip,
  leaderFor,
  leaders,
  links,
  mailLinks,
  memberTitle,
  telHref,
  type Chamber,
  type StepKey,
  type ZipLookup,
} from "@/lib/action/campaign";
import { cn } from "@/lib/cn";

export function FloatingCta() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const seen = new Map<Element, boolean>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => seen.set(entry.target, entry.isIntersecting));
      setShow(![...seen.values()].some(Boolean));
    });
    document
      .querySelectorAll("[data-cta], #join, footer")
      .forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <Link
      href="/action/take-action"
      tabIndex={show ? undefined : -1}
      aria-hidden={show ? undefined : true}
      className={cn(
        buttonVariants({ variant: "primary", size: "lg" }),
        "fixed right-4 bottom-4 z-30 font-display text-2xl shadow-hard transition-[translate,visibility] duration-300 max-sm:left-4 sm:right-6 sm:bottom-6",
        show ? "visible" : "invisible translate-y-24",
      )}
    >
      Take action →
    </Link>
  );
}

type Pending = { key: StepKey; zip: string; at: number; back: boolean };
type Fields = { first: string; last: string; email: string; zip: string };

const pendingKey = "cml-pending-call";
const zipKey = "cml-zip";

function readCalled() {
  const called = new Set<string>();
  if (typeof window === "undefined") return called;
  try {
    for (let i = 0; i < sessionStorage.length; i += 1) {
      const key = sessionStorage.key(i);
      if (key?.startsWith("cml-called:")) called.add(key);
    }
  } catch {}
  return called;
}

function remember(key: string, value: string | null) {
  try {
    if (value === null) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, value);
  } catch {}
}

export function TakeAction() {
  const id = useId();
  const [fields, setFields] = useState<Fields>({
    first: "",
    last: "",
    email: "",
    zip: "",
  });
  const [website, setWebsite] = useState("");
  const [error, setError] = useState<{
    field: keyof Fields;
    message: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [lookup, setLookup] = useState<ZipLookup | null>(null);
  const [name, setName] = useState("");
  const [pick, setPick] = useState<Record<Chamber, number | null>>({
    assembly: null,
    senate: null,
  });
  const [called, setCalled] = useState(readCalled);
  const [step, setStep] = useState(0);
  const [subject, setSubject] = useState<string>(governorElect.subject);
  const [body, setBody] = useState("");
  const [emailNote, setEmailNote] = useState<{
    error: boolean;
    text: string;
  } | null>(null);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState("");
  const [sentOpen, setSentOpen] = useState(false);
  const [signupOpen, setSignupOpen] = useState(false);
  const [pending, setPending] = useState<Pending | null>(null);
  const loadedAt = useRef(0);
  const joined = useRef(false);
  const signing = useRef<Promise<void>>(Promise.resolve());
  const offered = useRef(false);
  const resultsRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const now = new Date();

  const own = (chamber: Chamber, chosen = pick) =>
    lookup?.[chamber].length
      ? chosenDistrict(lookup, chamber, chosen[chamber]).district
      : null;
  const stepsFor = (chosen: Record<Chamber, number | null>) =>
    lookup
      ? buildSteps(lookup, {
          assembly: own("assembly", chosen),
          senate: own("senate", chosen),
        })
      : [];
  const steps = stepsFor(pick);
  const current = steps[step];
  const finished = lookup !== null && step >= steps.length;

  const loggable = (key: StepKey) =>
    key === "assembly" || key === "senate"
      ? Boolean(lookup?.[key].length)
      : true;
  const callId = (key: StepKey) =>
    key === "assembly" || key === "senate" ? `${key}:${own(key)}` : key;
  const isDone = (key: StepKey) =>
    loggable(key) && called.has(`cml-called:${callId(key)}`);
  const canMark = (key: StepKey) =>
    steps.includes(key) && key !== "becerra" && loggable(key);

  useEffect(() => {
    if (!pending) return;
    let hiddenAt = 0;
    const onVisibility = () => {
      if (document.hidden) {
        hiddenAt = Date.now();
        return;
      }
      if (hiddenAt && Date.now() - hiddenAt > 3000)
        setPending((p) => (p ? { ...p, back: true } : p));
      hiddenAt = 0;
    };
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setPending((p) => (p ? { ...p, back: true } : p));
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [pending]);

  function focusResults() {
    requestAnimationFrame(() => {
      resultsRef.current?.scrollIntoView({ block: "start" });
      titleRef.current?.focus({ preventScroll: true });
    });
  }

  function show(result: ZipLookup, fullName: string) {
    const fresh = { assembly: null, senate: null };
    const ownDistrict = (chamber: Chamber) =>
      result[chamber].length ? result[chamber][0].district : null;
    const next = buildSteps(result, {
      assembly: ownDistrict("assembly"),
      senate: ownDistrict("senate"),
    });
    const doneNow = (key: StepKey) => {
      if (key === "assembly" || key === "senate") {
        const district = ownDistrict(key);
        return district !== null && called.has(`cml-called:${key}:${district}`);
      }
      return called.has(`cml-called:${key}`);
    };
    const open = next.findIndex((key) => !doneNow(key));
    setLookup(result);
    setName(fullName);
    setPick(fresh);
    setStep(open < 0 ? next.length : open);
    if (pending && pending.zip !== result.zip) hidePending();
    remember(zipKey, result.zip);
    focusResults();
  }

  const restore = useEffectEvent((result: ZipLookup) => {
    setFields((f) => ({ ...f, zip: result.zip }));
    show(result, "");
    try {
      const saved: Pending | null = JSON.parse(
        sessionStorage.getItem(pendingKey) ?? "null",
      );
      if (saved?.zip === result.zip && Date.now() - saved.at < 60 * 60 * 1000)
        setPending({ ...saved, back: true });
      else remember(pendingKey, null);
    } catch {}
  });

  useEffect(() => {
    loadedAt.current = Date.now();
    let zip = "";
    try {
      zip = sessionStorage.getItem(zipKey) ?? "";
    } catch {}
    if (!isZip(zip)) {
      remember(pendingKey, null);
      return;
    }
    void lookupZip(zip).then((result) => {
      if (result) restore(result);
    });
  }, []);

  async function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = {
      first: fields.first.trim(),
      last: fields.last.trim(),
      email: fields.email.trim(),
      zip: fields.zip.trim(),
    };
    if (!f.first)
      return setError({ field: "first", message: "Enter your first name." });
    if (!f.last)
      return setError({ field: "last", message: "Enter your last name." });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email))
      return setError({ field: "email", message: "Enter a valid email." });
    if (!isZip(f.zip))
      return setError({
        field: "zip",
        message: "Enter your 5-digit ZIP code.",
      });
    setError(null);
    setLoading(true);
    const result = await lookupZip(f.zip).catch(() => null);
    setLoading(false);
    if (!result)
      return setError({
        field: "zip",
        message: "Something went wrong. Please try again.",
      });
    show(result, `${f.first} ${f.last}`);
    if (joined.current || website) return;
    signing.current = signUp({
      ...f,
      website,
      elapsed: Date.now() - loadedAt.current,
    })
      .then((res) => {
        if (res.ok) joined.current = true;
        setNotice(res.ok ? "You’re on the list. Thank you!" : res.error);
      })
      .catch(() =>
        setNotice("We couldn’t add you to the list. Your steps still work."),
      );
  }

  function report(kind: "call" | "click", key: StepKey) {
    const logId = `${kind === "call" ? "cml-called" : "cml-tapped"}:${callId(key)}`;
    try {
      if (sessionStorage.getItem(logId)) return;
    } catch {}
    remember(logId, "1");
    if (kind === "call") setCalled((c) => new Set(c).add(logId));
    const call = {
      kind,
      step: key,
      district: key === "assembly" || key === "senate" ? own(key) : null,
      elapsed: Date.now() - loadedAt.current,
    };
    void signing.current.then(() => logCall(call)).catch(() => {});
  }

  function hidePending() {
    setPending(null);
    remember(pendingKey, null);
  }

  function goTo(index: number) {
    const next = Math.max(0, Math.min(index, steps.length));
    setStep(next);
    setNotice("");
    focusResults();
    if (next < steps.length || finished) return;
    if (offered.current) {
      setNotice("All done. Thank you!");
      return;
    }
    offered.current = true;
    setSignupOpen(true);
  }

  function advance(key: StepKey, mark: boolean) {
    if (mark) report("call", key);
    if (pending?.key === key) hidePending();
    const index = steps.indexOf(key);
    goTo((index < 0 ? step : index) + 1);
  }

  function choose(chamber: Chamber, district: number) {
    const chosen = { ...pick, [chamber]: district };
    const next = stepsFor(chosen);
    setPick(chosen);
    if (current) setStep(Math.max(0, next.indexOf(current)));
  }

  function onCallTap(key: StepKey) {
    report("click", key);
    if (isDone(key) || !lookup) return;
    const next = {
      key,
      zip: lookup.zip,
      at: pending?.key === key ? pending.at : Date.now(),
      back: false,
    };
    setPending(next);
    remember(pendingKey, JSON.stringify(next));
  }

  function onMailTap(event: MouseEvent<HTMLAnchorElement>) {
    if (!body.trim()) {
      event.preventDefault();
      setEmailNote({
        error: true,
        text: "Write your two or three sentences first.",
      });
      bodyRef.current?.focus();
      return;
    }
    report("click", "becerra");
    setEmailNote({
      error: false,
      text: "Your email is ready in your email app. Press Send there, then tap “I sent my email” below.",
    });
  }

  function confirmCall() {
    const key = pending?.key;
    hidePending();
    if (!key || isDone(key) || !canMark(key)) return;
    if (current === key) advance(key, true);
    else {
      report("call", key);
      setNotice("Call counted. Thank you!");
    }
  }

  async function copy(text: string, what: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      window.setTimeout(() => setCopied(""), 2400);
    } catch {
      window.prompt("Copy this:", text);
    }
  }

  async function share() {
    const url = `${window.location.origin}/action/take-action`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: "One email and four calls for AI safety in California",
          text: "Email Governor-elect Becerra and call your legislators: as soon as he takes office, he should call a special session on AI safety.",
          url,
        });
      } catch {}
      return;
    }
    await copy(url, "link");
  }

  function officeName(key: StepKey) {
    const leader = leaderFor(key);
    if (leader) return `${leader.official}’s office`;
    if ((key === "assembly" || key === "senate") && lookup?.[key].length) {
      const { member } = chosenDistrict(lookup, key, pick[key]);
      return `${memberTitle(key, member, now)} ${member.name}’s office`;
    }
    return "your legislator’s office";
  }

  const scriptValues = (official: string, title: string) => ({
    name: name || "[your name]",
    zip: lookup?.zip ?? "",
    official,
    title,
  });

  function phoneLinks(phone: string, key: StepKey) {
    return (
      <>
        <a
          href={telHref(phone)}
          onClick={() => onCallTap(key)}
          className="font-display text-3xl leading-none font-extrabold"
        >
          {phone}
        </a>
        <a
          href={telHref(phone)}
          onClick={() => onCallTap(key)}
          className={buttonVariants({ variant: "secondary", size: "sm" })}
        >
          Call now
        </a>
      </>
    );
  }

  function nextButton(key: StepKey) {
    const done = isDone(key);
    const mark = loggable(key) && !done;
    return (
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <Button
          variant="primary"
          size="lg"
          className="max-sm:w-full"
          onClick={() =>
            key === "becerra" && mark ? setSentOpen(true) : advance(key, mark)
          }
        >
          {mark ? (key === "becerra" ? "I sent my email" : "Done") : "Next"} →
        </Button>
        {done ? (
          <Text as="span" size="base" className="font-bold text-success">
            ✓ {key === "becerra" ? "Sent" : "Called"}. Thank you!
          </Text>
        ) : null}
      </div>
    );
  }

  function script(key: string, text: string) {
    return (
      <div className="grid gap-2">
        <div className="flex items-center justify-between gap-3">
          <Eyebrow as="span">Your script</Eyebrow>
          <Button size="sm" onClick={() => void copy(text, key)}>
            {copied === key ? "Copied" : "Copy script"}
          </Button>
        </div>
        <Text
          as="div"
          size="base"
          className="border-2 border-dashed border-border bg-background p-5 whitespace-pre-line"
        >
          {text}
        </Text>
      </div>
    );
  }

  const callTip = (
    <Text size="sm" tone="muted">
      Read the script or put it in your own words. You’ll probably reach a
      staffer or voicemail, and both count.
    </Text>
  );

  function emailCard() {
    const mail = mailLinks(subject, body);
    return (
      <CallCard
        label="Email"
        done={isDone("becerra")}
        who={
          <>
            <Heading as="h3" size="md">
              {governorElect.name}
            </Heading>
            <Text size="base" className="opacity-80">
              {governorElect.title} of California
            </Text>
            <a
              href={`mailto:${governorElect.email}`}
              className="font-bold break-all underline underline-offset-4"
            >
              {governorElect.email}
            </a>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void copy(governorElect.email, "address")}
            >
              {copied === "address" ? "Copied" : "Copy email address"}
            </Button>
          </>
        }
      >
        <Alert className="border-yellow bg-muted">
          <Text size="base">
            <strong>Write two to three sentences</strong> asking Governor-elect
            Becerra, as soon as he enters office, to call a special session
            dedicated to AI safety, pass AB 1, SB 27, SB 11, and SB 13, and
            freeze frontier AI development.
          </Text>
        </Alert>
        <Text size="sm" tone="muted">
          <strong className="text-foreground">
            This page does not send your email.
          </strong>{" "}
          Open it in your email app or Gmail, press Send there, then come back
          and tap “I sent my email”.
        </Text>
        <Field>
          <FieldLabel htmlFor={`${id}-subject`}>Subject</FieldLabel>
          <Input
            id={`${id}-subject`}
            value={subject}
            maxLength={150}
            onChange={(e) => setSubject(e.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-body`}>Your message</FieldLabel>
          <Textarea
            id={`${id}-body`}
            ref={bodyRef}
            value={body}
            maxLength={2500}
            placeholder="Two or three sentences, in your own words."
            aria-invalid={emailNote?.error ? true : undefined}
            onChange={(e) => {
              setBody(e.target.value);
              if (e.target.value.trim()) setEmailNote(null);
            }}
          />
        </Field>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href={mail.app}
            onClick={onMailTap}
            className={buttonVariants({ variant: "secondary", size: "sm" })}
          >
            Open in my email app
          </a>
          <a
            href={mail.gmail}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onMailTap}
            className={buttonVariants({ size: "sm" })}
          >
            Open in Gmail ↗
          </a>
          <Button
            variant="link"
            size="sm"
            onClick={() => {
              if (!body.trim()) {
                bodyRef.current?.focus();
                setEmailNote({
                  error: true,
                  text: "Write your message first.",
                });
                return;
              }
              void copy(body.trim(), "message");
            }}
          >
            {copied === "message" ? "Copied" : "Copy message"}
          </Button>
        </div>
        {emailNote ? (
          <Text
            role="status"
            size="base"
            className={cn(
              "font-bold",
              emailNote.error ? "text-destructive" : "text-success",
            )}
          >
            {emailNote.text}
          </Text>
        ) : null}
        {nextButton("becerra")}
      </CallCard>
    );
  }

  function legislatorCard(chamber: Chamber) {
    if (!lookup) return null;
    const label = chamber === "assembly" ? "Assembly" : "Senate";
    const seat = chamber === "assembly" ? "Assemblymember" : "State Senator";
    if (!lookup[chamber].length) {
      return (
        <CallCard
          label="Call"
          done={false}
          who={
            <Heading as="h3" size="md">
              Your {seat}
            </Heading>
          }
        >
          <Alert className="border-primary bg-accent">
            <Text size="base">
              We couldn’t match ZIP code {lookup.zip} to a California {label}{" "}
              district.{" "}
              <ExternalLink href={links.findYourRep} className="underline">
                Look up your legislators by address
              </ExternalLink>
              , then use the script below.
            </Text>
          </Alert>
          {script(
            chamber,
            fillScript(
              callScripts.legislator,
              scriptValues(
                `my ${seat}`,
                chamber === "assembly" ? "the Assemblymember" : "the Senator",
              ),
            ),
          )}
          {nextButton(chamber)}
        </CallCard>
      );
    }
    const options = lookup[chamber];
    const { district, member } = chosenDistrict(lookup, chamber, pick[chamber]);
    const title = memberTitle(chamber, member, now);
    const lead = leaders.find(
      (l) => l.chamber === chamber && l.district === district,
    );
    return (
      <CallCard
        label="Call"
        done={isDone(chamber)}
        who={
          <>
            <Heading as="h3" size="md">
              {member.name}
            </Heading>
            <Text size="base" className="opacity-80">
              {title.endsWith("-elect") ? `${title}, ` : ""}
              {label} District {district}
            </Text>
            {member.new ? (
              <Badge tone="yellow" className="self-start">
                New member
              </Badge>
            ) : null}
            {phoneLinks(member.phone, chamber)}
          </>
        }
      >
        {options.length > 1 ? (
          <Field>
            <FieldLabel>
              Your ZIP crosses {label} district lines. Pick yours:
            </FieldLabel>
            <ToggleGroup
              type="single"
              variant="chip"
              aria-label={`Choose your ${label} district`}
              value={String(district)}
              onValueChange={(value) => value && choose(chamber, Number(value))}
            >
              {options.map((option, index) => (
                <ToggleGroupItem
                  key={option.district}
                  value={String(option.district)}
                >
                  District {option.district}
                  {index === 0 ? " · most of your ZIP" : ""}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            <ExternalLink
              href={links.findYourRep}
              className="text-sm font-bold underline"
            >
              Not sure? Check by address
            </ExternalLink>
          </Field>
        ) : null}
        {member.note ? (
          <Alert className="border-yellow bg-muted">
            <Text size="base">{member.note}</Text>
          </Alert>
        ) : null}
        {lead ? (
          <Alert className="border-yellow bg-muted">
            <Text size="base">
              {member.name} is also the {lead.role}, so there’s no separate
              leadership call for{" "}
              {chamber === "assembly" ? "the Assembly" : "the Senate"}.
            </Text>
          </Alert>
        ) : null}
        {script(
          chamber,
          fillScript(
            callScripts.legislator,
            scriptValues(`${title} ${member.name}`, `the ${title}`),
          ),
        )}
        {callTip}
        {nextButton(chamber)}
      </CallCard>
    );
  }

  function leaderCard(key: StepKey) {
    const leader = leaderFor(key);
    if (!leader) return null;
    return (
      <CallCard
        label="Call"
        done={isDone(key)}
        who={
          <>
            <Heading as="h3" size="md">
              {leader.name}
            </Heading>
            <Text size="base" className="opacity-80">
              {leader.role}
            </Text>
            {phoneLinks(leader.phone, key)}
          </>
        }
      >
        {script(
          key,
          fillScript(callScripts.leader, {
            ...scriptValues(leader.official, leader.title),
            role: leader.role,
            house:
              leader.chamber === "assembly" ? "the Assembly" : "the Senate",
          }),
        )}
        {callTip}
        {nextButton(key)}
      </CallCard>
    );
  }

  function finishView() {
    const calls = steps.filter(
      (key) => key !== "becerra" && isDone(key),
    ).length;
    const did = [
      calls ? `made ${calls} call${calls === 1 ? "" : "s"}` : "",
      isDone("becerra")
        ? `emailed ${governorElect.title} ${governorElect.name}`
        : "",
    ].filter(Boolean);
    return (
      <Card className="items-center px-6 py-10 text-center shadow-hard-lg shadow-success">
        <Image src={poppy} alt="" className="size-16" />
        <Heading as="h3" size="lg">
          Thank you!
        </Heading>
        <Text tone="muted" className="max-w-lg">
          {did.length ? `You ${did.join(" and ")}. ` : ""}Now ask two friends to
          do the same.
        </Text>
        <Button variant="secondary" size="lg" onClick={() => void share()}>
          {copied === "link" ? "Link copied" : "Share this page"}
        </Button>
      </Card>
    );
  }

  const zipMissing =
    lookup?.inCalifornia && !lookup.assembly.length && !lookup.senate.length;

  const fieldProps = (field: keyof Fields) => ({
    "aria-invalid": error?.field === field ? true : undefined,
    "aria-describedby": error?.field === field ? `${id}-error` : undefined,
  });

  const firstSteps = [
    `Email ${governorElect.title} ${governorElect.name}`,
    "Call your Assemblymember",
    "Call your State Senator",
  ];

  return (
    <>
      <Card asChild className="shadow-hard-lg">
        <form onSubmit={start} noValidate>
          <div className="border-b border-border pb-6">
            <Eyebrow as="h2" className="mb-3">
              Who to contact
            </Eyebrow>
            <ol className="grid list-none gap-2.5 sm:grid-flow-col sm:grid-rows-3">
              {[
                ...firstSteps.map((text, i) => [String(i + 1), text]),
                [
                  `${firstSteps.length + 1}–${firstSteps.length + leaders.length}`,
                  "Call the leaders of the Assembly and Senate",
                ],
              ].map(([n, text]) => (
                <li key={n} className="flex items-center gap-2.5 font-bold">
                  <span
                    aria-hidden="true"
                    className="grid h-7 min-w-7 place-items-center rounded-full bg-inverse px-2 font-display text-base leading-none text-yellow"
                  >
                    {n}
                  </span>
                  {text}
                </li>
              ))}
            </ol>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {(
              [
                ["first", "First name", "given-name", "text"],
                ["last", "Last name", "family-name", "text"],
                ["email", "Email", "email", "email"],
                ["zip", "ZIP code", "postal-code", "text"],
              ] as const
            ).map(([field, label, autoComplete, type]) => (
              <Field key={field}>
                <FieldLabel htmlFor={`${id}-${field}`}>{label}</FieldLabel>
                <Input
                  id={`${id}-${field}`}
                  type={type}
                  autoComplete={autoComplete}
                  value={fields[field]}
                  maxLength={field === "zip" ? 5 : 120}
                  inputMode={field === "zip" ? "numeric" : undefined}
                  placeholder={field === "zip" ? "e.g. 95814" : undefined}
                  required
                  onChange={(e) =>
                    setFields((f) => ({ ...f, [field]: e.target.value }))
                  }
                  {...fieldProps(field)}
                />
              </Field>
            ))}
          </div>
          <div aria-hidden="true" className="hidden">
            <label>
              Website
              <input
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </label>
          </div>
          {error ? (
            <Alert id={`${id}-error`} variant="destructive">
              {error.message}
            </Alert>
          ) : null}
          <div>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={loading}
              className="max-sm:w-full"
            >
              {loading ? "Finding your legislators…" : "Get started →"}
            </Button>
            <Text size="sm" tone="muted" className="mt-4">
              Anyone in the U.S. can email Governor-elect Becerra. Only
              California residents can call California legislators. Getting
              started also signs you up for Sapiens First updates.{" "}
              <Link href="/privacy" className="font-bold underline">
                Privacy
              </Link>
            </Text>
          </div>
        </form>
      </Card>

      {lookup ? (
        <div
          id="results"
          ref={resultsRef}
          className="mt-12 grid scroll-mt-24 gap-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <Heading
              as="h2"
              size="md"
              ref={titleRef}
              tabIndex={-1}
              className="outline-none"
            >
              {finished ? "All done" : `Step ${step + 1} of ${steps.length}`}
            </Heading>
            <div aria-hidden="true" className="flex w-full max-w-80 gap-1.5">
              {steps.map((key, i) => (
                <span
                  key={key}
                  className={cn(
                    "h-2.5 flex-1 bg-border",
                    isDone(key) && "bg-success",
                    i === step &&
                      "bg-yellow ring-2 ring-border-strong ring-inset",
                  )}
                />
              ))}
            </div>
          </div>
          <Text role="status" size="base" className="font-bold empty:hidden">
            {notice}
          </Text>
          {!lookup.inCalifornia ? (
            <Alert>
              <Text size="base">
                <strong>
                  ZIP code {lookup.zip} is{" "}
                  {lookup.homeState
                    ? `in ${lookup.homeState}`
                    : "outside California"}
                  .
                </strong>{" "}
                Anyone in the U.S. can email Governor-elect Becerra, so you have
                one step. Only California residents can call California
                legislators.
              </Text>
            </Alert>
          ) : null}
          {zipMissing ? (
            <Alert variant="destructive">
              We couldn’t find ZIP code {lookup.zip} in California. You can
              still go through the steps below, or{" "}
              <ExternalLink href={links.findYourRep} className="underline">
                look up your legislators by address
              </ExternalLink>
              .
            </Alert>
          ) : null}
          {finished
            ? finishView()
            : current === "becerra"
              ? emailCard()
              : current === "assembly" || current === "senate"
                ? legislatorCard(current)
                : current
                  ? leaderCard(current)
                  : null}
          <div className="flex justify-between gap-3">
            {step > 0 ? (
              <Button variant="link" size="sm" onClick={() => goTo(step - 1)}>
                ← Back
              </Button>
            ) : (
              <span />
            )}
            {!finished && current && loggable(current) && !isDone(current) ? (
              <Button variant="link" size="sm" onClick={() => goTo(step + 1)}>
                Skip this one →
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}

      {pending ? (
        <div
          role="region"
          aria-label="Log your call"
          className="fixed inset-x-0 bottom-0 z-40 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 border-t-4 border-yellow bg-inverse px-5 pt-3.5 pb-6 text-inverse-foreground"
        >
          <p aria-live="polite" className="font-bold">
            {pending.back ? "Did you reach " : "Calling "}
            <span className="text-yellow">{officeName(pending.key)}</span>?
            <Text as="span" size="sm" className="block font-normal opacity-80">
              {pending.back
                ? "Voicemails count too."
                : "When you’re done, tap “I made the call” so it gets counted."}
            </Text>
          </p>
          <div className="flex items-center gap-5 max-sm:w-full max-sm:justify-between">
            <Button variant="secondary" size="sm" onClick={confirmCall}>
              ✓ I made the call
            </Button>
            <Button
              variant="link"
              size="sm"
              className="text-inverse-foreground"
              onClick={hidePending}
            >
              Not yet
            </Button>
          </div>
        </div>
      ) : null}

      <AlertDialog open={sentOpen} onOpenChange={setSentOpen}>
        <AlertDialogContent>
          <AlertDialogTitle asChild>
            <Heading as="h2" size="md">
              Did you send your email from your own email?
            </Heading>
          </AlertDialogTitle>
          <AlertDialogDescription>
            This page can’t send your email for you. It only reaches
            Governor-elect Becerra once you press Send in your email app or
            Gmail.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Not yet</AlertDialogCancel>
            <AlertDialogAction onClick={() => advance("becerra", true)}>
              ✓ Yes, I sent it
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={signupOpen} onOpenChange={setSignupOpen}>
        <AlertDialogContent>
          <Eyebrow>All done. Thank you!</Eyebrow>
          <AlertDialogTitle asChild>
            <Heading as="h2" size="md">
              Get the next call to action
            </Heading>
          </AlertDialogTitle>
          <AlertDialogDescription>
            The special session, hearings, and votes will move fast. Join
            Sapiens First and we’ll tell you when it’s time for the next action.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>No thanks</AlertDialogCancel>
            <AlertDialogAction asChild>
              <Link href="/join">Join Sapiens First →</Link>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function CallCard({
  label,
  done,
  who,
  children,
}: {
  label: string;
  done: boolean;
  who: ReactNode;
  children: ReactNode;
}) {
  return (
    <Card
      asChild
      className={cn(
        "gap-0 p-0 shadow-hard-lg md:grid md:grid-cols-3",
        done && "shadow-success",
      )}
    >
      <article>
        <div className="flex flex-col items-start gap-3 bg-inverse p-6 text-inverse-foreground">
          <Eyebrow as="span" className="text-yellow">
            {label}
          </Eyebrow>
          {who}
        </div>
        <div className="flex min-w-0 flex-col gap-4 p-6 md:col-span-2">
          {children}
        </div>
      </article>
    </Card>
  );
}
