"use client";

import { useEffect } from "react";
import {
  volunteerFailureState,
  volunteerFallbackLink,
} from "@/lib/no-tech-kings/volunteer-fallback";

export default function NoTechKingsError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const failure = volunteerFailureState();
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-10 text-ink">
      <p role="alert" className="text-sm font-bold">
        {failure.message}{" "}
        <a
          href={volunteerFallbackLink.href}
          className="underline"
          data-volunteer-fallback
        >
          {volunteerFallbackLink.label}
        </a>
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-4 inline-flex min-h-11 items-center rounded-full bg-brand-yellow px-5 text-[15px] font-bold text-ink"
      >
        Try again
      </button>
    </main>
  );
}
