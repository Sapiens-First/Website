import type { Metadata } from "next";
import halfDome from "@/public/assets/action/half-dome.svg";
import { Container } from "@/components/shared/container";
import { Section } from "@/components/shared/section";
import { Text } from "@/components/shared/text";
import { ActionBanner, JoinBand } from "@/components/pages/action";
import { TakeAction } from "@/components/pages/action-client";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "One email and four calls for AI safety in California",
  description:
    "Email Governor-elect Becerra and call your state legislators: as soon as he enters office, he should call a special session to pass AB 1, SB 27, SB 11, and SB 13, and freeze frontier AI development.",
  ogDescription:
    "Enter your ZIP code and go step by step: email Governor-elect Becerra, then call your Assemblymember, your State Senator, and the leaders of the Senate and Assembly.",
  path: "/action/take-action",
  image: "/assets/action/og-image.png",
});

export default function Page() {
  return (
    <main>
      <ActionBanner
        eyebrow="Take action"
        title="One email and four calls"
        art={halfDome}
        alt="Half Dome at sunset above Yosemite Valley"
      >
        <Text size="lead">
          Governor-elect Becerra, your two state legislators, and the two
          leaders of the Legislature. Enter your ZIP code and we’ll take you
          through them one at a time.
        </Text>
      </ActionBanner>
      <Section>
        <Container>
          <TakeAction />
        </Container>
      </Section>
      <JoinBand
        eyebrow="Stay in the loop"
        title="Get the next call to action"
        lede="The special session, hearings, and floor votes will move fast. Don’t miss the next time to call."
        card="Join Sapiens First and we’ll tell you when it’s time for the next action."
      />
    </main>
  );
}
