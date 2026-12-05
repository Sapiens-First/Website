"use client";

import { Card } from "@/components/ui/card";
import Link from "next/link";
import { Fragment, useState } from "react";
import { Text } from "@/components/ui/text";
import { ChevronDownIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";

type Campaign = {
  id: string;
  title: string;
  objective: string;
  summary: string;
  metrics: readonly string[];
};

const tabColors = [
  "col-start-1 border-t-coral",
  "col-start-2 border-t-brand-purple",
  "col-start-3 border-t-brand-blue",
  "col-start-4 border-t-brand-yellow",
];

export default function CampaignAccordion({
  campaigns,
}: {
  campaigns: Campaign[];
}) {
  const [panelId, setPanelId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const activeId = open ? panelId : null;
  const panel = campaigns.find((campaign) => campaign.id === panelId);
  const panelPosition = panelId ?? campaigns.at(-1)?.id;

  function select(id: string) {
    setOpen(activeId !== id);
    setPanelId(id);
  }

  return (
    <div className="mx-auto mt-7 grid max-w-none grid-cols-4 gap-x-2.5 gap-y-0 max-lg:flex max-lg:flex-col max-lg:gap-2.5 max-md:max-w-full">
      {campaigns.map((campaign, index) => (
        <Fragment key={campaign.id}>
          <Card
            asChild
            className={cn(
              "group row-start-1 w-full cursor-pointer flex-row items-center justify-center gap-3.5 border-t-8 px-6 py-5 text-left transition-colors duration-200 hover:bg-paper focus-visible:-outline-offset-2 focus-visible:outline-coral/40 max-md:px-5",
              tabColors[index],
              index > 0 && (index === 1 ? "delay-150" : "delay-300"),
              activeId === campaign.id &&
                "border-b-card hover:bg-card max-lg:border-b-ink",
            )}
          >
            <button
              type="button"
              aria-expanded={activeId === campaign.id}
              aria-controls="campaign-shared-panel"
              onClick={() => select(campaign.id)}
            >
              <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                <span className="mb-2 font-display text-3xl leading-none font-extrabold tracking-normal uppercase xl:text-4xl">
                  {campaign.title}
                </span>
                <span className="text-lg font-medium">
                  {campaign.objective}
                </span>
              </span>
              <ChevronDownIcon
                aria-hidden="true"
                className="size-5 shrink-0 transition-transform duration-300 group-aria-expanded:rotate-180"
              />
            </button>
          </Card>
          {panelPosition === campaign.id && (
            <div
              className={cn(
                "col-span-full row-start-2 grid border-2 border-t-0 border-ink bg-white transition-[grid-template-rows,opacity] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] max-lg:border-t-2",
                activeId
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0",
              )}
              id="campaign-shared-panel"
            >
              <div className="min-h-0 overflow-hidden">
                {panel && (
                  <div
                    className="px-7 py-6 transition-opacity duration-150 max-md:p-5 starting:opacity-0"
                    key={panel.id}
                  >
                    <Text className="mx-0 mt-0 mb-4">{panel.summary}</Text>
                    <span className="mb-2 block font-body text-sm tracking-widest text-coral-dark uppercase">
                      Metrics
                    </span>
                    <ul className="flex list-none flex-col gap-1.5">
                      {panel.metrics.map((metric) => (
                        <li
                          className="relative pl-4 text-lg leading-normal font-medium text-ink before:absolute before:left-0 before:text-coral before:opacity-60 before:content-['–']"
                          key={metric}
                        >
                          {metric}
                        </li>
                      ))}
                    </ul>
                    <Button asChild variant="link" className="mt-5">
                      <Link href={`/campaigns/${panel.id}`}>
                        Explore the campaign →
                      </Link>
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}
        </Fragment>
      ))}
    </div>
  );
}
