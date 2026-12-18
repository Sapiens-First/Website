import { Section } from "@/components/shared/section";
import { Heading } from "@/components/shared/heading";
import Link from "next/link";
import type { Metadata } from "next";
import { actionCall, pageMetadata } from "@/lib/site";
import {
  HeroArt,
  HeroCopy,
  SplitHero,
} from "@/components/shared/split-section";
import { Container } from "@/components/shared/container";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/shared/text";
import { starClip } from "@/components/shared/doodles";
import {
  CrisisSky,
  crisisSky,
  HeroEmbers,
  VisionDaybreak,
  StepNetwork,
  InvolvedFire,
  StatGrid,
  ActionFeature,
} from "@/components/pages/home";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { InterestForm } from "@/components/members/interest-form";
import { cn } from "@/lib/cn";

const stars = [
  ["28%", "9%", "5.6px"],
  ["61%", "16%", "7.7px"],
  ["43%", "23%", "9.8px"],
  ["78%", "30%", "5.6px"],
  ["32%", "37%", "7.7px"],
  ["67%", "44%", "9.8px"],
  ["48%", "51%", "5.6px"],
  ["82%", "58%", "7.7px"],
  ["36%", "65%", "9.8px"],
  ["71%", "72%", "5.6px"],
  ["53%", "79%", "11.2px"],
  ["25%", "86%", "7px"],
] as const;

const steps = [
  { title: "Local groups", underline: "after:bg-primary" },
  { title: "State campaigns", underline: "after:bg-blue" },
  { title: "Federal action", underline: "after:bg-purple" },
];

export const metadata: Metadata = pageMetadata({
  title: { absolute: "Sapiens First — Building the Pro-Human Movement" },
  description:
    "Sapiens First is building the pro-human movement. Stand up to Big Tech, fight for democracy, and ask Governor-elect Becerra to call a special session on AI safety.",
  path: "/",
});

export default function Page() {
  return (
    <>
      <main>
        <SplitHero>
          <HeroCopy
            circle={false}
            className="isolate before:pointer-events-none before:absolute before:top-[16%] before:right-[-20%] before:z-0 before:aspect-1000/589 before:w-[112%] before:-rotate-9 before:content-[''] before:[background:radial-gradient(circle,color-mix(in_srgb,var(--color-coral)_25%,transparent)_1px,transparent_1.3px)_0_0/5px_5px,color-mix(in_srgb,var(--color-coral)_5.5%,transparent)] before:[mask:url(/assets/us.svg)_center/contain_no-repeat] max-sm:before:top-[13%] max-sm:before:right-[-26%] max-sm:before:w-[120%]"
          >
            <HeroEmbers />
            <Button
              asChild
              variant="announcement"
              size="sm"
              className="relative z-2 mb-6 w-max max-w-full lg:mb-8"
            >
              <Link href="/action">
                <span>
                  <strong>New:</strong> Tell Becerra to call a special session
                  on AI safety →
                </span>
              </Link>
            </Button>
            <Heading
              as="h1"
              size="display"
              className="relative z-2 lg:text-[clamp(4.5rem,calc((50vw-10rem)*0.2),9rem)] lg:leading-display"
            >
              Fight for{" "}
              <span className="inline-block -rotate-2 bg-yellow px-[0.08em] leading-none">
                our future.
              </span>
            </Heading>
            <Text
              size="lead"
              className="relative z-2 mt-8 mb-7 max-w-md font-bold max-sm:my-6 lg:my-10 lg:max-w-xl"
            >
              Protect humanity from the dangers of rogue AI.
            </Text>
            <div className="relative z-2 flex flex-wrap gap-3 lg:gap-4">
              <Button asChild variant="primary" size="lg">
                <Link href={actionCall.href}>{actionCall.label} →</Link>
              </Button>
              <Button asChild variant="secondary" size="lg">
                <Link href="/join">Join as member →</Link>
              </Button>
            </div>
            <a
              href="#involved"
              className="relative z-2 mt-3 inline-block w-max text-sm underline underline-offset-4 hover:text-emphasis lg:mt-5 lg:text-base"
            >
              Or register to get email updates ↓
            </a>
          </HeroCopy>
          <HeroArt className="bg-primary after:pointer-events-none after:absolute after:inset-0 after:bg-[linear-gradient(180deg,color-mix(in_oklch,var(--color-white)_18%,transparent),transparent_38%),linear-gradient(0deg,color-mix(in_srgb,var(--color-coral)_18%,transparent),transparent_48%)] after:mix-blend-screen after:content-[''] max-lg:min-h-130 max-sm:min-h-97.5 sm:max-md:min-h-115">
            <Image
              className="absolute inset-0 size-full object-cover object-[55%_68%] brightness-108 contrast-93 saturate-108 max-sm:object-[54%_72%]"
              src="/assets/homepage-hero-photo.jpg"
              alt=""
              fill
              sizes="(max-width: 900px) 100vw, 46vw"
              preload
            />
          </HeroArt>
        </SplitHero>

        <Section spacing="none">
          <div className="relative overflow-hidden bg-black px-7 py-20 text-white max-sm:px-5 max-sm:py-11 sm:px-12 lg:px-20 lg:py-24">
            <CrisisSky />
            <svg
              className="pointer-events-none absolute top-25 right-[5%] z-0 h-auto w-[clamp(300px,39vw,560px)] -rotate-12 text-blue opacity-42 max-sm:top-17 max-sm:-right-27.5 max-sm:w-80 max-sm:opacity-18"
              viewBox="0 0 400 400"
              aria-hidden="true"
              focusable="false"
            >
              <defs>
                <clipPath id="crisis-earth-disc">
                  <circle cx="200" cy="200" r="170"></circle>
                </clipPath>
              </defs>
              <circle
                cx="200"
                cy="200"
                r="170"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              ></circle>
              <g clipPath="url(#crisis-earth-disc)">
                <g
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  opacity=".4"
                >
                  <ellipse cx="200" cy="200" rx="86" ry="170"></ellipse>
                  <ellipse cx="200" cy="200" rx="170" ry="62"></ellipse>
                  <path d="M200 30V370M30 200H370M58 108Q200 163 342 108M58 292Q200 237 342 292"></path>
                </g>

                <g
                  fill="currentColor"
                  fillOpacity={0.22}
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                >
                  <path d="M35 113L65 82L106 64L142 72L157 94L145 110L160 126L141 146L124 148L114 169L99 177L112 194L128 201L137 220L125 226L110 207L94 199L82 174L64 165L51 145L31 141Z"></path>
                  <path d="M136 220L159 215L183 231L197 253L181 279L176 305L160 325L150 350L139 337L140 308L129 282L116 261L118 237Z"></path>
                  <path d="M173 43L204 39L217 54L205 78L188 91L173 76Z"></path>
                  <path d="M237 103L250 80L266 69L273 92L288 94L304 81L339 89L372 118L383 158L356 172L336 159L321 173L305 149L287 154L275 139L254 144L245 128L227 130L224 115Z"></path>
                  <path d="M240 154L272 151L287 170L302 185L286 213L281 244L264 265L249 253L242 226L225 211L217 189L223 167Z"></path>
                  <path d="M302 256L311 274L305 292L298 280ZM334 280L360 270L381 291L366 315L339 310L324 296Z"></path>
                </g>
              </g>
            </svg>
            <div className="relative z-2">
              <Badge className="relative z-2 mb-7 w-max" size="lg">
                Crisis
              </Badge>
              <Heading as="p" className="relative z-2 max-w-xl">
                Artificial intelligence is threatening the future of{" "}
                <em className="text-primary not-italic text-shadow-glow">
                  <span className="relative inline-block after:absolute after:right-[-0.02em] after:bottom-[-0.07em] after:left-0 after:h-[0.12em] after:-rotate-2 after:bg-primary after:content-[''] after:[clip-path:polygon(0_25%,96%_0,100%_65%,4%_100%)]">
                    humanity.
                  </span>
                </em>
              </Heading>
              <div
                className={cn(
                  "pointer-events-none absolute -top-20 right-[calc(clamp(300px,39vw,560px)*1.1+16px-2vw)] -bottom-16 left-0 z-1 max-sm:-top-11 max-sm:right-60 max-sm:-bottom-8",
                  crisisSky.stars,
                )}
                aria-hidden="true"
              >
                {stars.map(([left, top, size]) => (
                  <i
                    className={cn("absolute block bg-yellow", starClip)}
                    key={top}
                    style={{ left, top, width: size, height: size }}
                  />
                ))}
              </div>
            </div>
            <StatGrid />
          </div>
        </Section>

        <Section className="overflow-hidden" id="vision">
          <VisionDaybreak />
          <Container className="relative z-1">
            <div>
              <Badge tone="yellow" size="lg">
                Vision
              </Badge>
              <Heading size="xl" className="mt-5">
                Technology for the{" "}
                <span className="ink-underline ink-underline-blue">
                  common good.
                </span>
              </Heading>
              <Text size="lead" className="mt-8 max-sm:mt-5">
                We imagine a world where technology serves the people, not just
                a rich few.
              </Text>
            </div>
            <div className="mt-5 max-sm:mt-4">
              <ActionFeature />
            </div>
          </Container>
        </Section>

        <Section
          spacing="none"
          className="overflow-hidden bg-[url(/assets/homepage-strategy-contours.svg)] bg-size-[1000px_600px] bg-position-[right_-100px_top_-160px] bg-no-repeat pt-20 pb-0 max-sm:bg-position-[right_-360px_top_-120px] max-sm:pt-12"
          id="strategy"
        >
          <Container layout="split" className="items-center max-sm:pb-8">
            <div>
              <Badge tone="accent" size="lg">
                Strategy
              </Badge>
              <Heading size="xl" className="mt-5">
                We build movement{" "}
                <span className="relative inline-block -rotate-2 bg-blue px-[0.09em] pt-[0.02em] pb-[0.04em] leading-none text-white shadow-hard">
                  power.
                </span>
              </Heading>
            </div>
            <div>
              <Text size="lead" className="max-w-md">
                We fight for revolutionary political change around technology.
                We start in our cities and schools, building towards state and
                federal action.
              </Text>
            </div>
          </Container>
          <div className="relative isolate mt-12 grid grid-cols-3 border-t-2 border-border-strong before:absolute before:inset-0 before:-z-1 before:bg-[linear-gradient(90deg,color-mix(in_srgb,var(--color-accent)_91%,transparent),color-mix(in_srgb,var(--color-background)_84%,transparent),color-mix(in_oklch,var(--color-white)_68%,transparent))] before:content-[''] after:absolute after:inset-0 after:-z-1 after:bg-[radial-gradient(var(--color-foreground)_0.8px,transparent_0.8px)] after:bg-size-[5px_5px] after:opacity-15 after:content-[''] max-lg:grid-cols-1 max-sm:mt-0 max-sm:before:bg-[linear-gradient(180deg,color-mix(in_srgb,var(--color-accent)_90%,transparent),color-mix(in_srgb,var(--color-background)_82%,transparent),color-mix(in_oklch,var(--color-white)_70%,transparent))]">
            {steps.map((step, index) => (
              <div
                className={cn(
                  "relative border-border-strong px-9 pt-11 pb-12 max-lg:flex max-lg:items-start max-lg:gap-6 max-lg:pt-9 max-lg:pb-11 max-sm:gap-5 max-sm:px-6 max-sm:pt-8 max-sm:pb-9",
                  index < steps.length - 1 &&
                    "border-r-2 max-lg:border-r-0 max-lg:border-b-2",
                )}
                key={step.title}
              >
                <StepNetwork step={index as 0 | 1 | 2} />
                <Heading
                  as="span"
                  className="mb-7 block text-emphasis max-lg:mb-0"
                >
                  {String(index + 1).padStart(2, "0")}
                </Heading>
                <Heading
                  as="h3"
                  size="md"
                  className={cn(
                    "relative inline-block after:absolute after:inset-x-0 after:-bottom-2 after:h-1 after:rounded-full after:content-['']",
                    step.underline,
                  )}
                >
                  {step.title}
                </Heading>
              </div>
            ))}
          </div>
        </Section>

        <Section spacing="none" className="grid lg:grid-cols-2" id="involved">
          <div className="relative overflow-hidden bg-[url(/assets/homepage-involved-arcs.svg)] bg-size-[900px_900px] bg-position-[right_-460px_bottom_-470px] bg-no-repeat px-7 py-20 max-sm:bg-position-[right_-520px_bottom_-510px] max-sm:px-5 max-sm:pt-14 max-sm:pb-11 sm:px-12 lg:px-20 lg:py-24">
            <InvolvedFire />
            <Badge className="relative z-2" tone="purple">
              Get involved
            </Badge>
            <Heading size="xl" className="relative z-2 mt-5">
              Dare to{" "}
              <em className="relative isolate inline-block not-italic before:pointer-events-none before:absolute before:inset-[-5%_-0.1em_-7%] before:-z-1 before:-rotate-3 before:bg-primary before:content-[''] before:[clip-path:polygon(0_12%,16%_5%,37%_9%,63%_0,84%_6%,100%_2%,97%_35%,100%_69%,97%_91%,76%_96%,53%_90%,28%_100%,3%_92%,5%_60%)]">
                fight
              </em>{" "}
              for a brighter future.
            </Heading>
            <Text size="lead" className="relative z-2 mt-2 mb-5">
              <strong>Connect to your local group today.</strong>
            </Text>
            <InterestForm interest="membership" />
          </div>
          <div className="relative flex min-h-128 flex-col justify-end overflow-hidden border-border-strong bg-[linear-gradient(180deg,color-mix(in_oklch,var(--color-foreground)_8%,transparent)_15%,color-mix(in_oklch,var(--color-foreground)_90%,transparent)_100%),url(/assets/homepage-quote-texture.webp)] bg-cover bg-position-[48%_center] bg-no-repeat px-14 py-16 text-white before:absolute before:-top-24 before:left-6 before:font-quote before:text-9xl before:leading-none before:text-primary/92 before:content-['\201C'] before:text-shadow-[0_2px_0_var(--color-foreground)] after:absolute after:right-8 after:bottom-9 after:h-2.5 after:w-24 after:-rotate-3 after:rounded-full after:bg-yellow after:content-[''] max-lg:border-t-2 max-sm:min-h-72 max-sm:bg-position-[51%_center] max-sm:px-5 max-sm:py-10 max-sm:before:-top-12 max-sm:before:left-3 max-sm:after:right-5 max-sm:after:bottom-6 max-sm:after:h-1.5 max-sm:after:w-16 sm:max-md:min-h-120 lg:border-l-2">
            <blockquote className="relative z-2 border-l-8 border-primary bg-inverse/75 p-6 font-quote text-3xl leading-tight font-medium tracking-tight shadow-hard-xl shadow-coral/24 text-shadow-[0_2px_18px_color-mix(in_oklch,var(--color-black)_75%,transparent)] max-sm:border-l-6 max-sm:p-4 max-sm:text-3xl max-sm:shadow-hard-lg lg:text-4xl xl:text-5xl">
              “It always seems impossible until it is done.”
              <cite className="mt-6 block font-body text-base leading-normal font-bold tracking-wider text-white uppercase not-italic">
                Nelson Mandela
              </cite>
            </blockquote>
          </div>
        </Section>
      </main>
    </>
  );
}
