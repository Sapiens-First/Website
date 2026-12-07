"use client";

import { Card } from "@/components/ui/card";
import { Eyebrow, Text } from "@/components/shared/text";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Section } from "@/components/shared/section";
import { Heading } from "@/components/shared/heading";
import { useId, useMemo, useRef, useState, type ReactNode } from "react";
import { Container } from "@/components/shared/container";
import { Badge } from "@/components/ui/badge";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  growthPresets,
  PARTICIPATION_GOAL,
  simulateGrowth,
  type GrowthAssumptions,
  type MonthlyGrowthPoint,
  type GrowthPreset,
  type TriggerEvent,
} from "@/lib/journey-model";

const monthNames = [
  "Oct ’26",
  "Nov ’26",
  "Dec ’26",
  "Jan ’27",
  "Feb ’27",
  "Mar ’27",
  "Apr ’27",
  "May ’27",
  "Jun ’27",
  "Jul ’27",
  "Aug ’27",
  "Sep ’27",
];

type ChartMode = "cumulative" | "monthly";

function count(value: number) {
  return Math.round(value).toLocaleString("en-US");
}

function shortCount(value: number) {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(0)}b`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(0)}m`;
  if (value >= 10_000) return `${(value / 1_000).toFixed(0)}k`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}k`;
  return count(value);
}

function percent(value: number) {
  return `${value}%`;
}

function multiplier(value: number) {
  return `${value.toFixed(1).replace(/\.0$/, "")}×`;
}

function RangeDial({
  label,
  id: idOverride,
  value,
  min,
  max,
  step,
  output,
  onChange,
}: {
  label: string;
  id?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  output: string;
  onChange: (value: number) => void;
}) {
  const id = idOverride ?? label.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-");
  return (
    <div className="border-t border-border py-3">
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        <output htmlFor={id} className="shrink-0">
          <Heading as="span" size="sm" className="tabular-nums">
            {output}
          </Heading>
        </output>
      </div>
      <input
        id={id}
        className="h-2 w-full cursor-pointer accent-blue"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) =>
          onChange(
            Math.max(
              min,
              Math.min(max, Number(event.currentTarget.value) || min),
            ),
          )
        }
      />
    </div>
  );
}

function CountDial({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const id = useId();
  return (
    <Field
      orientation="horizontal"
      className="justify-between border-t border-border py-3"
    >
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        className="h-10 w-24 px-2 text-right tabular-nums"
        type="number"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(event) =>
          onChange(
            Math.max(
              min,
              Math.min(max, Number(event.currentTarget.value) || min),
            ),
          )
        }
      />
    </Field>
  );
}

function GrowthChart({
  points,
  start,
  selectedMonth,
  onSelectMonth,
  mode,
  triggerEvents,
}: {
  points: MonthlyGrowthPoint[];
  start: number;
  selectedMonth: number;
  onSelectMonth: (month: number) => void;
  mode: ChartMode;
  triggerEvents: TriggerEvent[];
}) {
  const width = 860;
  const height = 340;
  const left = 70;
  const right = 30;
  const top = 24;
  const bottom = 48;
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const goalMultiplier = Math.pow(PARTICIPATION_GOAL / start, 1 / 12);
  const targetValues = points.map((point) =>
    point.monthIndex === 12
      ? PARTICIPATION_GOAL
      : start * Math.pow(goalMultiplier, point.monthIndex),
  );
  const targetMonthlyChanges = targetValues.map((value, index) =>
    index === 0 ? 0 : value - targetValues[index - 1],
  );
  const modelValues = points.map((point) =>
    mode === "cumulative" ? point.participants : point.netNewParticipants,
  );
  const targetLineValues =
    mode === "cumulative" ? targetValues : targetMonthlyChanges;
  const largest = Math.max(1, ...modelValues, ...targetLineValues);
  const smallest = Math.min(0, ...modelValues, ...targetLineValues);
  const maxExponent = Math.max(5, Math.ceil(Math.log10(largest)));
  const coordinate = (value: number) => Number(value.toFixed(3));
  const x = (month: number) => coordinate(left + (month / 12) * plotWidth);
  const y = (value: number) => {
    if (mode === "cumulative") {
      return coordinate(
        top +
          (1 - Math.log10(Math.max(10, value)) / maxExponent) *
            (plotHeight - 4),
      );
    }
    const range = Math.max(1, largest - smallest);
    return coordinate(top + ((largest - value) / range) * (plotHeight - 4));
  };
  const visiblePoints = mode === "monthly" ? points.slice(1) : points;
  const targetPath = visiblePoints
    .map((point, index) => {
      const value = targetLineValues[point.monthIndex];
      return `${index === 0 ? "M" : "L"}${x(point.monthIndex)},${y(value)}`;
    })
    .join(" ");
  const modelPath = visiblePoints
    .map((point, index) => {
      const value = modelValues[point.monthIndex];
      return `${index === 0 ? "M" : "L"}${x(point.monthIndex)},${y(value)}`;
    })
    .join(" ");
  const selected = points[selectedMonth];
  const selectedValue = modelValues[selectedMonth];
  const monthlyTicks = Array.from(
    { length: 5 },
    (_, index) => largest - ((largest - smallest) * index) / 4,
  );

  function selectFromPointer(clientX: number, rect: DOMRect) {
    const viewX = ((clientX - rect.left) / rect.width) * width;
    const month = Math.round(((viewX - left) / plotWidth) * 12);
    onSelectMonth(Math.max(0, Math.min(12, month)));
  }

  return (
    <div className="overflow-x-auto">
      <svg
        className="h-auto w-full min-w-170 touch-pan-y"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-labelledby="growth-chart-title growth-chart-description"
        onPointerMove={(event) =>
          selectFromPointer(
            event.clientX,
            event.currentTarget.getBoundingClientRect(),
          )
        }
        onPointerDown={(event) =>
          selectFromPointer(
            event.clientX,
            event.currentTarget.getBoundingClientRect(),
          )
        }
      >
        <title id="growth-chart-title">
          {mode === "cumulative"
            ? "Cumulative active participants through September 2027"
            : "Monthly change in active participants through September 2027"}
        </title>
        <desc id="growth-chart-description">
          Hover over the chart or use the month slider to inspect participant,
          member, organizer, and circle counts for each month. Coral bands mark
          trigger-event windows. The dashed line shows the pace required to
          reach 100,000 by September 2027.
        </desc>
        {triggerEvents.map((event, index) => {
          const endMonth = Math.min(12, event.month + event.duration - 1);
          const bandWidth = Math.max(3, x(endMonth) - x(event.month));
          return (
            <g key={event.id}>
              <rect
                x={x(event.month)}
                y={top}
                width={bandWidth}
                height={plotHeight - 4}
                fill="var(--color-coral)"
                opacity="0.14"
              />
              <line
                x1={x(event.month)}
                y1={top}
                x2={x(event.month)}
                y2={height - bottom}
                stroke="var(--color-emphasis)"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
              <circle
                cx={x(event.month)}
                cy={top + 9 + (index % 2) * 19}
                r="9"
                fill="var(--color-emphasis)"
              />
              <text
                x={x(event.month)}
                y={top + 13 + (index % 2) * 19}
                textAnchor="middle"
                fill="white"
                fontSize="11"
                fontWeight="700"
              >
                {index + 1}
              </text>
              <title>
                {event.name}: starts {monthNames[event.month - 1]} and lasts{" "}
                {event.duration} {event.duration === 1 ? "month" : "months"}
              </title>
            </g>
          );
        })}
        {(mode === "cumulative"
          ? Array.from({ length: maxExponent }, (_, index) =>
              Math.pow(10, index + 1),
            )
          : monthlyTicks
        ).map((value, index) => {
          const yy = y(value);
          return (
            <g key={`${value}-${index}`}>
              <line
                x1={left}
                y1={yy}
                x2={width - right}
                y2={yy}
                stroke="var(--color-border)"
                strokeWidth="1"
              />
              <text
                x={left - 10}
                y={yy + 4}
                textAnchor="end"
                fill="var(--color-foreground)"
                fontSize="12"
              >
                {shortCount(value)}
              </text>
            </g>
          );
        })}
        {mode === "cumulative" && (
          <>
            <line
              x1={left}
              y1={y(PARTICIPATION_GOAL)}
              x2={width - right}
              y2={y(PARTICIPATION_GOAL)}
              stroke="var(--color-emphasis)"
              strokeWidth="2"
              strokeDasharray="7 6"
            />
            <text
              x={left + 8}
              y={y(PARTICIPATION_GOAL) - 8}
              fill="var(--color-emphasis)"
              fontSize="12"
              fontWeight="700"
            >
              Goal
            </text>
          </>
        )}
        <path
          d={targetPath}
          fill="none"
          stroke="var(--color-foreground)"
          strokeWidth="2"
          strokeDasharray="5 6"
          opacity="0.65"
        />
        <path
          d={modelPath}
          fill="none"
          stroke="var(--color-blue)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {points.map((point) => {
          const value = modelValues[point.monthIndex];
          const xx = x(point.monthIndex);
          const yy = y(value);
          const active = point.monthIndex === selectedMonth;
          const visible = mode === "cumulative" || point.monthIndex > 0;
          if (!visible) return null;
          return (
            <g key={point.monthIndex}>
              <circle
                cx={xx}
                cy={yy}
                r={active ? 8 : point.monthIndex % 3 === 0 ? 5 : 3}
                fill={active ? "var(--color-yellow)" : "var(--color-blue)"}
                stroke={active ? "var(--color-foreground)" : "white"}
                strokeWidth="2"
              />
            </g>
          );
        })}
        <line
          x1={x(selected.monthIndex)}
          y1={top}
          x2={x(selected.monthIndex)}
          y2={height - bottom}
          stroke="var(--color-foreground)"
          strokeWidth="1.5"
          strokeDasharray="3 5"
          opacity="0.7"
        />
        <circle
          cx={x(selected.monthIndex)}
          cy={y(selectedValue)}
          r="8"
          fill="var(--color-yellow)"
          stroke="var(--color-foreground)"
          strokeWidth="2"
        />
        {(mode === "cumulative" ? [0, 3, 6, 9, 12] : [1, 3, 6, 9, 12]).map(
          (month) => (
            <text
              key={month}
              x={x(month)}
              y={height - 12}
              textAnchor="middle"
              fill="var(--color-foreground)"
              fontSize="12"
              fontWeight={month === selectedMonth ? "700" : "400"}
            >
              {mode === "cumulative" && month === 0
                ? "Start"
                : monthNames[month - 1]}
            </text>
          ),
        )}
      </svg>
    </div>
  );
}

function Metric({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="border-t-2 border-border-strong py-3">
      <Eyebrow tone="plain" className="text-muted-foreground">
        {label}
      </Eyebrow>
      <Heading as="p" size="md" className="mt-1 tabular-nums">
        {value}
      </Heading>
      <Text size="caption" tone="muted" className="mt-1">
        {detail}
      </Text>
    </div>
  );
}

export function GrowthJourney({ children }: { children: ReactNode }) {
  const [assumptions, setAssumptions] = useState<GrowthAssumptions>(
    growthPresets.goal,
  );
  const [preset, setPreset] = useState<GrowthPreset | "custom">("goal");
  const [chartMode, setChartMode] = useState<ChartMode>("cumulative");
  const [selectedMonth, setSelectedMonth] = useState(12);
  const [triggerEvents, setTriggerEvents] = useState<TriggerEvent[]>([]);
  const [triggerReadiness, setTriggerReadiness] = useState(70);
  const nextTriggerId = useRef(1);
  const { monthlyPoints, finalQuarter, noTriggerEnd } = useMemo(() => {
    const points = simulateGrowth(assumptions, triggerEvents, triggerReadiness);
    return {
      monthlyPoints: points,
      finalQuarter: points.slice(10).reduce(
        (quarter, point) => ({
          invitations: quarter.invitations + point.invitations,
          actions: quarter.actions + point.actions,
          repeats: quarter.repeats + point.repeats,
          newMembers: quarter.newMembers + point.newMembers,
          newlyTrained: quarter.newlyTrained + point.newlyTrained,
          followUpShortfall:
            quarter.followUpShortfall + point.followUpShortfall,
        }),
        {
          invitations: 0,
          actions: 0,
          repeats: 0,
          newMembers: 0,
          newlyTrained: 0,
          followUpShortfall: 0,
        },
      ),
      noTriggerEnd:
        triggerEvents.length > 0
          ? simulateGrowth(assumptions, [], triggerReadiness)[12]
          : null,
    };
  }, [assumptions, triggerEvents, triggerReadiness]);
  const selected = monthlyPoints[selectedMonth];
  const ending = monthlyPoints[monthlyPoints.length - 1];
  const triggerLift = noTriggerEnd
    ? ending.participants - noTriggerEnd.participants
    : 0;
  const triggerMemberLift = noTriggerEnd
    ? ending.members - noTriggerEnd.members
    : 0;
  const triggerOrganizerLift = noTriggerEnd
    ? ending.organizers - noTriggerEnd.organizers
    : 0;
  const goalCleared = ending.participants >= PARTICIPATION_GOAL;

  function update<K extends keyof GrowthAssumptions>(key: K, value: number) {
    setAssumptions((current) => ({ ...current, [key]: value }));
    setPreset("custom");
  }

  function choosePreset(next: GrowthPreset) {
    setAssumptions(growthPresets[next]);
    setPreset(next);
  }

  function addTriggerEvent() {
    const id = nextTriggerId.current;
    nextTriggerId.current += 1;
    setSelectedMonth(6);
    setTriggerEvents((current) => [
      ...current,
      {
        id,
        name: `Hypothetical event ${id}`,
        month: 6,
        duration: 2,
        reachMultiplier: 3,
        actionMultiplier: 1.5,
        trainingMultiplier: 2,
      },
    ]);
  }

  function updateTrigger<K extends keyof TriggerEvent>(
    id: number,
    key: K,
    value: TriggerEvent[K],
  ) {
    setTriggerEvents((current) =>
      current.map((event) =>
        event.id === id ? { ...event, [key]: value } : event,
      ),
    );
  }

  const presetLabels: Record<GrowthPreset, string> = {
    goal: "100k path test",
    planning: "Planning case",
    lower: "Lower growth",
  };

  function signedCount(value: number) {
    const rounded = Math.round(value);
    return `${rounded > 0 ? "+" : rounded < 0 ? "−" : ""}${count(Math.abs(rounded))}`;
  }

  return (
    <main className="bg-background pb-16">
      <Section tone="yellow" spacing="none" id="outcomes">
        <Container className="py-10 sm:py-14 lg:py-16">
          <div className="grid items-end gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <Badge tone="inverse" className="mb-5">
                Sapiens First · movement growth model
              </Badge>
              <Heading as="h1" size="display" className="max-w-4xl">
                100k active people by September 2027.
              </Heading>
              <Text className="mt-5 max-w-2xl font-bold">
                Test what it would take to build that movement through action,
                recruitment, and training.
              </Text>
            </div>
            <Card className="block bg-inverse p-5 text-inverse-foreground shadow-hard-lg shadow-primary sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Eyebrow tone="plain">
                  Sep 30, 2027 ·{" "}
                  {preset === "goal"
                    ? "Goal path test"
                    : preset === "custom"
                      ? "Custom case"
                      : presetLabels[preset]}
                </Eyebrow>
                <Badge
                  tone="yellow"
                  className={goalCleared ? undefined : "bg-primary"}
                >
                  {goalCleared ? "Goal cleared" : "Goal not reached"}
                </Badge>
              </div>
              <Heading
                as="p"
                size="display"
                className="mt-5 text-yellow tabular-nums"
              >
                {shortCount(ending.participants)}
              </Heading>
              <Text size="sm" className="mt-2 font-bold opacity-80">
                active people in this scenario
              </Text>
              <Text
                size="sm"
                className="mt-5 border-t border-current/25 pt-4 opacity-85"
              >
                This is an ambitious scenario built from unverified assumptions,
                not a forecast or a reported result.
              </Text>
            </Card>
          </div>

          <nav
            aria-label="Page sections"
            className="mt-9 flex flex-wrap gap-2 border-t-2 border-border-strong pt-4"
          >
            {[
              ["#outcomes", "Outcomes"],
              ["#strategy", "Strategy"],
              ["#scorecard", "Scorecard"],
            ].map(([href, label], index) => (
              <Badge asChild key={href} tone={index ? "outline" : "inverse"}>
                <a href={href}>{label}</a>
              </Badge>
            ))}
          </nav>
        </Container>
      </Section>

      <Section spacing="compact">
        <Container>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <Badge tone="purple">Outcomes</Badge>
              <Heading size="lg" className="mt-4">
                Participation over time
              </Heading>
            </div>
            <Text size="sm" tone="muted" className="max-w-md">
              Choose a month to inspect the model. Switch between total active
              people and the number gained or lost each month.
            </Text>
          </div>

          <Card className="block p-3 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <ToggleGroup
                type="single"
                aria-label="Chart view"
                value={chartMode}
                onValueChange={(value) =>
                  value && setChartMode(value as ChartMode)
                }
              >
                <ToggleGroupItem value="cumulative">Cumulative</ToggleGroupItem>
                <ToggleGroupItem value="monthly">
                  Monthly change
                </ToggleGroupItem>
              </ToggleGroup>
              <Text size="caption" tone="muted" className="font-bold">
                {selected.date}
              </Text>
            </div>
            <Eyebrow
              as="div"
              tone="plain"
              className="mb-1 flex flex-wrap items-center gap-x-5 gap-y-2"
            >
              <span className="inline-flex items-center gap-2">
                <i className="h-1 w-6 bg-blue" aria-hidden="true" />
                {chartMode === "cumulative"
                  ? "Active total"
                  : "Net change / month"}
              </span>
              <span className="inline-flex items-center gap-2">
                <i
                  className="h-0 w-6 border-t-2 border-dashed border-border-strong"
                  aria-hidden="true"
                />
                {chartMode === "cumulative"
                  ? "Required path"
                  : "Change required / month"}
              </span>
              {triggerEvents.length > 0 && (
                <span className="inline-flex items-center gap-2 text-emphasis">
                  <i
                    className="size-3 bg-primary/40 ring-1 ring-emphasis"
                    aria-hidden="true"
                  />
                  Trigger window
                </span>
              )}
            </Eyebrow>
            <GrowthChart
              points={monthlyPoints}
              start={assumptions.startingPeople}
              selectedMonth={selectedMonth}
              onSelectMonth={setSelectedMonth}
              mode={chartMode}
              triggerEvents={triggerEvents}
            />
            <Card asChild className="mt-5 gap-0 p-4 sm:p-5">
              <section aria-labelledby="trigger-events-heading">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="max-w-2xl">
                    <Badge tone="accent">Model a trigger</Badge>
                    <Heading
                      as="h3"
                      size="md"
                      className="mt-3"
                      id="trigger-events-heading"
                    >
                      Add a trigger event to the model
                    </Heading>
                    <Text size="sm" tone="muted" className="mt-2">
                      A public event can bring a short burst of attention. Add a
                      hypothetical one to test how timing, readiness, and
                      follow-up affect participation.
                    </Text>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="tracking-wider"
                    type="button"
                    disabled={triggerEvents.length >= 3}
                    onClick={addTriggerEvent}
                  >
                    {triggerEvents.length === 0
                      ? "+ Add an example event"
                      : "+ Add another event"}
                  </Button>
                </div>

                {triggerEvents.length === 0 ? (
                  <Text
                    size="sm"
                    tone="muted"
                    className="mt-4 border-t border-border pt-3"
                  >
                    No event is modeled. The example starts in Mar ’27 for two
                    months; you can change every assumption.
                  </Text>
                ) : (
                  <>
                    <div className="mt-5 grid gap-3 lg:grid-cols-2">
                      {triggerEvents.map((event, index) => (
                        <Card
                          asChild
                          size="sm"
                          key={event.id}
                          className="gap-0"
                        >
                          <FieldSet>
                            <FieldLegend>Event {index + 1}</FieldLegend>
                            <div className="mb-2 flex justify-end">
                              <Button
                                variant="link"
                                size="sm"
                                className="text-emphasis"
                                type="button"
                                aria-label={`Remove ${event.name}`}
                                onClick={() =>
                                  setTriggerEvents((current) =>
                                    current.filter(
                                      (item) => item.id !== event.id,
                                    ),
                                  )
                                }
                              >
                                Remove
                              </Button>
                            </div>
                            <Field>
                              <FieldLabel htmlFor={`trigger-${event.id}-name`}>
                                Event label
                              </FieldLabel>
                              <Input
                                id={`trigger-${event.id}-name`}
                                className="h-10"
                                type="text"
                                maxLength={48}
                                value={event.name}
                                onChange={(input) =>
                                  updateTrigger(
                                    event.id,
                                    "name",
                                    input.currentTarget.value,
                                  )
                                }
                              />
                            </Field>
                            <div className="mt-3 grid gap-x-5 sm:grid-cols-2">
                              <Field className="py-3">
                                <FieldLabel
                                  htmlFor={`trigger-${event.id}-month`}
                                >
                                  Starts
                                </FieldLabel>
                                <Select
                                  value={String(event.month)}
                                  onValueChange={(value) => {
                                    const month = Number(value);
                                    updateTrigger(event.id, "month", month);
                                    setSelectedMonth(month);
                                  }}
                                >
                                  <SelectTrigger
                                    id={`trigger-${event.id}-month`}
                                    size="sm"
                                  >
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {monthNames.map((month, monthIndex) => (
                                      <SelectItem
                                        key={month}
                                        value={String(monthIndex + 1)}
                                      >
                                        {month}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </Field>
                              <RangeDial
                                id={`trigger-${event.id}-duration`}
                                label="Attention spike lasts"
                                value={event.duration}
                                min={1}
                                max={6}
                                step={1}
                                output={`${event.duration} ${event.duration === 1 ? "month" : "months"}`}
                                onChange={(value) =>
                                  updateTrigger(event.id, "duration", value)
                                }
                              />
                            </div>
                            <div className="mt-2 grid gap-x-5 sm:grid-cols-2">
                              <RangeDial
                                id={`trigger-${event.id}-reach`}
                                label="Invitations per organizer"
                                value={event.reachMultiplier}
                                min={1}
                                max={8}
                                step={0.1}
                                output={multiplier(event.reachMultiplier)}
                                onChange={(value) =>
                                  updateTrigger(
                                    event.id,
                                    "reachMultiplier",
                                    value,
                                  )
                                }
                              />
                              <RangeDial
                                id={`trigger-${event.id}-action`}
                                label="Invitation → action rate"
                                value={event.actionMultiplier}
                                min={1}
                                max={4}
                                step={0.1}
                                output={multiplier(event.actionMultiplier)}
                                onChange={(value) =>
                                  updateTrigger(
                                    event.id,
                                    "actionMultiplier",
                                    value,
                                  )
                                }
                              />
                            </div>
                            <RangeDial
                              id={`trigger-${event.id}-training`}
                              label="Member → organizer training rate"
                              value={event.trainingMultiplier}
                              min={1}
                              max={5}
                              step={0.1}
                              output={multiplier(event.trainingMultiplier)}
                              onChange={(value) =>
                                updateTrigger(
                                  event.id,
                                  "trainingMultiplier",
                                  value,
                                )
                              }
                            />
                          </FieldSet>
                        </Card>
                      ))}
                    </div>

                    <div className="mt-5 grid items-center gap-x-8 gap-y-2 md:grid-cols-2">
                      <RangeDial
                        id="trigger-readiness"
                        label="Readiness to turn attention into action"
                        value={triggerReadiness}
                        min={0}
                        max={100}
                        step={5}
                        output={percent(triggerReadiness)}
                        onChange={setTriggerReadiness}
                      />
                      <Text size="caption" tone="muted">
                        Readiness scales action and organizer-training rates; it
                        does not increase reach. Raise it when local leaders,
                        clear actions, and follow-up are ready.
                      </Text>
                    </div>

                    {noTriggerEnd && (
                      <Text
                        size="sm"
                        className="mt-4 border-t-2 border-border-strong pt-3 font-bold"
                      >
                        Modeled effect by Sep ’27 versus the same assumptions
                        without a trigger: {signedCount(triggerLift)} active
                        people, {signedCount(triggerMemberLift)} members, and{" "}
                        {signedCount(triggerOrganizerLift)} organizers.
                      </Text>
                    )}
                  </>
                )}

                <Text
                  size="caption"
                  tone="muted"
                  className="mt-4 border-t border-border pt-3"
                >
                  Coral bands show the months when a trigger lifts the model.
                  This draws on Bill Moyer’s Movement Action Plan, Stage 4
                  (take-off). A trigger is a scenario assumption, not a
                  scheduled event or a prediction. MAP stages can overlap; the
                  model does not predict public opinion or policy wins. Read the{" "}
                  <a
                    className="font-bold underline decoration-primary underline-offset-2"
                    href="https://www.indybay.org/olduploads/movement_action_plan.pdf"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Movement Action Plan
                  </a>
                  .
                </Text>
              </section>
            </Card>
            <FieldLabel
              htmlFor="journey-month"
              className="mt-2 block text-xs text-muted-foreground"
            >
              Use the slider to choose a month
            </FieldLabel>
            <input
              id="journey-month"
              className="mt-2 h-2 w-full cursor-pointer accent-blue"
              type="range"
              min={0}
              max={12}
              step={1}
              value={selectedMonth}
              onChange={(event) =>
                setSelectedMonth(Number(event.currentTarget.value))
              }
            />
            <Text
              size="sm"
              className="mt-4 border-l-4 border-primary bg-background px-3 py-2"
            >
              {selected.activeTriggerNames.length > 0 ? (
                <>
                  <strong>{selected.activeTriggerNames.join(", ")}</strong> is
                  active: reach is {multiplier(selected.triggerReachMultiplier)}
                  × base invitations per organizer and invitation-to-action
                  conversion is {multiplier(selected.triggerActionMultiplier)}×
                  the base rate; organizer training is{" "}
                  {multiplier(selected.triggerTrainingMultiplier)}× its base
                  rate.
                </>
              ) : triggerEvents.length > 0 ? (
                "No trigger window is active this month. Coral bands show when each event’s temporary lift applies."
              ) : (
                "No trigger is modeled yet. Add a hypothetical event in the panel above to see how it changes the curve."
              )}
            </Text>
            <Text size="caption" tone="muted" className="mt-3">
              Trigger attention is temporary. If people return and become
              organizers, their work continues after the attention spike ends.
            </Text>
            <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
              <Metric
                label="Active people"
                value={shortCount(selected.participants)}
                detail={
                  chartMode === "monthly"
                    ? `${signedCount(selected.netNewParticipants)} this month`
                    : selected.date
                }
              />
              <Metric
                label="Members"
                value={shortCount(selected.members)}
                detail="People in an ongoing role"
              />
              <Metric
                label="Organizers"
                value={shortCount(selected.organizers)}
                detail="Trained and active in the model"
              />
            </div>
            <Accordion type="single" collapsible>
              <AccordionItem
                value="item"
                className="mt-4 border-t-2 border-border-strong pt-3"
              >
                <AccordionTrigger className="flex-none justify-start text-sm font-bold">
                  See this month’s activity details
                </AccordionTrigger>
                <AccordionContent>
                  <div className="mt-3 grid grid-cols-2 border-t border-border sm:grid-cols-4">
                    {[
                      ["Invitations", selected.invitations],
                      ["First actions", selected.actions],
                      ["Repeat participants", selected.repeats],
                      ["Follow-up gap", selected.followUpShortfall],
                      ["Members", selected.members],
                      ["New member roles", selected.newMembers],
                      ["New organizers", selected.newlyTrained],
                      ["Local circles", selected.circles],
                    ].map(([label, value]) => (
                      <div
                        className="border-b border-border px-2 py-3"
                        key={label}
                      >
                        <Text size="caption" tone="muted" className="font-bold">
                          {label}
                        </Text>
                        <Heading as="p" size="sm" className="mt-1 tabular-nums">
                          {count(Number(value))}
                        </Heading>
                      </div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
            <Text size="caption" tone="muted" className="mt-3">
              {chartMode === "cumulative"
                ? "The total view uses a logarithmic scale: equal vertical gaps mean 10× growth. "
                : "Monthly change is linear; below zero means the active group shrank. "}
              This is a scenario, not observed data or a forecast.
            </Text>
          </Card>

          <Text size="caption" tone="muted" className="mt-4">
            Capacity assumes local circles handle follow-up; no central
            direct-support staff are included.
          </Text>

          <Accordion type="single" collapsible>
            <AccordionItem
              value="item"
              className="mt-5 border-t-2 border-border-strong pt-3"
            >
              <AccordionTrigger className="flex-none justify-start text-sm font-bold">
                See Q3 activity totals
              </AccordionTrigger>
              <AccordionContent>
                <div className="mt-3 grid grid-cols-2 border-t border-border sm:grid-cols-3">
                  {[
                    ["Invitations", finalQuarter.invitations],
                    ["First actions", finalQuarter.actions],
                    ["Repeat participants", finalQuarter.repeats],
                    ["Follow-up gap", finalQuarter.followUpShortfall],
                    ["New member roles", finalQuarter.newMembers],
                    ["New organizers", finalQuarter.newlyTrained],
                  ].map(([label, value]) => (
                    <div className="border-b border-border p-3" key={label}>
                      <Text size="caption" tone="muted" className="font-bold">
                        {label}
                      </Text>
                      <Heading as="p" size="sm" className="mt-1 tabular-nums">
                        {shortCount(Number(value))}
                      </Heading>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <Accordion type="single" collapsible>
            <AccordionItem
              value="item"
              className="mt-6 border-2 border-border-strong bg-card data-[state=open]:shadow-hard data-[state=open]:shadow-yellow"
            >
              <AccordionTrigger className="p-4 sm:px-5 [&>svg]:text-blue">
                <Heading as="span" size="sm">
                  Adjust the growth dials
                </Heading>
              </AccordionTrigger>
              <AccordionContent>
                <div className="border-t-2 border-border-strong px-4 py-5 sm:px-5">
                  <div className="mb-5 flex flex-wrap items-center gap-2">
                    <ToggleGroup
                      type="single"
                      variant="chip"
                      aria-label="Scenario"
                      value={preset}
                      onValueChange={(value) =>
                        value && choosePreset(value as GrowthPreset)
                      }
                    >
                      {(Object.keys(growthPresets) as GrowthPreset[]).map(
                        (key) => (
                          <ToggleGroupItem key={key} value={key}>
                            {presetLabels[key]}
                          </ToggleGroupItem>
                        ),
                      )}
                    </ToggleGroup>
                    {preset === "custom" && (
                      <Text
                        as="span"
                        size="caption"
                        tone="muted"
                        className="p-2 font-bold"
                      >
                        Your assumptions
                      </Text>
                    )}
                  </div>

                  <div className="grid gap-x-8 gap-y-7 md:grid-cols-2 lg:grid-cols-3">
                    <FieldSet className="gap-0">
                      <FieldLegend className="mb-1">
                        Invite & return
                      </FieldLegend>
                      <RangeDial
                        label="Invitations per organizer / quarter"
                        value={assumptions.invitationsPerOrganizer}
                        min={5}
                        max={10_000}
                        step={5}
                        output={count(assumptions.invitationsPerOrganizer)}
                        onChange={(value) =>
                          update("invitationsPerOrganizer", value)
                        }
                      />
                      <RangeDial
                        label="Invitation → first action"
                        value={assumptions.invitationToAction}
                        min={1}
                        max={50}
                        step={1}
                        output={percent(assumptions.invitationToAction)}
                        onChange={(value) =>
                          update("invitationToAction", value)
                        }
                      />
                      <RangeDial
                        label="First action → repeat within 90 days"
                        value={assumptions.actionToRepeat}
                        min={1}
                        max={100}
                        step={1}
                        output={percent(assumptions.actionToRepeat)}
                        onChange={(value) => update("actionToRepeat", value)}
                      />
                    </FieldSet>

                    <FieldSet className="gap-0">
                      <FieldLegend className="mb-1">
                        Recruit & train
                      </FieldLegend>
                      <RangeDial
                        label="Repeat person → ongoing member role"
                        value={assumptions.repeatToMember}
                        min={1}
                        max={100}
                        step={1}
                        output={percent(assumptions.repeatToMember)}
                        onChange={(value) => update("repeatToMember", value)}
                      />
                      <RangeDial
                        label="Eligible members → organizer each quarter"
                        value={assumptions.memberToOrganizer}
                        min={1}
                        max={100}
                        step={0.5}
                        output={percent(assumptions.memberToOrganizer)}
                        onChange={(value) => update("memberToOrganizer", value)}
                      />
                      <RangeDial
                        label="Active participants retained each year"
                        value={assumptions.participantRetention}
                        min={20}
                        max={99}
                        step={1}
                        output={percent(assumptions.participantRetention)}
                        onChange={(value) =>
                          update("participantRetention", value)
                        }
                      />
                      <RangeDial
                        label="Organizers retained each year"
                        value={assumptions.organizerRetention}
                        min={20}
                        max={99}
                        step={1}
                        output={percent(assumptions.organizerRetention)}
                        onChange={(value) =>
                          update("organizerRetention", value)
                        }
                      />
                    </FieldSet>

                    <FieldSet className="gap-0">
                      <FieldLegend className="mb-1">
                        Starting size & capacity
                      </FieldLegend>
                      <CountDial
                        label="Active participants at start"
                        value={assumptions.startingPeople}
                        min={1}
                        max={100_000}
                        onChange={(value) => update("startingPeople", value)}
                      />
                      <CountDial
                        label="Trained organizers at start"
                        value={assumptions.startingOrganizers}
                        min={0}
                        max={10_000}
                        onChange={(value) =>
                          update("startingOrganizers", value)
                        }
                      />
                      <CountDial
                        label="Members with an ongoing role"
                        value={assumptions.startingMembers}
                        min={0}
                        max={100_000}
                        onChange={(value) => update("startingMembers", value)}
                      />
                      <RangeDial
                        label="Repeat participants per circle"
                        value={assumptions.peoplePerCircle}
                        min={20}
                        max={40}
                        step={1}
                        output={count(assumptions.peoplePerCircle)}
                        onChange={(value) => update("peoplePerCircle", value)}
                      />
                    </FieldSet>
                  </div>

                  <Text
                    size="caption"
                    tone="muted"
                    className="mt-5 max-w-3xl border-l-4 border-yellow pl-3"
                  >
                    The goal case is intentionally demanding: 500 invitations
                    per organizer each quarter, 15.5% of eligible members
                    becoming organizers each quarter, and 40 repeat participants
                    per circle. Replace these assumptions with observed cohort
                    rates as they become available.
                  </Text>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <Text size="caption" tone="muted" className="mt-4 max-w-4xl">
            <strong>Active participant:</strong> a distinct person completing at
            least two meaningful campaign actions in a rolling 12 months. A
            sign-up, impression, or RSVP by itself does not count. Starting
            counts and every conversion rate here are unverified assumptions.
          </Text>
        </Container>
      </Section>
      {children}
    </main>
  );
}
