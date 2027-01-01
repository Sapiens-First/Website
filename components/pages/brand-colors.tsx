"use client";

import { Dices, RotateCcw } from "lucide-react";
import { useState, type CSSProperties, type PointerEvent } from "react";
import { tones } from "@/components/pages/brand-boards";
import { CopyButton } from "@/components/pages/brand-client";
import { Flame } from "@/components/pages/brand-photos";
import { useStage } from "@/components/pages/brand-stage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  colorRoles,
  contrast,
  editions,
  fromHsv,
  lookSearch,
  palettes,
  sameColors,
  surprise,
  textOn,
  toHsv,
  type ColorRole,
  type Hsv,
} from "@/lib/brand-options";
import { cn } from "@/lib/cn";
import styles from "./brand.module.css";

const sliders = [
  ["Hue", 360],
  ["Strength", 1],
  ["Brightness", 1],
] as const;

export function PaletteButtons() {
  const { look, setColors } = useStage();
  return (
    <div role="group" aria-label="Palettes" className="grid grid-cols-2 gap-2">
      {palettes.map(({ name, colors }) => (
        <button
          key={name}
          type="button"
          aria-pressed={sameColors(look.colors, colors)}
          onClick={() => setColors(colors)}
          className={cn(styles.swatch, "p-1.5 text-sm font-bold")}
        >
          <span className="mb-1 flex h-8" aria-hidden="true">
            {colorRoles.map(({ id }) => (
              <span
                key={id}
                className="flex-1"
                style={{ background: colors[id] }}
              />
            ))}
          </span>
          {name}
        </button>
      ))}
    </div>
  );
}

export function ColorStudio({ compact = false }: { compact?: boolean }) {
  const { look, setColors } = useStage();
  const { colors, edition } = look;
  const [role, setRole] = useState<ColorRole>("lead");
  const [held, setHeld] = useState<{ hex: string; hsv: Hsv }>();
  const [typed, setTyped] = useState<string>();
  const hex = colors[role];
  const hsv = held?.hex === hex ? held.hsv : toHsv(hex);
  const words = textOn(hex, colors);
  const readable = contrast(hex, words);

  function pick(next: Hsv) {
    const color = fromHsv(next);
    setHeld({ hex: color, hsv: next });
    setTyped(undefined);
    setColors({ ...colors, [role]: color });
  }

  function onWheel(event: PointerEvent<HTMLDivElement>) {
    if (event.type === "pointermove" && !event.buttons) return;
    if (event.type === "pointerdown")
      event.currentTarget.setPointerCapture(event.pointerId);
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    pick([
      ((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360,
      Math.min(1, Math.hypot(x, y) * 2),
      Math.max(hsv[2], 0.15),
    ]);
  }

  const ends = [
    "linear-gradient(90deg, red, yellow, lime, aqua, blue, magenta, red)",
    `linear-gradient(90deg, ${fromHsv([hsv[0], 0, hsv[2]])}, ${fromHsv([hsv[0], 1, hsv[2]])})`,
    `linear-gradient(90deg, black, ${fromHsv([hsv[0], hsv[1], 1])})`,
  ];

  return (
    <div className={cn("grid gap-6", !compact && "lg:grid-cols-3 lg:gap-12")}>
      <div
        role="group"
        aria-label="Which color"
        className={cn(
          "grid content-start gap-2",
          compact ? "grid-cols-3" : "grid-cols-2 lg:grid-cols-1",
        )}
      >
        {colorRoles.map(({ id, name }) => (
          <button
            key={id}
            type="button"
            aria-pressed={role === id}
            onClick={() => {
              setRole(id);
              setTyped(undefined);
            }}
            className={cn(styles.swatch, "flex items-stretch")}
          >
            <span
              className={cn(
                "flex-1 border-2 border-border-strong",
                compact ? "p-2 text-sm" : "px-4 py-2.5 text-base",
              )}
              style={{
                background: colors[id],
                color: textOn(colors[id], colors),
              }}
            >
              <strong className="block">{name}</strong>
            </span>
          </button>
        ))}
      </div>

      <div className="grid justify-items-center gap-5">
        <div
          className={styles.wheel}
          onPointerDown={onWheel}
          onPointerMove={onWheel}
        >
          {colorRoles.map(({ id }) => {
            const [hue, strength] = id === role ? hsv : toHsv(colors[id]);
            const angle = (hue * Math.PI) / 180;
            return (
              <span
                key={id}
                className={styles.pin}
                data-active={id === role ? "" : undefined}
                style={{
                  left: `${50 + Math.sin(angle) * strength * 50}%`,
                  top: `${50 - Math.cos(angle) * strength * 50}%`,
                  background: colors[id],
                }}
              />
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {sliders.map(([name, max], index) => (
          <label key={name} className="text-sm font-bold">
            {name}
            <input
              type="range"
              min={0}
              max={max}
              step={max / 360}
              value={hsv[index]}
              onChange={(event) =>
                pick(
                  hsv.map((value, position) =>
                    position === index ? Number(event.target.value) : value,
                  ) as unknown as Hsv,
                )
              }
              className={cn(styles.slider, "mt-1 block")}
              style={{ "--track": ends[index] } as CSSProperties}
            />
          </label>
        ))}
        <label className="text-sm font-bold">
          Color code
          <Input
            value={typed ?? hex}
            spellCheck={false}
            className="mt-1"
            onChange={(event) => {
              const value = event.target.value.trim().toUpperCase();
              setTyped(value);
              const code = value.replace(/^#?/, "#");
              if (/^#[0-9A-F]{6}$/.test(code))
                setColors({ ...colors, [role]: code });
            }}
            onBlur={() => setTyped(undefined)}
          />
        </label>
        {role === "logo" ? (
          <p className="flex border-2 border-border-strong">
            {(["paper", "lead", "highlight", "fight", "dark"] as const).map(
              (ground) => (
                <span
                  key={ground}
                  className={cn(
                    tones[ground],
                    "grid flex-1 place-items-center py-2",
                  )}
                >
                  <Flame className="size-8" />
                </span>
              ),
            )}
          </p>
        ) : (
          <p
            className="border-2 border-border-strong px-3 py-2 text-base font-bold"
            style={{ background: hex, color: words }}
            aria-live="polite"
          >
            {readable >= 4.5 ? "Easy to read" : "Big words only"}
          </p>
        )}
      </div>

      <div className={cn("grid gap-4", !compact && "lg:col-span-3")}>
        {compact && <PaletteButtons />}
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            className="min-h-11 bg-card"
            onClick={() =>
              setColors({ ...surprise(Math.random), logo: colors.logo })
            }
          >
            <Dices aria-hidden="true" />
            Surprise me
          </Button>
          <Button
            size="sm"
            className="min-h-11 bg-card"
            onClick={() => setColors(editions[edition].colors)}
          >
            <RotateCcw aria-hidden="true" />
            Start over
          </Button>
          <CopyButton
            text={() => `${window.location.origin}/brand${lookSearch(look)}`}
            label="Copy link to these colors"
            className="min-h-11 bg-card"
          />
        </div>
      </div>
    </div>
  );
}
