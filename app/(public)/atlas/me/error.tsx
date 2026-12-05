"use client";

import { useRouter } from "next/navigation";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function MyRolesError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();
  return (
    <main className="mx-auto w-full max-w-[1200px] px-4 pt-10 pb-16 sm:px-6">
      <Badge tone="ink" className="mb-3">
        Atlas
      </Badge>
      <h1 className="mb-8 text-[40px] leading-[0.95] tracking-tight normal-case sm:text-[56px]">
        Your roles
      </h1>
      <Alert
        variant="destructive"
        className="max-w-2xl border-l-4 bg-coral-soft p-6"
      >
        <p className="m-0 font-semibold text-ink">
          We couldn&apos;t load your roles.
        </p>
        <p className="mt-2 mb-4 text-sm text-ink">
          Something went wrong on our side. Your roles haven&apos;t changed.
        </p>
        <Button
          size="sm"
          onClick={() => {
            router.refresh();
            reset();
          }}
        >
          Try again
        </Button>
      </Alert>
    </main>
  );
}
