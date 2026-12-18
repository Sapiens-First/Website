import { Badge } from "@/components/ui/badge";
import { localChapters } from "@/lib/site";
import { cn } from "@/lib/cn";
import styles from "./chapter-map.module.css";

export const chapterMarker = {
  sacramento: "bg-yellow",
  "bay-area": "bg-blue",
  "los-angeles": "bg-coral",
} as const;

export function ChapterMap({ className }: { className?: string }) {
  return (
    <div
      className={cn("mx-auto w-60 sm:w-full sm:max-w-xl sm:px-28", className)}
    >
      <div
        className={cn(styles.map, "relative aspect-[85.42/143.5]")}
        role="group"
        aria-label="Map of California chapters: Sacramento, Bay Area, and Los Angeles"
      >
        {localChapters.map((chapter) => (
          <a
            key={chapter.id}
            href={`#${chapter.id}`}
            aria-label={chapter.name}
            className="group absolute z-1 flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
            style={{ left: `${chapter.x}%`, top: `${chapter.y}%` }}
          >
            <span
              aria-hidden="true"
              className={cn(
                "size-3.5 rounded-full border-2 border-border-strong motion-safe:transition-transform motion-safe:group-hover:scale-125 motion-safe:group-focus-visible:scale-125",
                chapterMarker[chapter.id],
              )}
            />
            <Badge
              tone="outline"
              className={cn(
                "absolute top-1/2 hidden -translate-y-1/2 shadow-hard-sm sm:inline-block",
                chapter.side === "left" ? "right-full mr-1" : "left-full ml-1",
              )}
            >
              {chapter.name}
            </Badge>
          </a>
        ))}
      </div>
    </div>
  );
}
