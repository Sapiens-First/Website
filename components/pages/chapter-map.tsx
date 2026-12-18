import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/shared/text";
import { localChapters } from "@/lib/site";
import { cn } from "@/lib/cn";
import styles from "./chapter-map.module.css";

const chapterMarker = {
  sacramento: "bg-yellow",
  "bay-area": "bg-blue",
  "los-angeles": "bg-coral",
} as const;

export function ChapterMap({ className }: { className?: string }) {
  return (
    <div className={cn("w-full sm:pl-20", className)}>
      <div
        className={cn(styles.map, "relative aspect-[915.4/576.4]")}
        role="img"
        aria-label="Map of the United States with Sapiens First chapters in Sacramento, the Bay Area, and Los Angeles"
      >
        {localChapters.map((chapter) => (
          <span
            key={chapter.id}
            aria-hidden="true"
            className="absolute z-1 flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
            style={{ left: `${chapter.x}%`, top: `${chapter.y}%` }}
          >
            <span
              className={cn(
                "size-2.5 rounded-full border-2 border-border-strong sm:size-3.5",
                chapterMarker[chapter.id],
              )}
            />
            <Badge
              tone="outline"
              className={cn(
                "absolute top-1/2 -translate-y-1/2 px-2 py-1 tracking-normal whitespace-nowrap shadow-hard-sm max-sm:hidden",
                chapter.side === "left" ? "right-full mr-1" : "left-full ml-1",
              )}
            >
              {chapter.name}
            </Badge>
          </span>
        ))}
      </div>
      <ul
        aria-hidden="true"
        className="mt-4 flex flex-wrap gap-x-5 gap-y-2 sm:hidden"
      >
        {localChapters.map((chapter) => (
          <li key={chapter.id} className="flex items-center gap-2">
            <span
              className={cn(
                "size-3 rounded-full border-2 border-border-strong",
                chapterMarker[chapter.id],
              )}
            />
            <Text as="span" size="sm">
              {chapter.name}
            </Text>
          </li>
        ))}
      </ul>
    </div>
  );
}
