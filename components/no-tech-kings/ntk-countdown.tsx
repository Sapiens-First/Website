"use client";

import { useCountdown } from "@/hooks/use-countdown";
import { Eyebrow } from "@/components/ui/text";
import { campaignConfig } from "@/lib/no-tech-kings/config";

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
          <Eyebrow as="span" className="mt-2 block text-muted-foreground">
            {unit}
          </Eyebrow>
        </div>
      ))}
    </div>
  );
}
