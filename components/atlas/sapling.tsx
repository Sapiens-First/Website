export function Sapling({ labelled = true }: { labelled?: boolean }) {
  return (
    <span
      role={labelled ? "img" : undefined}
      aria-label={labelled ? "Assumed in the past two weeks" : undefined}
      aria-hidden={labelled ? undefined : true}
      title="Assumed in the past two weeks"
      data-sapling=""
      className="inline-flex h-4 w-4 shrink-0 items-center justify-center text-success"
    >
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
        <path
          d="M7 12.5V6.5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M7 7.2c0-2.2 1.6-3.4 3.6-3.6-0.2 2.2-1.5 3.6-3.6 3.6Z"
          fill="currentColor"
        />
        <path
          d="M7 8.4c0-1.8-1.5-2.8-3.2-3 0.2 1.8 1.4 3 3.2 3Z"
          fill="currentColor"
          opacity="0.75"
        />
      </svg>
    </span>
  );
}
