import Link from "next/link";
import { CopyButton } from "@/components/pages/brand-client";
import { Container } from "@/components/shared/container";
import { Heading } from "@/components/shared/heading";
import { Section } from "@/components/shared/section";
import { Text } from "@/components/shared/text";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/cn";
import {
  agentSections,
  brandMarkdown,
  skillName,
  type AgentSection,
} from "@/lib/brand";

function Block({ block }: { block: AgentSection["blocks"][number] }) {
  switch (block.kind) {
    case "text":
      return <Text size="base">{block.text}</Text>;
    case "list": {
      const List = block.ordered ? "ol" : "ul";
      return (
        <List
          className={
            block.ordered
              ? "flex list-decimal flex-col gap-2 pl-5"
              : "flex list-disc flex-col gap-2 pl-5"
          }
        >
          {block.items.map((item) => (
            <li key={item}>
              <Text as="span" size="base">
                {item}
              </Text>
            </li>
          ))}
        </List>
      );
    }
    case "table":
      return (
        <Table>
          <TableHeader>
            <TableRow>
              {block.head.map((name) => (
                <TableHead key={name}>{name}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {block.rows.map((row) => (
              <TableRow key={row.join()}>
                {row.map((value, index) => (
                  <TableCell
                    key={block.head[index]}
                    className={cn(
                      index === 0 && "font-bold",
                      block.head[index] === "Code" && "whitespace-nowrap",
                    )}
                  >
                    {value}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      );
    case "prompt":
      return (
        <Card size="sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Heading as="h3" size="title">
              {block.title}
            </Heading>
            <CopyButton text={block.body} label="Copy prompt" />
          </div>
          <pre className="font-body text-sm leading-relaxed wrap-break-word whitespace-pre-wrap">
            {block.body}
          </pre>
        </Card>
      );
  }
}

export function BrandAgents() {
  return (
    <main>
      <Section spacing="compact" className="bg-background">
        <Container width="wide">
          <Link
            href="/brand"
            className="text-link underline decoration-2 underline-offset-4"
          >
            ← Brand guide
          </Link>
          <Heading as="h1" size="lg" className="mt-6">
            Brand instructions for agents
          </Heading>
          <Text className="mt-4 max-w-2xl">
            The brand guide shows. This page explains. Give it to an AI agent
            and it can make a Sapiens First poster, post, slide, page or report.
          </Text>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild size="sm">
              <a href="/brand/SKILL.md" download>
                Download the skill
              </a>
            </Button>
            <CopyButton text={brandMarkdown()} label="Copy all as Markdown" />
            <Button asChild size="sm">
              <a href="/brand/agents.md">Open plain text</a>
            </Button>
          </div>
          <Text size="base" className="mt-4 max-w-2xl">
            In Claude Code, save the skill as .claude/skills/{skillName}
            /SKILL.md. Anywhere else, paste the Markdown at the start of a chat.
          </Text>
          <nav aria-label="Contents" className="mt-8">
            <ul className="flex list-none flex-wrap gap-x-5 gap-y-2">
              {agentSections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="text-sm font-bold underline underline-offset-4 hover:text-link-hover"
                  >
                    {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </Container>
      </Section>
      <Section spacing="compact" className="bg-background">
        <Container width="wide" className="flex flex-col gap-14">
          {agentSections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="flex flex-col gap-5"
            >
              <Heading size="md">{section.title}</Heading>
              {section.blocks.map((block, index) => (
                <Block key={index} block={block} />
              ))}
            </section>
          ))}
        </Container>
      </Section>
    </main>
  );
}
