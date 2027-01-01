"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { useStage } from "@/components/pages/brand-stage";
import { editions } from "@/lib/brand-options";
import { cn } from "@/lib/cn";
import styles from "./brand.module.css";

type Word = { text: string; mark: boolean; starts?: boolean };
type Line = { words: readonly Word[]; size: number };
type Layout = { lines: readonly Line[]; gap: number; height: number };
type Build = "even" | "wall";

const markPad = 0.1;
const sample = 100;

export function parseHeadline(text: string): Word[] {
  let mark = false;
  return text
    .split(" ")
    .filter(Boolean)
    .map((raw) => {
      const starts = raw.startsWith("|");
      const word = starts ? raw.slice(1) : raw;
      if (word.startsWith("[")) mark = true;
      const found = { text: word.replace(/[[\]]/g, ""), mark, starts };
      if (word.endsWith("]")) mark = false;
      return found;
    });
}

function segments(words: readonly Word[]) {
  const runs: { text: string; mark: boolean }[] = [];
  for (const word of words) {
    const last = runs.at(-1);
    if (last?.mark === word.mark) last.text += ` ${word.text}`;
    else runs.push({ text: word.text, mark: word.mark });
  }
  return runs;
}

export function layoutHeadline({
  words,
  widths,
  space,
  cap,
  width,
  height,
  build,
}: {
  words: readonly Word[];
  widths: readonly number[];
  space: number;
  cap: number;
  width: number;
  height: number;
  build: Build;
}): Layout {
  let best: Layout = { lines: [], gap: 0, height: 0 };
  let bestScore = -Infinity;
  const splits = 2 ** (words.length - 1);
  const forced = words.reduce(
    (bits, word, index) => (word.starts ? bits | (1 << (index - 1)) : bits),
    0,
  );
  for (let split = 0; split < splits; split++) {
    if (forced && split !== forced) continue;
    const rows: number[][] = [[0]];
    for (let index = 1; index < words.length; index++) {
      if (split & (1 << (index - 1))) rows.push([index]);
      else rows[rows.length - 1].push(index);
    }
    const ems = rows.map(
      (row) =>
        row.reduce((sum, index) => sum + widths[index], 0) +
        space * (row.length - 1) +
        2 *
          markPad *
          segments(row.map((index) => words[index])).filter((run) => run.mark)
            .length,
    );
    const talls = rows.map(
      (row) => cap + (row.some((index) => words[index].mark) ? 2 * markPad : 0),
    );
    const even = width / Math.max(...ems);
    const sizes = ems.map((em) => (build === "wall" ? width / em : even));
    const gap = Math.max(...sizes.map((size) => Math.min(size, even * 1.4)));
    const total =
      sizes.reduce((sum, size, index) => sum + size * talls[index], 0) +
      gap * 0.13 * (rows.length - 1);
    const scale = Math.min(1, height / total);
    const filled =
      (sizes.reduce(
        (sum, size, index) => sum + size * size * ems[index] * talls[index],
        0,
      ) *
        scale *
        scale) /
      (width * height);
    const spread = Math.max(...sizes) / Math.min(...sizes);
    const broken = rows.filter(
      (row, index) => index > 0 && words[row[0]].mark && words[row[0] - 1].mark,
    ).length;
    const mixed = rows.filter(
      (row) =>
        rows.length > 1 &&
        row.length > 2 &&
        row.some((index) => words[index].mark) &&
        row.some((index) => !words[index].mark),
    ).length;
    const stubs = rows.filter(
      (row) =>
        rows.length > 1 &&
        row.reduce((sum, index) => sum + words[index].text.length, 0) < 3,
    ).length;
    const score =
      filled -
      0.16 * broken -
      0.12 * stubs -
      0.1 * mixed -
      0.1 * Math.max(0, spread - 1.9);
    if (score <= bestScore) continue;
    bestScore = score;
    best = {
      lines: rows.map((row, index) => ({
        words: row.map((word) => words[word]),
        size: sizes[index] * scale,
      })),
      gap: gap * 0.13 * scale,
      height: total * scale,
    };
  }
  return best;
}

function measure(box: HTMLElement, words: readonly Word[]) {
  const probe = document.createElement("span");
  probe.className = styles.probe;
  probe.ariaHidden = "true";
  const spans = [...words.map((word) => word.text), "H H", "HH"].map((text) => {
    const span = document.createElement("span");
    span.textContent = text;
    probe.append(span);
    return span;
  });
  box.append(probe);
  const widths = spans.map(
    (span) => span.getBoundingClientRect().width / sample,
  );
  probe.remove();
  const [spaced, tight] = widths.splice(-2);
  return { widths, space: spaced - tight };
}

export function Headline({
  text,
  as: Tag = "p",
  build = "even",
  hug,
  max,
  stencil = false,
  className,
}: {
  text: string;
  as?: "p" | "span" | "h2" | "dt";
  build?: Build;
  hug?: number;
  max?: number;
  stencil?: boolean;
  className?: string;
}) {
  const { edition } = useStage().look;
  const { cap, room } = editions[edition];
  const box = useRef<HTMLElement>(null);
  const [layout, setLayout] = useState<Layout>();
  const [hugs, setHugs] = useState(false);

  useLayoutEffect(() => {
    const element = box.current;
    if (!element) return;
    const words = parseHeadline(text);
    const fit = () => {
      const width = element.clientWidth;
      const ratio = Number(getComputedStyle(element).getPropertyValue("--hug"));
      setHugs(ratio > 0);
      const height = ratio > 0 ? width * ratio : element.clientHeight;
      if (!width || !height) return;
      const full = layoutHeadline({
        ...measure(element, words),
        words,
        cap,
        width,
        height,
        build: edition === "old" ? "even" : build,
      });
      const unit = parseFloat(getComputedStyle(element).fontSize);
      const largest = Math.max(...full.lines.map((line) => line.size));
      const scale = Math.min(room, max ? (max * unit) / largest : room);
      setLayout({
        lines: full.lines.map((line) => ({ ...line, size: line.size * scale })),
        gap: full.gap * scale,
        height: full.height * scale,
      });
    };
    const observer = new ResizeObserver(fit);
    observer.observe(element);
    document.fonts.addEventListener("loadingdone", fit);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", fit);
    };
  }, [text, edition, cap, room, build, max, stencil]);

  return (
    <Tag
      ref={box as never}
      className={cn(
        styles.face,
        styles.fill,
        stencil && styles.stencil,
        hug === 0 ? styles.stretch : hug && styles.hugs,
        className,
      )}
      style={
        {
          "--hug": hug || undefined,
          height: hugs ? layout?.height : undefined,
        } as CSSProperties
      }
    >
      <span
        className={styles.lines}
        style={{ gap: layout?.gap, visibility: layout ? undefined : "hidden" }}
      >
        {(
          layout?.lines ?? [{ words: parseHeadline(text), size: undefined }]
        ).map((line, index) => (
          <span
            key={index}
            className={styles.fillLine}
            style={{ fontSize: line.size }}
          >
            {segments(line.words).flatMap((part, position) => [
              position > 0 && " ",
              part.mark ? (
                <span key={position} className={styles.mark}>
                  {part.text}
                </span>
              ) : (
                part.text
              ),
            ])}{" "}
          </span>
        ))}
      </span>
    </Tag>
  );
}
