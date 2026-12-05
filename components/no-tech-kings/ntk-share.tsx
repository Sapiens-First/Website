"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { campaignMeta, ntkCopy } from "@/lib/no-tech-kings/copy";

export function NtkShare() {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href.split("#")[0];
    if (navigator.share) {
      try {
        await navigator.share({ title: campaignMeta.title, url });
      } catch {}
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.prompt("Copy this link:", url);
    }
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      className="mt-8 tracking-widest text-primary hover:bg-transparent hover:text-primary hover:underline"
      onClick={share}
    >
      <span aria-live="polite">
        {copied ? ntkCopy.shareCopied : ntkCopy.share}
      </span>
    </Button>
  );
}
