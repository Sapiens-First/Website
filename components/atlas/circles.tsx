"use client";

import { useEffect, useRef, useState } from "react";
import {
  ancestors,
  circlesOf,
  countInside,
  nodeHref,
  rolesOf,
  type PackedNode,
} from "@/lib/atlas/circles";
import { plural } from "@/lib/atlas/model";
import { Badge } from "@/components/ui/badge";
import { Marker, RowLink, SeeAllList } from "@/components/atlas/option-search";
import { Eyebrow, Text } from "@/components/shared/text";

type Viewport = { x: number; y: number; width: number };
type Font = "--font-dm-sans" | "--font-barlow-condensed";
type Label = { lines: string[]; size: number };

const LINE_HEIGHT = 1.1;
const ZOOM_MS = 380;
const MIN_VIEW = 200;

const textWidths = new Map<string, number>();
let canvas: CanvasRenderingContext2D | null = null;

function textWidth(text: string, size: number, font: Font) {
  const key = `${font} ${size} ${text}`;
  const known = textWidths.get(key);
  if (known !== undefined) return known;
  canvas ??= document.createElement("canvas").getContext("2d");
  if (!canvas) return Infinity;
  const family = getComputedStyle(document.documentElement).getPropertyValue(
    font,
  );
  canvas.font = `700 ${size}px ${family}`;
  const { width } = canvas.measureText(text);
  textWidths.set(key, width);
  return width;
}

function wrap(text: string, size: number, font: Font, maxWidth: number) {
  const lines: string[] = [];
  for (const word of text.split(/\s+/)) {
    const joined = lines.length ? `${lines.at(-1)} ${word}` : word;
    if (textWidth(joined, size, font) <= maxWidth) lines.splice(-1, 1, joined);
    else if (textWidth(word, size, font) <= maxWidth) lines.push(word);
    else return null;
  }
  return lines;
}

function fitLabel(
  text: string,
  font: Font,
  sizes: number[],
  maxWidth: number,
  maxHeight: number,
): Label | null {
  for (const size of sizes) {
    const lines = wrap(text, size, font, maxWidth);
    if (lines && lines.length * size * LINE_HEIGHT <= maxHeight)
      return { lines, size };
  }
  return null;
}

function roleLabel(node: PackedNode, r: number) {
  return fitLabel(
    node.row.name,
    "--font-dm-sans",
    [14, 13, 12, 11],
    r * 1.8,
    r * 1.5,
  );
}

function circleLabel(node: PackedNode, r: number) {
  return fitLabel(
    node.row.name.toUpperCase(),
    "--font-barlow-condensed",
    [18, 16, 14, 13, 12],
    r * 1.7,
    r * 1.3 - 16,
  );
}

function LabelLines({ label, x, y }: { label: Label; x: number; y: number }) {
  return label.lines.map((line, index) => (
    <tspan
      key={index}
      x={x}
      y={y + (index - (label.lines.length - 1) / 2) * label.size * LINE_HEIGHT}
    >
      {line}
    </tspan>
  ));
}

function circleStyle(node: PackedNode, focus: PackedNode) {
  const line = (alpha: number) =>
    `color-mix(in srgb, var(--color-foreground) ${alpha}%, transparent)`;
  const tint = (alpha: number) =>
    `color-mix(in srgb, ${node.hue} ${alpha}%, var(--color-background))`;
  if (node.depth > 0 && node === focus)
    return { fill: tint(4), stroke: line(22) };
  if (node.parent === focus)
    return node.row.type === "Role"
      ? { fill: "var(--color-card)", stroke: line(28) }
      : { fill: tint(10), stroke: line(38) };
  return { fill: "none", stroke: line(14) };
}

function isDrawn(node: PackedNode, focus: PackedNode) {
  return (
    node.depth <= focus.depth ||
    node.parent === focus ||
    (node.parent?.parent === focus && node.row.type === "Circle")
  );
}

export function Circles({
  root,
  nodes,
  selected,
}: {
  root: PackedNode;
  nodes: ReadonlyMap<string, PackedNode>;
  selected: PackedNode | undefined;
}) {
  const current = selected ?? root;
  const focus =
    current.row.type === "Role" ? (current.parent ?? root) : current;
  const chartRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<Viewport | null>(null);
  const [size, setSize] = useState(0);
  const [view, setView] = useState<Viewport | null>(null);
  const [tip, setTip] = useState<PackedNode | null>(null);

  useEffect(() => {
    const element = chartRef.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setSize(element.clientWidth));
    let active = true;
    document.fonts.ready.then(() => {
      if (active) observer.observe(element);
    });
    return () => {
      active = false;
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const target = {
      x: focus.x,
      y: focus.y,
      width: Math.max(focus.r * 2.08, MIN_VIEW),
    };
    const from = viewRef.current;
    let frame = 0;
    let started = 0;
    const show = (next: Viewport) => {
      viewRef.current = next;
      setView(next);
    };
    const step = (now: number) => {
      started ||= now;
      const t = Math.min(1, (now - started) / ZOOM_MS);
      const eased = 1 - (1 - t) ** 4;
      show(
        from
          ? {
              x: from.x + (target.x - from.x) * eased,
              y: from.y + (target.y - from.y) * eased,
              width: from.width * (target.width / from.width) ** eased,
            }
          : target,
      );
      if (t < 1) frame = requestAnimationFrame(step);
    };
    if (!from || matchMedia("(prefers-reduced-motion: reduce)").matches)
      show(target);
    else frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [focus]);

  const scale = view ? size / view.width : 0;
  const project = (node: PackedNode) => ({
    x: view ? (node.x - view.x) * scale + size / 2 : 0,
    y: view ? (node.y - view.y) * scale + size / 2 : 0,
    r: node.r * scale,
  });

  const labels = new Map<PackedNode, Label>();
  if (scale > 0)
    for (const node of focus.children) {
      const { r } = project(node);
      const label =
        node.row.type === "Role" ? roleLabel(node, r) : circleLabel(node, r);
      if (label) labels.set(node, label);
    }
  const roles = rolesOf(focus);
  const rolesFit = roles.every((role) => labels.has(role));
  if (!rolesFit) roles.forEach((role) => labels.delete(role));

  const trail = [...ancestors(current), current];
  const tipPoint = tip?.parent === focus ? project(tip) : null;

  return (
    <div className="min-w-0 flex-1">
      <nav aria-label="Circle hierarchy">
        <Text
          as="div"
          size="caption"
          tone="muted"
          className="flex min-h-6 flex-wrap items-center gap-1.5 font-bold"
        >
          {trail.map((node) => {
            const label = node === root ? "All circles" : node.row.name;
            return (
              <span
                key={node.row.id}
                className="inline-flex items-center gap-1.5"
              >
                {node !== root && (
                  <span aria-hidden="true" className="opacity-50">
                    ›
                  </span>
                )}
                {node === current ? (
                  <span
                    id={
                      node === focus && node !== root
                        ? `atlas-node-${node.row.id}`
                        : undefined
                    }
                    tabIndex={node === focus && node !== root ? -1 : undefined}
                    aria-current="page"
                  >
                    {label}
                  </span>
                ) : (
                  <a
                    href={nodeHref(node)}
                    className="inline-flex min-h-11 items-center underline decoration-border underline-offset-3 hover:text-emphasis"
                  >
                    {label}
                  </a>
                )}
              </span>
            );
          })}
        </Text>
      </nav>
      <div
        ref={chartRef}
        className="relative mx-auto mt-2 aspect-square w-full overflow-hidden lg:max-w-xl"
      >
        {scale > 0 && (
          <svg
            viewBox={`0 0 ${size} ${size}`}
            role="group"
            aria-label={`${root.row.name}: nested circles`}
            className="block size-full touch-manipulation"
            onClick={(event) => {
              if (event.target === event.currentTarget && focus.parent)
                window.location.hash = nodeHref(focus.parent);
            }}
          >
            {[root, ...nodes.values()]
              .filter((node) => isDrawn(node, focus))
              .sort((a, b) => a.depth - b.depth)
              .map((node) => {
                const { x, y, r } = project(node);
                const style = circleStyle(node, focus);
                if (node.parent !== focus)
                  return (
                    <circle
                      key={node.row.id}
                      cx={x}
                      cy={y}
                      r={r}
                      {...style}
                      aria-hidden="true"
                      className="pointer-events-none"
                    />
                  );
                const isRole = node.row.type === "Role";
                const isSelected = node === current;
                const label = labels.get(node);
                return (
                  <g key={node.row.id}>
                    <a
                      id={`atlas-node-${node.row.id}`}
                      href={nodeHref(node)}
                      aria-label={`${node.row.type}: ${node.row.name}, in ${focus.row.name}, ${isRole ? "view responsibilities" : "explore circle"}`}
                      aria-current={isSelected ? "true" : undefined}
                      className="group cursor-pointer focus:outline-none"
                      onMouseEnter={() => setTip(label ? null : node)}
                      onMouseLeave={() => setTip(null)}
                      onFocus={() => setTip(label ? null : node)}
                      onBlur={() => setTip(null)}
                    >
                      <circle
                        cx={x}
                        cy={y}
                        r={Math.max(r, 22)}
                        fill="transparent"
                      />
                      <circle
                        cx={x}
                        cy={y}
                        r={r}
                        fill={isSelected ? "var(--color-muted)" : style.fill}
                        stroke={
                          isSelected ? "var(--color-emphasis)" : style.stroke
                        }
                        className="group-hover:stroke-muted-foreground"
                      />
                      <circle
                        cx={x}
                        cy={y}
                        r={r + 3}
                        fill="none"
                        stroke="var(--color-emphasis)"
                        strokeWidth={2}
                        className="pointer-events-none opacity-0 group-focus-visible:opacity-100"
                      />
                    </a>
                    {label &&
                      (isRole ? (
                        <text
                          className="pointer-events-none fill-foreground font-body font-bold"
                          fontSize={label.size}
                          textAnchor="middle"
                        >
                          <LabelLines label={label} x={x} y={y} />
                        </text>
                      ) : (
                        <text
                          className="pointer-events-none fill-foreground font-display font-bold"
                          fontSize={label.size}
                          textAnchor="middle"
                          stroke="var(--color-background)"
                          strokeWidth={4}
                          paintOrder="stroke"
                        >
                          <LabelLines label={label} x={x} y={y - 8} />
                          <tspan
                            x={x}
                            y={
                              y +
                              ((label.lines.length - 1) / 2) *
                                label.size *
                                LINE_HEIGHT +
                              16
                            }
                            fontSize={12}
                            className="fill-muted-foreground font-normal"
                          >
                            {plural(countInside(node, "Role"), "role")}
                          </tspan>
                        </text>
                      ))}
                  </g>
                );
              })}
          </svg>
        )}
        {tip && tipPoint && (
          <Badge
            tone="inverse"
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-full"
            style={{ left: tipPoint.x, top: tipPoint.y - tipPoint.r - 8 }}
          >
            {tip.row.name}
          </Badge>
        )}
      </div>
      {focus.children.length > 0 && (
        <div className="mt-4.5 border-t border-border pt-3.5">
          <Eyebrow tone="muted">
            Inside {focus.row.name} ({focus.children.length})
          </Eyebrow>
          <SeeAllList
            key={focus.row.id}
            items={focus.children}
            noun={circlesOf(focus).length ? "item" : "role"}
            itemKey={(child) => child.row.id}
            listClassName="mt-2"
            forceOpen={focus.children.slice(5).includes(current)}
            renderItem={(child) => (
              <RowLink
                href={nodeHref(child)}
                aria-current={child === current ? "true" : undefined}
              >
                {child.row.type === "Circle" && <Marker color={child.hue} />}
                {child.row.name}
                {child.row.type === "Circle" ? (
                  <Text
                    as="span"
                    size="caption"
                    tone="muted"
                    className="ml-auto"
                  >
                    {plural(countInside(child, "Role"), "role")}
                  </Text>
                ) : (
                  <Text
                    as="span"
                    size="caption"
                    tone="muted"
                    className="ml-auto"
                    aria-hidden="true"
                  >
                    ›
                  </Text>
                )}
              </RowLink>
            )}
          />
        </div>
      )}
      <p className="sr-only" role="status" aria-live="polite">
        {current === root
          ? "Showing all circles"
          : current === focus
            ? `Showing ${focus.row.name}: ${plural(circlesOf(focus).length, "circle")}, ${plural(roles.length, "role")}`
            : `${current.row.name} selected, in ${focus.row.name}`}
      </p>
      <Text size="caption" tone="muted" className="mt-2">
        {rolesFit ? "" : "Names are in the list below. "}
        Sizes show containment, not importance.
      </Text>
    </div>
  );
}
