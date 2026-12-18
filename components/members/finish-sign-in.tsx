"use client";

import { useConvexAuth } from "convex/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Text } from "@/components/shared/text";

export function FinishSignIn() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const router = useRouter();
  useEffect(() => {
    if (!isLoading && isAuthenticated) router.refresh();
  }, [isAuthenticated, isLoading, router]);
  return (
    <main className="px-4 py-16">
      <Text>Signing you in.</Text>
    </main>
  );
}
