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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Heading } from "@/components/shared/heading";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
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

type Draft = {
  step: Step;
  sender: Sender | null;
  updates: boolean;
  style: EmailStyle | null;
  mode: Mode;
  story: string;
  subject: string;
  body: string;
  generated: string;
  template: string;
  sent: boolean;
};

const blank: Draft = {
  step: 1,
  sender: null,
  updates: true,
  style: null,
  mode: "help",
  story: "",
  subject: "",
  body: "",
  generated: "",
  template: "",
  sent: false,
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
  const [draft, setDraft] = useState(blank);
  const update = (patch: Partial<Draft>) =>
    setDraft((d) => ({ ...d, ...patch }));
  const { step, sender, updates, style, mode, story, subject, body, sent } =
    draft;
  const [reached, setReached] = useState<Step>(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [zip, setZip] = useState("");
  const [error, setError] = useState<{ field: string; message: string } | null>(
    null,
  );
  const example = useSyncExternalStore(noSubscribe, getExample, () => "");
  const [bodyError, setBodyError] = useState("");
  const [confirmReplace, setConfirmReplace] = useState(false);
  const [app, setApp] = useState<MailApp>("gmail");
  const isPhone = useSyncExternalStore(noSubscribe, detectPhone, () => false);
  const [copied, setCopied] = useState("");
  const [restored, setRestored] = useState(false);

  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const stepRefs = useRef<(HTMLElement | null)[]>([]);
  const cursorRef = useRef<number | null>(null);
  const recordedRef = useRef<string>("");

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      let saved: (Draft & { at: number }) | null = null;
      try {
        saved = JSON.parse(localStorage.getItem(saveKey) || "null");
      } catch {}
      if (saved?.sender && saved.style && Date.now() - saved.at < saveFor) {
        setDraft({ ...blank, ...saved });
        setName(saved.sender.name);
        setEmail(saved.sender.email);
        setZip(saved.sender.zip);
        setReached(saved.sent ? 3 : saved.step);
      } else {
        setDraft((d) => ({ ...d, style: pickStyle() }));
      }
      setRestored(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!restored || !draft.sender || !draft.style) return;
    try {
      localStorage.setItem(
        saveKey,
        JSON.stringify({ ...draft, at: Date.now() }),
      );
    } catch {}
  }, [restored, draft]);

  useEffect(() => {
    const at = cursorRef.current;
    if (at === null || !bodyRef.current) return;
    cursorRef.current = null;
    bodyRef.current.focus({ preventScroll: true });
    bodyRef.current.setSelectionRange(at, at);
  }, [body]);

  function goTo(next: Step) {
    update({ step: next });
    setReached((r) => (next > r ? next : r));
    requestAnimationFrame(() => {
      const el = stepRefs.current[next - 1];
      if (!el) return;
      el.scrollIntoView({ block: "start" });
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
    setDraft((d) => {
      if (!d.sender || !d.style) return { ...d, sender: next };
      const before = signature(d.style, d.sender);
      const after = signature(d.style, next);
      return {
        ...d,
        sender: next,
        body: d.body.replace(before, after),
        generated: d.generated.replace(before, after),
        template: d.template.replace(before, after),
      };
    });
    goTo(2);
  }

  function chooseMode(next: Mode) {
    setBodyError("");
    if (!sender || !style) return update({ mode: next });
    if (next === "own" && (!body.trim() || body === draft.generated)) {
      const own = ownTemplate(style, sender);
      cursorRef.current = own.cursor;
      update({
        mode: next,
        template: own.text,
        subject: subject || subjectFor(style),
        body: own.text,
      });
    } else {
      update({
        mode: next,
        body: next === "help" && body === draft.template ? "" : body,
      });
    }
  }

  function writeForMe() {
    if (!sender || !style) return;
    if (body.trim() && body !== draft.generated && body !== draft.template) {
      setConfirmReplace(true);
      return;
    }
    writeDraft();
  }

  function writeDraft() {
    if (!sender || !style) return;
    const text = assemble(
      writeTemplate(story.slice(0, maxStory), sender.zip),
      style,
      sender,
    );
    update({
      subject: subject || subjectFor(style),
      body: text,
      generated: text,
    });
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
    update({ sent: true });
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
    setDraft({ ...blank, sender, updates, style: pickStyle() });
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
          <Field className="sm:col-span-2">
            <FieldLabel htmlFor={`${id}-name`}>Name</FieldLabel>
            <Input
              id={`${id}-name`}
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              maxLength={100}
              required
              {...fieldProps("name")}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-email`}>Email</FieldLabel>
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
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-zip`}>ZIP code</FieldLabel>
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
          </Field>
          <Field orientation="horizontal" className="sm:col-span-2">
            <Checkbox
              id={`${id}-updates`}
              checked={updates}
              onCheckedChange={(checked) =>
                update({ updates: checked === true })
              }
            />
            <FieldLabel htmlFor={`${id}-updates`}>
              Keep me posted about No Tech Kings and Sapiens First.
            </FieldLabel>
          </Field>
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
          value={mode}
          options={[
            { value: "help", label: "Help me write it" },
            { value: "own", label: "I’ll write it myself" },
          ]}
          onChange={chooseMode}
        />

        {mode === "help" ? (
          <Field>
            <FieldLabel htmlFor={`${id}-story`}>
              Why does this matter to you?
            </FieldLabel>
            <FieldDescription>
              Optional, but it makes your email count.
            </FieldDescription>
            <Textarea
              id={`${id}-story`}
              className="min-h-24"
              maxLength={maxStory}
              value={story}
              placeholder={example}
              onChange={(e) => update({ story: e.target.value })}
            />
            <div className="mt-2">
              <Button
                variant={body.trim() ? "outline" : "primary"}
                size="lg"
                onClick={writeForMe}
              >
                {body.trim() ? "Write a different draft" : "Write my email →"}
              </Button>
              <AlertDialog
                open={confirmReplace}
                onOpenChange={setConfirmReplace}
              >
                <AlertDialogContent>
                  <AlertDialogTitle>Write a new draft?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This replaces your email, including your edits.
                  </AlertDialogDescription>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Keep my email</AlertDialogCancel>
                    <AlertDialogAction onClick={writeDraft}>
                      Write a new one
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </Field>
        ) : null}

        {showCompose ? (
          <div className="mt-6 grid gap-4">
            <Field>
              <FieldLabel htmlFor={`${id}-subject`}>Subject</FieldLabel>
              <Input
                id={`${id}-subject`}
                value={subject}
                onChange={(e) => update({ subject: e.target.value })}
                maxLength={150}
                autoComplete="off"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor={`${id}-body`}>Message</FieldLabel>
              <Textarea
                id={`${id}-body`}
                ref={bodyRef}
                className="min-h-96 bg-subtle"
                value={body}
                onChange={(e) => update({ body: e.target.value })}
                aria-describedby={bodyError ? `${id}-body-error` : undefined}
              />
              <FieldDescription>
                {mode === "help"
                  ? "Edit anything. Emails in your own words carry the most weight."
                  : "Write in the space after the greeting. The request and your signature are already in."}
              </FieldDescription>
            </Field>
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
          <Heading as="h3" size="md" className="text-primary">
            {actCopy.doneTitle}
          </Heading>
          <Text className="max-w-120">{actCopy.doneBody}</Text>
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

function Choice<T extends string>({
  legend,
  hideLegend = false,
  value,
  options,
  onChange,
}: {
  legend: string;
  hideLegend?: boolean;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <Field className="mb-5">
      {hideLegend ? null : <FieldLabel>{legend}</FieldLabel>}
      <ToggleGroup
        type="single"
        variant="chip"
        aria-label={legend}
        value={value}
        onValueChange={(next) => next && onChange(next as T)}
      >
        {options.map((option) => (
          <ToggleGroupItem key={option.value} value={option.value}>
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </Field>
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
      className="gap-0 p-0 transition duration-300 data-[state=locked]:opacity-50 data-[state=open]:border-input"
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
            size="sm"
            id={`step-${n}-title`}
            tabIndex={-1}
            data-step-title
            className="flex-1 outline-none"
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
