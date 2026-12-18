import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/shared/container";
import { Heading } from "@/components/shared/heading";
import { Section } from "@/components/shared/section";
import { Text } from "@/components/shared/text";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Ask Governor-elect Becerra",
  description:
    "As soon as Governor-elect Xavier Becerra enters office, he should call a special session dedicated to AI safety to pass AB 1, SB 27, SB 11, and SB 13, and freeze frontier AI development.",
  ogDescription:
    "As soon as he enters office, Governor-elect Becerra should call a special session to pass AB 1, SB 27, SB 11, and SB 13, and freeze frontier AI development.",
  path: "/action/call-newsom",
  image: "/assets/action/og-image.png",
});

export default function Page() {
  return (
    <main>
      <Section>
        <Container width="content">
          <Card className="gap-0 p-0 shadow-hard-xl md:flex-row">
            <div className="flex flex-col gap-3 bg-inverse p-7 text-inverse-foreground md:w-2/5">
              <Heading as="h1" size="md">
                Ask Governor-elect Becerra
              </Heading>
              <Text size="base" className="opacity-80">
                As soon as he enters office, he should call a special session
                dedicated to AI safety.
              </Text>
            </div>
            <div className="flex flex-col items-start gap-5 p-7 md:w-3/5">
              <Text>
                The special session should pass AB 1, SB 27, SB 11, and SB 13,
                and freeze frontier AI development. Email him, then call your
                legislators. We’ll walk you through it.
              </Text>
              <Link
                href="/action/take-action"
                className={buttonVariants({ variant: "primary", size: "lg" })}
              >
                Take action →
              </Link>
            </div>
          </Card>
        </Container>
      </Section>
    </main>
  );
}
