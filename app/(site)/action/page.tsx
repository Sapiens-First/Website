import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import capitol from "@/public/assets/action/capitol.svg";
import goldenGate from "@/public/assets/action/hero-golden-gate.svg";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/shared/container";
import { Heading } from "@/components/shared/heading";
import { Section } from "@/components/shared/section";
import { Eyebrow, Text } from "@/components/shared/text";
import { ActionCta, ArtFrame, JoinBand } from "@/components/pages/action";
import { FloatingCta } from "@/components/pages/action-client";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: { absolute: "Becerra: Call a Special Session on AI Safety" },
  description:
    "As soon as Governor-elect Xavier Becerra enters office, he should call a special session dedicated to AI safety to pass AB 1, SB 27, SB 11, and SB 13, and freeze frontier AI development.",
  ogDescription:
    "As soon as he enters office, Governor-elect Becerra should call a special session to pass AB 1, SB 27, SB 11, and SB 13, and freeze frontier AI development.",
  path: "/action",
  image: "/assets/action/og-image.png",
});

const asks = [
  {
    who: "Governor-elect Becerra",
    title: "Call a special session as soon as you take office",
    body: "The Governor can call lawmakers into a special session. As soon as Xavier Becerra enters office, he should call one dedicated to AI safety.",
  },
  {
    who: "The Legislature",
    title: "Pass the bills and freeze frontier AI development",
    body: "Pass AB 1, SB 27, SB 11, and SB 13. Together they add independent oversight, a way to pace frontier development, a pause on AI that improves itself, and emergency shutdown rules.",
  },
] as const;

export default function Page() {
  return (
    <main>
      <Section spacing="compact">
        <Container layout="split" className="lg:items-center">
          <div>
            <Eyebrow className="mb-4">
              California must lead on AI safety
            </Eyebrow>
            <Heading as="h1" size="display">
              Becerra: call a special session on{" "}
              <span className="ink-underline">AI safety</span>
            </Heading>
            <Text size="lead" className="mt-8 max-w-xl">
              As soon as Governor-elect Xavier Becerra enters office, he should
              call a special session dedicated to AI safety. Lawmakers should
              pass AB&nbsp;1, SB&nbsp;27, SB&nbsp;11, and SB&nbsp;13, and{" "}
              <strong className="marker">freeze frontier AI development</strong>
              .
            </Text>
            <div className="mt-8" data-cta>
              <ActionCta sub="1 email + 4 calls · about 10 minutes" />
            </div>
          </div>
          <ArtFrame
            src={goldenGate}
            alt="The Golden Gate Bridge at sunset, with fog rolling over the Marin Headlands"
            preload
            className="aspect-video lg:aspect-square"
          />
        </Container>
      </Section>

      <Section id="ask">
        <Container>
          <Heading className="mb-10">Our ask</Heading>
          <div className="grid gap-8 lg:grid-cols-5">
            <AskCard {...asks[0]} />
            <Image
              src={capitol}
              alt="The California State Capitol dome"
              className="mx-auto w-32 self-center max-lg:-order-1 lg:w-40"
            />
            <AskCard {...asks[1]} />
          </div>
          <Card
            tone="inverse"
            className="mt-12 shadow-hard-xl shadow-yellow md:p-10 lg:flex-row lg:items-center lg:justify-between"
          >
            <div className="max-w-3xl">
              <Heading as="h3" size="lg" className="mb-3">
                Freeze frontier AI development
              </Heading>
              <Text className="opacity-80">
                Frontier systems are already being used to build the next ones.
                Waiting until that loop is out of human hands is too late. The
                special session should freeze frontier AI development and pass
                AB&nbsp;1, SB&nbsp;27, SB&nbsp;11, and SB&nbsp;13.
              </Text>
            </div>
            <div data-cta>
              <ActionCta
                sub="Tell Sacramento: freeze it"
                className="border-inverse-foreground shadow-yellow"
              />
            </div>
          </Card>
          <div className="mx-auto mt-14 max-w-2xl text-center">
            <Heading as="p" size="md" className="mb-3">
              You now know enough to take action!
            </Heading>
            <Text tone="muted">
              If you want the bill-by-bill detail,{" "}
              <Link
                href="/action/more-info"
                className="font-bold text-foreground underline decoration-primary decoration-2 underline-offset-4"
              >
                find more info here
              </Link>
              .
            </Text>
          </div>
        </Container>
      </Section>

      <JoinBand
        eyebrow="Join the campaign"
        title="Get updates and calls to action"
        lede="Updates on the special session, hearings, and votes, and a heads-up when we need action in your district."
        card="Join Sapiens First for updates, and we’ll tell you when it’s time to act in your district."
      />
      <FloatingCta />
    </main>
  );
}

function AskCard({
  who,
  title,
  body,
}: {
  who: string;
  title: string;
  body: string;
}) {
  return (
    <Card className="shadow-hard-lg lg:col-span-2">
      <div>
        <Eyebrow className="mb-3">{who}</Eyebrow>
        <Heading as="h3" size="md">
          {title}
        </Heading>
      </div>
      <Text size="base" tone="muted">
        {body}
      </Text>
    </Card>
  );
}
