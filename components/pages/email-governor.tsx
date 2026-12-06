"use client";

import Link from "next/link";
import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import { recordGovernorEmail } from "@/app/no-tech-kings/act/actions";
import { NtkShare } from "@/components/pages/ntk-parts";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Heading } from "@/components/shared/heading";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  actCopy,
  assemble,
  composeLink,
  governor,
  maxBody,
  maxStory,
  ownTemplate,
  pickStyle,
  randomStoryExample,
  signature,
  subjectFor,
  writeTemplate,
  type EmailStyle,
  type MailApp,
  type Sender,
} from "@/lib/no-tech-kings/act";
import { cn } from "@/lib/cn";
import { Text } from "@/components/shared/text";

type Step = 1 | 2 | 3;
type Mode = "help" | "own";

const saveKey = "ntk-email-newsom-v1";
const saveFor = 6 * 60 * 60 * 1000;

const apps: { value: MailApp; label: string }[] = [
  { value: "gmail", label: "Gmail" },
  { value: "outlook", label: "Outlook" },
  { value: "mailto", label: "Other email app" },
];

type Saved = {
  at: number;
  step: Step;
  sender: Sender | null;
  updates: boolean;
  style: EmailStyle;
  mode: Mode;
  story: string;
  subject: string;
  body: string;
  generated: string;
  template: string;
  sent: boolean;
};

function detectPhone() {
  const nav = navigator as Navigator & { userAgentData?: { mobile?: boolean } };
  if (nav.userAgentData?.mobile) return true;
  const ua = navigator.userAgent || "";
  if (
    /Android|iPhone|iPad|iPod|IEMobile|Windows Phone|Opera Mini|Mobile/i.test(
      ua,
    )
  )
    return true;
  return /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
}

const noSubscribe = () => () => {};
let exampleCache = "";
function getExample() {
  if (!exampleCache) exampleCache = randomStoryExample();
  return exampleCache;
}

export function EmailGovernor() {
  const id = useId();
  const [step, setStep] = useState<Step>(1);
  const [reached, setReached] = useState<Step>(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [zip, setZip] = useState("");
  const [updates, setUpdates] = useState(true);
  const [sender, setSender] = useState<Sender | null>(null);
  const [error, setError] = useState<{ field: string; message: string } | null>(
    null,
  );

  const [style, setStyle] = useState<EmailStyle | null>(null);
  const [mode, setMode] = useState<Mode>("help");
  const [story, setStory] = useState("");
  const example = useSyncExternalStore(noSubscribe, getExample, () => "");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [generated, setGenerated] = useState("");
  const [template, setTemplate] = useState("");
  const [bodyError, setBodyError] = useState("");

  const [app, setApp] = useState<MailApp>("gmail");
  const isPhone = useSyncExternalStore(noSubscribe, detectPhone, () => false);
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState("");
  const [restored, setRestored] = useState(false);

  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const stepRefs = useRef<(HTMLElement | null)[]>([]);
  const cursorRef = useRef<number | null>(null);
  const recordedRef = useRef<string>("");

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      let saved: Saved | null = null;
      try {
        saved = JSON.parse(localStorage.getItem(saveKey) || "null");
      } catch {
        saved = null;
      }
      if (saved && saved.sender && Date.now() - saved.at < saveFor) {
        setName(saved.sender.name);
        setEmail(saved.sender.email);
        setZip(saved.sender.zip);
        setSender(saved.sender);
        setUpdates(saved.updates);
        setStyle(saved.style);
        setMode(saved.mode);
        setStory(saved.story);
        setSubject(saved.subject);
        setBody(saved.body);
        setGenerated(saved.generated);
        setTemplate(saved.template);
        setSent(saved.sent);
        setStep(saved.step);
        setReached(saved.sent ? 3 : saved.step);
      } else {
        setStyle(pickStyle());
      }
      setRestored(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!restored || !sender || !style) return;
    try {
      const data: Saved = {
        at: Date.now(),
        step,
        sender,
        updates,
        style,
        mode,
        story,
        subject,
        body,
        generated,
        template,
        sent,
      };
      localStorage.setItem(saveKey, JSON.stringify(data));
    } catch {}
  }, [
    restored,
    step,
    sender,
    updates,
    style,
    mode,
    story,
    subject,
    body,
    generated,
    template,
    sent,
  ]);

  useEffect(() => {
    const at = cursorRef.current;
    if (at === null || !bodyRef.current) return;
    cursorRef.current = null;
    bodyRef.current.focus({ preventScroll: true });
    bodyRef.current.setSelectionRange(at, at);
  }, [body]);

  function goTo(next: Step) {
    setStep(next);
    setReached((r) => (next > r ? next : r));
    requestAnimationFrame(() => {
      const el = stepRefs.current[next - 1];
      if (!el) return;
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      el.scrollIntoView({
        behavior: reduce ? "auto" : "smooth",
        block: "start",
      });
      el.querySelector<HTMLElement>("[data-step-title]")?.focus({
        preventScroll: true,
      });
    });
  }

  function submitDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const n = name.trim().replace(/\s+/g, " ");
    const e = email.trim();
    const z = zip.trim().slice(0, 5);
    if (!n) return setError({ field: "name", message: "Enter your name." });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))
      return setError({ field: "email", message: "Enter your email address." });
    if (!/^\d{5}$/.test(z))
      return setError({
        field: "zip",
        message: "Enter your 5-digit ZIP code.",
      });
    setError(null);
    const next = { name: n, email: e, zip: z };
    if (sender && style) {
      const before = signature(style, sender);
      const after = signature(style, next);
      setBody((b) => b.replace(before, after));
      setGenerated((g) => g.replace(before, after));
      setTemplate((t) => t.replace(before, after));
    }
    setSender(next);
    goTo(2);
  }

  function chooseMode(next: Mode) {
    setMode(next);
    setBodyError("");
    if (!sender || !style) return;
    if (next === "own" && (!body.trim() || body === generated)) {
      const own = ownTemplate(style, sender);
      setTemplate(own.text);
      setSubject((s) => s || subjectFor(style));
      cursorRef.current = own.cursor;
      setBody(own.text);
    } else if (next === "help" && body === template) {
      setBody("");
    }
  }

  function writeForMe() {
    if (!sender || !style) return;
    if (
      body.trim() &&
      body !== generated &&
      body !== template &&
      !window.confirm(
        "This replaces your email, including your edits. Write a new one?",
      )
    )
      return;
    const text = assemble(
      writeTemplate(story.slice(0, maxStory), sender.zip),
      style,
      sender,
    );
    setSubject((s) => s || subjectFor(style));
    setBody(text);
    setGenerated(text);
    setBodyError("");
  }

  function continueToSend() {
    if (!body.trim()) {
      setBodyError(
        mode === "help"
          ? "Write your email first."
          : "Add a few words to your email.",
      );
      return;
    }
    if (body.length > maxBody) {
      setBodyError(
        `Shorten your email to ${maxBody.toLocaleString()} characters or fewer so it fits in your email app (now ${body.length.toLocaleString()}).`,
      );
      return;
    }
    setBodyError("");
    goTo(3);
  }

  const mailApp: MailApp = isPhone ? "mailto" : app;
  const sendHref = composeLink(
    mailApp,
    subject.trim(),
    body.replace(/\r\n/g, "\n"),
  );

  function onSend() {
    setSent(true);
    if (!sender) return;
    const key = `${sender.email}|${updates}`;
    if (recordedRef.current === key) return;
    recordedRef.current = key;
    void recordGovernorEmail({ ...sender, updates }).catch(() => {
      recordedRef.current = "";
    });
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

  function startOver() {
    try {
      localStorage.removeItem(saveKey);
    } catch {}
    setSent(false);
    setBody("");
    setGenerated("");
    setTemplate("");
    setSubject("");
    setStory("");
    setMode("help");
    setStyle(pickStyle());
    setReached(1);
    recordedRef.current = "";
    goTo(1);
  }

  const showCompose = body.trim() !== "" || mode === "own";
  const fieldProps = (field: string) => ({
    "aria-invalid": error?.field === field ? true : undefined,
    "aria-describedby": error?.field === field ? `${id}-error` : undefined,
  });

  return (
    <div className="mt-9 grid gap-3 text-left">
      <StepPanel
        n={1}
        title="Your details"
        state={step === 1 ? "open" : "done"}
        summary={
          sender ? `${sender.name} · ${sender.email} · ${sender.zip}` : ""
        }
        onEdit={() => goTo(1)}
        panelRef={(el) => {
          stepRefs.current[0] = el;
        }}
      >
        <form
          onSubmit={submitDetails}
          noValidate
          className="grid gap-x-3 gap-y-4 sm:grid-cols-2"
        >
          <div className="grid gap-1.5 sm:col-span-2">
            <Label htmlFor={`${id}-name`} className={fieldLabel}>
              Name
            </Label>
            <Input
              id={`${id}-name`}
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              maxLength={100}
              required
              {...fieldProps("name")}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor={`${id}-email`} className={fieldLabel}>
              Email
            </Label>
            <Input
              id={`${id}-email`}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              maxLength={254}
              required
              {...fieldProps("email")}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor={`${id}-zip`} className={fieldLabel}>
              ZIP code
            </Label>
            <Input
              id={`${id}-zip`}
              value={zip}
              onChange={(e) => setZip(e.target.value)}
              inputMode="numeric"
              autoComplete="postal-code"
              maxLength={10}
              required
              {...fieldProps("zip")}
            />
          </div>
          <label className="flex cursor-pointer items-start gap-3 text-base font-medium sm:col-span-2">
            <Checkbox
              checked={updates}
              onCheckedChange={(checked) => setUpdates(checked === true)}
              className="mt-0.5"
            />
            <span>Keep me posted about No Tech Kings and Sapiens First.</span>
          </label>
          <Text
            size="caption"
            tone="muted"
            className="-mt-2 ml-8 sm:col-span-2"
          >
            We save your details to count the emails sent to the Governor.{" "}
            <Link href="/privacy" className="font-bold underline">
              Privacy
            </Link>
          </Text>
          {error ? (
            <Alert
              id={`${id}-error`}
              variant="destructive"
              className="sm:col-span-2"
            >
              {error.message}
            </Alert>
          ) : null}
          <div className="mt-2 sm:col-span-2">
            <Button type="submit" variant="primary" size="lg">
              Continue →
            </Button>
          </div>
        </form>
      </StepPanel>

      <StepPanel
        n={2}
        title="Your email"
        state={step === 2 ? "open" : reached >= 2 ? "done" : "locked"}
        summary={subject ? `“${subject}”` : ""}
        onEdit={() => goTo(2)}
        panelRef={(el) => {
          stepRefs.current[1] = el;
        }}
      >
        <Choice
          legend="How do you want to write it?"
          hideLegend
          name={`${id}-mode`}
          value={mode}
          options={[
            { value: "help", label: "Help me write it" },
            { value: "own", label: "I’ll write it myself" },
          ]}
          onChange={chooseMode}
        />

        {mode === "help" ? (
          <div className="grid gap-2">
            <Label htmlFor={`${id}-story`} className={cn(fieldLabel, "block")}>
              Why does this matter to you?{" "}
              <span className="mt-1 block text-sm font-medium tracking-normal normal-case">
                Optional, but it makes your email count.
              </span>
            </Label>
            <Textarea
              id={`${id}-story`}
              className="min-h-24"
              maxLength={maxStory}
              value={story}
              placeholder={example}
              onChange={(e) => setStory(e.target.value)}
            />
            <div className="mt-2">
              <Button
                variant={body.trim() ? "outline" : "primary"}
                size="lg"
                onClick={writeForMe}
              >
                {body.trim() ? "Write a different draft" : "Write my email →"}
              </Button>
            </div>
          </div>
        ) : null}

        {showCompose ? (
          <div className="mt-6 grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor={`${id}-subject`} className={fieldLabel}>
                Subject
              </Label>
              <Input
                id={`${id}-subject`}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                maxLength={150}
                autoComplete="off"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor={`${id}-body`} className={fieldLabel}>
                Message
              </Label>
              <Textarea
                id={`${id}-body`}
                ref={bodyRef}
                className="min-h-96 bg-subtle"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                aria-describedby={bodyError ? `${id}-body-error` : undefined}
              />
              <Text size="sm" tone="muted">
                {mode === "help"
                  ? "Edit anything. Emails in your own words carry the most weight."
                  : "Write in the space after the greeting. The request and your signature are already in."}
              </Text>
            </div>
          </div>
        ) : null}

        {bodyError ? (
          <Alert id={`${id}-body-error`} variant="destructive" className="mt-2">
            {bodyError}
          </Alert>
        ) : null}
        {showCompose && body.trim() ? (
          <div className="mt-4">
            <Button variant="primary" size="lg" onClick={continueToSend}>
              Continue →
            </Button>
          </div>
        ) : null}
      </StepPanel>

      <StepPanel
        n={3}
        title="Send it"
        state={step === 3 ? "open" : reached >= 3 ? "done" : "locked"}
        summary={sent ? "Opened in your email app" : ""}
        onEdit={() => goTo(3)}
        panelRef={(el) => {
          stepRefs.current[2] = el;
        }}
      >
        {!isPhone ? (
          <Choice
            legend="Open in"
            name={`${id}-app`}
            value={app}
            options={apps}
            onChange={setApp}
          />
        ) : null}

        <Button
          asChild
          variant="primary"
          size="lg"
          className="min-h-16 w-full sm:text-lg"
        >
          <a
            href={sendHref}
            onClick={onSend}
            {...(mailApp === "mailto"
              ? {}
              : { target: "_blank", rel: "noopener noreferrer" })}
          >
            Email Governor {governor.lastName} ↗
            {mailApp === "mailto" ? null : (
              <span className="sr-only"> (opens in a new tab)</span>
            )}
          </a>
        </Button>
        <Text size="sm" tone="muted" className="mt-3 text-center">
          Your email opens ready to go, from your own inbox. Just press send.
        </Text>

        <Accordion
          type="single"
          collapsible
          className="mt-5 border-t border-border pt-2"
        >
          <AccordionItem value="manual">
            <AccordionTrigger className="py-2 text-sm font-bold text-muted-foreground">
              Didn’t open? Copy it instead.
            </AccordionTrigger>
            <AccordionContent className="flex flex-wrap items-center gap-2 pt-2">
              <code className="basis-full text-base">{governor.email}</code>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onSend();
                  void copy(governor.email, "address");
                }}
              >
                {copied === "address" ? "Copied" : "Copy address"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void copy(subject, "subject")}
              >
                {copied === "subject" ? "Copied" : "Copy subject"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void copy(body, "message")}
              >
                {copied === "message" ? "Copied" : "Copy message"}
              </Button>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </StepPanel>

      {sent ? (
        <Card
          className="mt-6 animate-in items-center border-primary px-6 text-center duration-700 fade-in slide-in-from-bottom-2 sm:px-10"
          aria-live="polite"
        >
          <Heading as="h3" size="sm" className="text-primary sm:text-3xl">
            {actCopy.doneTitle}
          </Heading>
          <Text className="max-w-120 sm:text-xl">{actCopy.doneBody}</Text>
          <div className="flex flex-col items-center gap-2">
            <Button asChild variant="primary" size="lg">
              <Link href="/no-tech-kings#involved">Get involved →</Link>
            </Button>
            <NtkShare />
          </div>
          <Button variant="link" onClick={startOver}>
            Write another email
          </Button>
        </Card>
      ) : null}
    </div>
  );
}

const fieldLabel =
  "text-xs font-bold tracking-widest text-muted-foreground uppercase";
function Choice<T extends string>({
  legend,
  hideLegend = false,
  name,
  value,
  options,
  onChange,
}: {
  legend: string;
  hideLegend?: boolean;
  name: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="mb-5 flex flex-wrap gap-2">
      <legend
        className={cn(fieldLabel, "mb-1.5 w-full", hideLegend && "sr-only")}
      >
        {legend}
      </legend>
      {options.map((option) => (
        <label key={option.value} className="relative cursor-pointer">
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
            className="peer absolute inset-0 cursor-pointer opacity-0"
          />
          <span className="inline-flex min-h-11.5 items-center border-2 border-input px-4.5 text-sm font-bold transition-colors peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-ring hover:border-foreground">
            {option.label}
          </span>
        </label>
      ))}
    </fieldset>
  );
}

function StepPanel({
  n,
  title,
  state,
  summary,
  onEdit,
  panelRef,
  children,
}: {
  n: number;
  title: string;
  state: "open" | "done" | "locked";
  summary?: string;
  onEdit?: () => void;
  panelRef: (el: HTMLElement | null) => void;
  children: React.ReactNode;
}) {
  return (
    <Card
      asChild
      size="sm"
      data-state={state}
      className="gap-0 py-0 transition duration-300 data-[state=locked]:opacity-50 data-[state=open]:border-input"
    >
      <section ref={panelRef} aria-labelledby={`step-${n}-title`}>
        <div className="flex items-center gap-3.5 px-5 py-4.5">
          <span
            aria-hidden="true"
            className={cn(
              "grid size-8.5 flex-none place-items-center border-2 border-input font-display text-base leading-none",
              state === "open" &&
                "border-primary bg-primary text-primary-foreground",
              state === "done" && "border-primary text-primary",
            )}
          >
            {state === "done" ? "✓" : n}
          </span>
          <Heading
            as="h3"
            size="xs"
            id={`step-${n}-title`}
            tabIndex={-1}
            data-step-title
            className="flex-1 outline-none sm:text-2xl"
          >
            <span className="sr-only">Step {n}: </span>
            {title}
          </Heading>
          {state === "done" && onEdit ? (
            <Button variant="link" onClick={onEdit}>
              Edit<span className="sr-only"> {title.toLowerCase()}</span>
            </Button>
          ) : null}
        </div>
        {state === "done" && summary ? (
          <Text
            size="sm"
            tone="muted"
            className="-mt-1.5 px-5 pb-4.5 pl-17 wrap-anywhere"
          >
            {summary}
          </Text>
        ) : null}
        {state === "open" ? (
          <div className="animate-in px-5 pt-1 pb-6 duration-500 fade-in slide-in-from-bottom-2">
            {children}
          </div>
        ) : null}
      </section>
    </Card>
  );
}
