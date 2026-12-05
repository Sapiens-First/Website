import type { Metadata } from "next";
import { ActionLink, Button, TextLink } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Design system",
    description:
      "Internal reference for type, spacing, radius, and the existing Button.",
    path: "/internal/design-system",
  }),
  robots: { index: false, follow: false },
};

const swatches = [
  { name: "paper", chip: "bg-paper text-ink", onFill: true },
  { name: "soft", chip: "bg-soft text-ink", onFill: true },
  { name: "ink", chip: "bg-ink text-paper", onFill: true },
  {
    name: "coral / primary",
    chip: "bg-primary text-primary-foreground",
    onFill: true,
  },
  { name: "coral-dark", chip: "bg-coral-dark text-paper", onFill: true },
  {
    name: "coral-soft / accent",
    chip: "bg-accent text-accent-foreground",
    onFill: true,
  },
  {
    name: "brand-yellow / secondary",
    chip: "bg-secondary text-secondary-foreground",
    onFill: true,
  },
  { name: "brand-blue", chip: "bg-brand-blue", onFill: false },
  {
    name: "brand-blue-dark",
    chip: "bg-brand-blue-dark text-paper",
    onFill: true,
  },
  {
    name: "brand-blue-light",
    chip: "bg-brand-blue-light text-ink",
    onFill: true,
  },
  {
    name: "brand-blue-soft",
    chip: "bg-brand-blue-soft text-ink",
    onFill: true,
  },
  { name: "success", chip: "bg-success text-ink", onFill: true },
  { name: "success-dark", chip: "bg-success-dark text-paper", onFill: true },
  { name: "navy", chip: "bg-navy text-paper", onFill: true },
  { name: "navy-soft", chip: "bg-navy-soft text-ink", onFill: true },
  { name: "rule", chip: "bg-rule text-ink", onFill: true },
  { name: "muted", chip: "bg-muted text-ink", onFill: true },
  {
    name: "muted-foreground",
    chip: "bg-muted-foreground text-paper",
    onFill: true,
  },
  { name: "line", chip: "bg-line text-ink", onFill: true },
  { name: "surface", chip: "bg-surface text-ink", onFill: true },
  { name: "brand-purple", chip: "bg-brand-purple text-card", onFill: true },
  {
    name: "brand-purple-dark",
    chip: "bg-brand-purple-dark text-paper",
    onFill: true,
  },
  { name: "brand-pink", chip: "bg-brand-pink", onFill: false },
  { name: "brand-peach", chip: "bg-brand-peach text-ink", onFill: true },
  { name: "brick", chip: "bg-brick text-paper", onFill: true },
  { name: "brick-soft", chip: "bg-brick-soft text-ink", onFill: true },
  { name: "sage", chip: "bg-sage text-paper", onFill: true },
  { name: "sage-soft", chip: "bg-sage-soft text-ink", onFill: true },
  { name: "card / popover", chip: "bg-card text-ink", onFill: true },
] as const;

const spacingSteps = [
  { name: "1", width: "w-1", label: "4px" },
  { name: "2", width: "w-2", label: "8px" },
  { name: "3", width: "w-3", label: "12px" },
  { name: "4", width: "w-4", label: "16px" },
  { name: "5", width: "w-5", label: "20px" },
  { name: "6", width: "w-6", label: "24px" },
  { name: "7", width: "w-7", label: "28px" },
  { name: "8", width: "w-8", label: "32px" },
  { name: "12", width: "w-12", label: "48px" },
] as const;

const buttonRows = [
  {
    variant: "primary",
    size: "default",
    hoverClass: "bg-accent text-accent-foreground motion-safe:-translate-y-0.5",
  },
  {
    variant: "outline",
    size: "default",
    hoverClass: "bg-ink text-paper motion-safe:-translate-y-0.5",
  },
  {
    variant: "donation",
    size: "default",
    hoverClass: "bg-secondary/80 motion-safe:-translate-y-0.5",
  },
  {
    variant: "link",
    size: "inline",
    hoverClass: "border-coral-dark text-coral-dark",
  },
] as const;

const focusClass = "outline-2! outline-solid! outline-offset-4! outline-ring!";

function SpecimenLabel({ children }: { children: string }) {
  return (
    <p className="font-body text-xs font-black tracking-widest text-ink uppercase">
      {children}
    </p>
  );
}

export default function Page() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-12 bg-paper px-4 pt-24 pb-20 font-body text-ink">
      <header className="flex max-w-3xl flex-col gap-4">
        <h1 className="font-display text-5xl leading-none font-extrabold tracking-tight uppercase">
          Design system
        </h1>
        <p className="font-body text-xs font-black tracking-widest uppercase">
          Display sample. Not a new H1 size.
        </p>
        <p className="text-base">
          Internal reference for tokens already in use. The only source is
          @theme in app/globals.css. Live pages are unchanged.
        </p>
      </header>

      <section className="flex flex-col gap-4">
        <h2 className="font-display text-2xl leading-none font-extrabold tracking-tight uppercase">
          Color
        </h2>
        <ul className="flex flex-wrap gap-3">
          {swatches.map((swatch) => (
            <li key={swatch.name} className="flex w-36 flex-col gap-1">
              <div
                className={cn(
                  "flex min-h-16 items-end border-2 border-ink p-2",
                  swatch.chip,
                )}
              >
                {swatch.onFill ? (
                  <span className="font-body text-xs font-bold">
                    {swatch.name}
                  </span>
                ) : null}
              </div>
              {swatch.onFill ? null : (
                <span className="font-body text-xs font-bold text-ink">
                  {swatch.name}
                </span>
              )}
            </li>
          ))}
          <li className="flex w-36 flex-col gap-1">
            <div className="flex min-h-16 items-end border-2 border-ink bg-paper p-2 text-ink outline-2 outline-offset-4 outline-ring outline-solid">
              <span className="font-body text-xs font-bold">ring</span>
            </div>
          </li>
        </ul>
        <p className="max-w-3xl text-sm">
          Ink labels on light fills. Paper labels on dark fills that clear
          4.5:1. Brand-purple uses card (white) at 4.56:1. Brand-pink and
          brand-blue keep the name on paper: white on pink is 3.73:1 and fails
          AA, and brand-blue misses 4.5:1 for ink, paper, and white.
        </p>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-display text-2xl leading-none font-extrabold tracking-tight uppercase">
          Type
        </h2>
        <div className="flex max-w-3xl flex-col gap-4 border-2 border-ink p-4">
          <p className="font-body text-base">
            Body. Sentence case at the default size and line-height.
          </p>
          <p className="font-body text-lg leading-relaxed">
            Body large. Learn guide copy uses text-lg and leading-relaxed.
          </p>
          <p className="font-body text-sm font-black uppercase">Button label</p>
          <p className="font-body text-xs font-black tracking-widest uppercase">
            Kicker
          </p>
          <p className="font-display text-5xl leading-none font-extrabold tracking-tight uppercase">
            Display
          </p>
        </div>
        <p className="max-w-3xl text-sm">
          font-black stays on font-body. Barlow is loaded at 400, 600, 700, and
          800, so the display sample uses font-extrabold.
        </p>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-display text-2xl leading-none font-extrabold tracking-tight uppercase">
          Spacing
        </h2>
        <ul className="flex flex-wrap items-end gap-4">
          {spacingSteps.map((step) => (
            <li key={step.name} className="flex flex-col items-center gap-2">
              <div className={cn("h-8 bg-ink", step.width)} />
              <span className="font-body text-xs text-ink">
                {step.name} · {step.label}
              </span>
            </li>
          ))}
        </ul>
        <p className="text-sm">
          Steps 1–8 and 12. --spacing is 0.25rem, so step 4 is 16px. Usual
          action padding is px-4 py-3. Usual chrome is border-2 and ink.
        </p>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-display text-2xl leading-none font-extrabold tracking-tight uppercase">
          Radius
        </h2>
        <div className="flex flex-wrap gap-6">
          <div className="flex flex-col gap-2">
            <div className="size-16 border-2 border-ink bg-soft" />
            <SpecimenLabel>None</SpecimenLabel>
          </div>
          <div className="flex flex-col gap-2">
            <div className="size-16 rounded-full border-2 border-ink bg-soft" />
            <SpecimenLabel>Full</SpecimenLabel>
          </div>
        </div>
        <p className="max-w-3xl text-sm">
          Buttons, kickers, and marketing chrome stay sharp. rounded-full is the
          pill. Both are existing utilities, not a new radius on Button.
        </p>
      </section>

      <section id="buttons" className="flex flex-col gap-6">
        <h2 className="font-display text-2xl leading-none font-extrabold tracking-tight uppercase">
          Button
        </h2>
        <p className="max-w-3xl text-sm">
          Existing components/ui/button.tsx. Tokens: primary /
          primary-foreground (coral + ink), secondary / secondary-foreground
          (yellow + ink), accent / accent-foreground (coral-soft + ink) for
          primary hover, ink, paper, ring, font-body, text-sm, font-black,
          uppercase, px-4, py-3, border-2, border-ink, no radius. The link row
          sets size=&quot;inline&quot;. Hover and focus-visible are static
          copies of those styles. Disabled is a real disabled button.
        </p>
        <div className="flex flex-col gap-6">
          {buttonRows.map((row) => (
            <div
              key={row.variant}
              className="flex flex-col gap-4 border-2 border-ink p-4"
            >
              <h3 className="font-body text-sm font-bold">
                {row.variant} · size={row.size}
              </h3>
              <div className="flex flex-wrap items-end gap-6">
                <div className="flex flex-col gap-2">
                  <SpecimenLabel>Default</SpecimenLabel>
                  <Button variant={row.variant} size={row.size}>
                    {row.variant}
                  </Button>
                </div>
                <div className="flex flex-col gap-2">
                  <SpecimenLabel>Hover</SpecimenLabel>
                  <Button
                    variant={row.variant}
                    size={row.size}
                    className={row.hoverClass}
                  >
                    {row.variant}
                  </Button>
                </div>
                <div className="flex flex-col gap-2">
                  <SpecimenLabel>Focus-visible</SpecimenLabel>
                  <Button
                    variant={row.variant}
                    size={row.size}
                    className={focusClass}
                  >
                    {row.variant}
                  </Button>
                </div>
                <div className="flex flex-col gap-2">
                  <SpecimenLabel>Disabled</SpecimenLabel>
                  <Button variant={row.variant} size={row.size} disabled>
                    {row.variant}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-4 border-2 border-ink p-4">
          <h3 className="font-body text-sm font-bold">
            ActionLink and TextLink
          </h3>
          <div className="flex flex-wrap items-end gap-6">
            <div className="flex flex-col gap-2">
              <SpecimenLabel>Primary</SpecimenLabel>
              <ActionLink href="#buttons" variant="primary">
                Primary
              </ActionLink>
            </div>
            <div className="flex flex-col gap-2">
              <SpecimenLabel>Outline</SpecimenLabel>
              <ActionLink href="#buttons" variant="outline">
                Outline
              </ActionLink>
            </div>
            <div className="flex flex-col gap-2">
              <SpecimenLabel>Donation</SpecimenLabel>
              <ActionLink href="#buttons" variant="donation">
                Donation
              </ActionLink>
            </div>
            <div className="flex flex-col gap-2">
              <SpecimenLabel>TextLink</SpecimenLabel>
              <TextLink href="#buttons">Text link</TextLink>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
