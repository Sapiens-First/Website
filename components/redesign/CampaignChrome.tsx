"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

export function CampaignChrome({
  header,
  footer,
  children,
}: {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}) {
  const path = usePathname();
  const campaignPage =
    path === "/no-tech-kings" || path.startsWith("/no-tech-kings/");

  return (
    <>
      {campaignPage ? null : header}
      {children}
      {campaignPage ? null : footer}
    </>
  );
}
