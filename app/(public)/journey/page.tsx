import type { Metadata } from "next";
import GrowthJourney from "@/components/journey/GrowthJourney";
import { Container } from "@/components/layout/Container";
import { Badge } from "@/components/ui/badge";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Journey",
  description:
    "Explore Sapiens First’s model for building a movement through action, recruitment, and training, toward 100,000 active participants by September 2027.",
  path: "/journey",
});

function QuarterCard({
  quarter,
  date,
  target,
  status,
  action,
}: {
  quarter: string;
  date: string;
  target: string;
  status: string;
  action: string;
}) {
  return (
    <article className="border-2 border-ink bg-white p-4 shadow-[4px_4px_0_var(--color-brand-yellow)]">
      <p className="text-xs font-black tracking-widest text-coral-dark uppercase">
        {quarter} · {date}
      </p>
      <p className="mt-2 font-display text-3xl leading-none font-bold uppercase">
        {target}
      </p>
      <p className="mt-2 text-sm leading-snug">{action}</p>
      <p className="mt-3 border-t border-rule pt-2 text-xs font-bold text-ink/60">
        {status}
      </p>
    </article>
  );
}

export default function Page() {
  return (
    <GrowthJourney>
      <section
        id="strategy"
        className="border-b-2 border-ink bg-white py-10 sm:py-14"
      >
        <Container>
          <div className="mb-7 max-w-3xl">
            <Badge>Strategy</Badge>
            <h2 className="mt-4 font-display text-4xl leading-none font-extrabold uppercase sm:text-5xl">
              One movement. One loop.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-ink/75">
              Each horizon answers a different question: why, what mission,
              where, what result, and which projects get us there.
            </p>
          </div>

          <div className="divide-y-2 divide-ink border-y-2 border-ink">
            {[
              ["H5", "Purpose", "Technology that serves the common good."],
              [
                "H4",
                "Mission",
                "Build a movement for an AI Treaty that prevents an AI arms race.",
              ],
              [
                "H3",
                "Campaign",
                "California: organize people and local leaders to build public support for a federal AI Treaty.",
              ],
              [
                "H2",
                "Objective · Oct 2026–Sep 2027",
                "Build an Act → Recruit → Train system toward 100,000 active people by Sep 30, 2027.",
              ],
              [
                "H1",
                "Projects",
                "Berkeley circle pilot · Fellowship-to-organizer path · practical training · California policy map.",
              ],
              [
                "H0",
                "Daily tasks",
                "Stay in internal work tools; this public strategy view shows no personal assignments.",
              ],
            ].map(([horizon, label, statement], index) => (
              <article
                className="grid gap-2 py-4 sm:grid-cols-[185px_1fr] sm:items-baseline sm:gap-6"
                key={horizon}
              >
                <p className="font-display text-2xl leading-none font-bold uppercase">
                  <span className="mr-2 text-coral-dark">{horizon}</span>
                  {label}
                </p>
                <p
                  className={
                    index < 2
                      ? "text-lg leading-snug font-bold"
                      : "text-sm leading-relaxed"
                  }
                >
                  {statement}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-8">
            <p className="mb-3 text-xs font-black tracking-widest uppercase">
              The organizing loop
            </p>
            <div className="grid gap-3 md:grid-cols-3">
              {[
                ["01", "Act", "Give people a meaningful campaign action."],
                [
                  "02",
                  "Recruit",
                  "Build relationships; invite people into an ongoing role.",
                ],
                [
                  "03",
                  "Train",
                  "Help members lead actions and bring in more people.",
                ],
              ].map(([number, title, description], index) => (
                <article
                  className={`border-2 border-ink p-4 ${index === 0 ? "bg-brand-blue text-white" : index === 1 ? "bg-coral" : "bg-brand-yellow"}`}
                  key={number}
                >
                  <p className="text-xs font-black tracking-widest">{number}</p>
                  <h3 className="mt-2 font-display text-3xl leading-none font-bold uppercase">
                    {title}
                  </h3>
                  <p className="mt-2 max-w-sm text-sm leading-snug">
                    {description}
                  </p>
                </article>
              ))}
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink/70">
              Trained organizers lead the next action. Growth is only useful if
              people return, take responsibility, and can lead together.
            </p>
          </div>

          <details className="mt-8 border-t-2 border-ink pt-4">
            <summary className="cursor-pointer font-display text-2xl font-bold uppercase">
              Quarterly checkpoints · proposed
            </summary>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/70">
              Ambitious targets to test, not adopted commitments or measured
              results.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <QuarterCard
                quarter="Q4 2026"
                date="Oct–Dec"
                target="100 active"
                action="Verify the baseline; test the Berkeley circle and connect learning to real action."
                status="In progress · Oct 16 snapshot"
              />
              <QuarterCard
                quarter="Q1 2027"
                date="Jan–Mar"
                target="1,000 active"
                action="Complete two local Act → Recruit → Train cycles; test Fellowship-to-organizer learning."
                status="Proposed · not adopted"
              />
              <QuarterCard
                quarter="Q2 2027"
                date="Apr–Jun"
                target="10,000 active"
                action="Improve the weakest measured transition; prepare next locations only with local leaders."
                status="Proposed · not adopted"
              />
              <QuarterCard
                quarter="Q3 2027"
                date="Jul–Sep"
                target="100,000 active"
                action="Scale the loop, or report the actual count, gap, and binding constraint."
                status="Proposed · not adopted"
              />
            </div>
          </details>

          <details className="mt-8 border-t-2 border-ink pt-4">
            <summary className="cursor-pointer font-display text-2xl font-bold uppercase">
              History to date · expand quarters
            </summary>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <article className="border-2 border-ink bg-paper p-4">
                <p className="text-xs font-black tracking-widest text-coral-dark uppercase">
                  March–May 2026 · reconstructed
                </p>
                <h4 className="mt-2 font-display text-2xl font-bold uppercase">
                  Establish a public starting point
                </h4>
                <p className="mt-2 text-sm leading-relaxed">
                  Public activity began in March; the brand launched April 30.
                  The website, organization email, LinkedIn presence, and
                  initial nonprofit paperwork were started. Berkeley campaign
                  exploration began; the exact inception date is not
                  established.
                </p>
              </article>
              <article className="border-2 border-ink bg-paper p-4">
                <p className="text-xs font-black tracking-widest text-coral-dark uppercase">
                  Q2 2026 · inferred from notes
                </p>
                <h4 className="mt-2 font-display text-2xl font-bold uppercase">
                  Learn locally; build the funding path
                </h4>
                <p className="mt-2 text-sm leading-relaxed">
                  Notes point to grant work, warm-network follow-up, local
                  listening, and campaign research. No standalone quarterly OKR
                  was found; broad cold outreach and a second entity were held
                  back.
                </p>
              </article>
              <article className="border-2 border-ink bg-paper p-4">
                <p className="text-xs font-black tracking-widest text-coral-dark uppercase">
                  Q3 2026 · formal OKRs
                </p>
                <h4 className="mt-2 font-display text-2xl font-bold uppercase">
                  Test campaigns and organizer pathways
                </h4>
                <p className="mt-2 text-sm leading-relaxed">
                  Formal objectives covered fundraising, participation pathways,
                  and recruitment actions. The Fellowship launched and eight
                  volunteer contributors were reported by September. Progress
                  against every target was not reconciled.
                </p>
              </article>
              <article className="border-2 border-ink bg-paper p-4">
                <p className="text-xs font-black tracking-widest text-coral-dark uppercase">
                  Q4 2026 · underway at Oct 16
                </p>
                <h4 className="mt-2 font-display text-2xl font-bold uppercase">
                  Test Berkeley organizing
                </h4>
                <p className="mt-2 text-sm leading-relaxed">
                  October direction centers on a Berkeley local-organizing
                  pilot, member and organizer workflows, and practical learning.
                  No formal Q4 re-baseline was found; the year-end update
                  remains open.
                </p>
              </article>
            </div>
          </details>

          <details className="mt-5 border-t border-rule pt-4">
            <summary className="cursor-pointer text-sm font-bold">
              Planning lenses & open alignment question
            </summary>
            <div className="mt-3 grid gap-3 text-sm leading-relaxed sm:grid-cols-3">
              <p>
                <a
                  className="font-bold underline decoration-coral underline-offset-4"
                  href="https://www.jimcollins.com/concepts/the-flywheel.html"
                  target="_blank"
                  rel="noreferrer"
                >
                  Jim Collins
                </a>
                : improve one repeatable turn at a time.
              </p>
              <p>
                <a
                  className="font-bold underline decoration-coral underline-offset-4"
                  href="https://www.washingtonpost.com/archive/business/1983/10/06/an-insider-looks-at-management/0005629c-42c1-41e5-b4d5-28eeab030a0a/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Andy Grove
                </a>
                : optimize the work that multiplies results across the movement.
              </p>
              <p>
                <a
                  className="font-bold underline decoration-coral underline-offset-4"
                  href="https://commonslibrary.org/resistance-guide/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Paul Engler
                </a>
                : build organizers through action, relationships, and practice.
              </p>
            </div>
            <p className="mt-4 border-l-4 border-brand-yellow pl-3 text-sm leading-relaxed text-ink/70">
              An earlier strategy memo named “landmark legislation for
              democratic AI by 2030.” This draft keeps the AI Treaty as the
              current mission and California as the campaign focus without
              claiming those directions have been formally reconciled.
            </p>
          </details>
        </Container>
      </section>

      <section id="scorecard" className="bg-paper py-10 sm:py-14">
        <Container>
          <details className="border-2 border-ink bg-white open:shadow-[5px_5px_0_var(--color-brand-blue)]">
            <summary className="cursor-pointer list-none px-4 py-4 font-display text-3xl leading-none font-bold uppercase sm:px-5">
              Scorecard{" "}
              <span className="font-body text-sm font-bold normal-case">
                · what to measure
              </span>
              <span className="float-right text-brand-blue">＋</span>
            </summary>
            <div className="border-t-2 border-ink px-4 py-5 sm:px-5">
              <p className="mb-4 max-w-3xl text-sm leading-relaxed text-ink/75">
                Review monthly by cohort. Pick the weakest step to improve each
                quarter. Report participation separately from California policy
                milestones.
              </p>
              <div className="grid gap-0 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  [
                    "First action",
                    "Distinct people taking one meaningful campaign action.",
                  ],
                  [
                    "Return",
                    "First-time participants who take a second action within 90 days.",
                  ],
                  [
                    "Member role",
                    "Repeat participants who accept an ongoing responsibility.",
                  ],
                  [
                    "Organizer",
                    "Members trained who lead an action and its follow-up.",
                  ],
                  [
                    "Organizer return",
                    "Organizers who lead a second cycle and develop others.",
                  ],
                  [
                    "Circle capacity",
                    "Active participants and trained co-leads in each circle.",
                  ],
                  [
                    "Retention",
                    "Participants and organizers still active after 12 months.",
                  ],
                  [
                    "Policy progress",
                    "Publicly verifiable milestones, tracked separately.",
                  ],
                ].map(([label, description]) => (
                  <article
                    className="border-t border-rule py-3 sm:pr-5"
                    key={label}
                  >
                    <h3 className="font-display text-xl font-bold uppercase">
                      {label}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-ink/70">
                      {description}
                    </p>
                  </article>
                ))}
              </div>
              <p className="mt-4 text-xs leading-relaxed text-ink/60">
                Public reporting uses aggregate counts only. Do not publish
                personal assignments or details that could identify individual
                participants.
              </p>
            </div>
          </details>
        </Container>
      </section>
    </GrowthJourney>
  );
}
