import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/members/reset-password-form";
import { ConvexAuthNextjsServerProvider } from "@/lib/convex";
import { memberReturnPath } from "@/lib/members/access";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Reset your password",
  robots: { index: false, follow: false },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ code?: string; next?: string }>;
}) {
  const params = await searchParams;
  const next = memberReturnPath(params.next);
  return (
    <ConvexAuthNextjsServerProvider>
      <ResetPasswordForm emailCode={params.code ?? ""} next={next} />
    </ConvexAuthNextjsServerProvider>
  );
}
