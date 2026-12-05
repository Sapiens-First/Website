export function plural(count: number, word: string) {
  const label =
    count === 1
      ? word
      : word.endsWith("y")
        ? `${word.slice(0, -1)}ies`
        : word.endsWith("ch")
          ? `${word}es`
          : `${word}s`;
  return `${count} ${label}`;
}

export function lines(value: string) {
  return value
    .split(/\n|;\s*/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export const searchBox =
  "relative min-w-0 max-w-95 flex-[1_1_13.75rem] max-sm:sticky max-sm:top-15 max-sm:z-20 max-sm:-mx-4 max-sm:mb-5 max-sm:max-w-none max-sm:border-b max-sm:border-line max-sm:bg-background max-sm:px-4 max-sm:py-2.5";

export const marker = "inline-block size-2.5 flex-none rounded-xs";
export const rowList = "m-0 list-none border-t border-rule p-0";
export const rowLink =
  "flex min-h-11 items-center gap-2.5 border-b border-rule px-1 text-base no-underline hover:text-coral-dark aria-[current=true]:border-l-3 aria-[current=true]:border-l-coral aria-[current=true]:pl-3 aria-[current=true]:font-bold";
export const rowCount = "ml-auto text-xs text-muted-foreground";
export const fillLabel =
  "ml-auto text-xs font-bold tracking-wide text-muted-foreground uppercase data-[fill=filled]:text-ink data-[fill=open]:text-coral-dark";
export const selectedName =
  "aria-[current=true]:underline aria-[current=true]:decoration-coral aria-[current=true]:decoration-3 aria-[current=true]:underline-offset-4";
