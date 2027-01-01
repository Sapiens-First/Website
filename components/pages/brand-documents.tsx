import type { CSSProperties, ReactNode } from "react";
import { Flame, Photo } from "@/components/pages/brand-photos";
import { cn } from "@/lib/cn";
import brand from "./brand.module.css";
import styles from "./brand-documents.module.css";

function Page({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={styles.sheet}>
      <div className={cn(styles.page, className)}>{children}</div>
    </div>
  );
}

function Title({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <p className={cn(brand.face, styles.title, className)}>{children}</p>;
}

function Gap({ children, wrap = false }: { children: string; wrap?: boolean }) {
  return (
    <span className={cn(styles.gap, !wrap && styles.nowrap)}>[{children}]</span>
  );
}

export function ReportCover() {
  return (
    <Page className={styles.cover}>
      <div className={styles.pad}>
        <Title className={styles.coverTitle}>
          People
          <br />
          showed
          <br />
          up.
        </Title>
        <p className={styles.lede}>
          What your grant supported, what we learned, and what comes next.
        </p>
      </div>
      <div className={cn(styles.fill, styles.coverFill)}>
        <Photo name="crowd" className="size-full" />
      </div>
      <div className={cn(styles.brand, styles.pad)}>
        <Flame />
        Sapiens First
      </div>
    </Page>
  );
}

export function ReportResults() {
  return (
    <Page>
      <div className={cn(styles.hero, styles.pad)}>
        <div className={cn(styles.run, styles.small)}>
          <span>What happened</span>
          <span>Sapiens First</span>
        </div>
        <Title className={styles.heroNumber}>300–400</Title>
        <p className={styles.lede}>
          people came to a San Francisco protest that we co-organized and
          fiscally sponsored.
        </p>
        <p className={styles.small}>
          Coverage: San Francisco Standard, July 11, 2026
        </p>
      </div>
      <div className={cn(styles.two, styles.pad)}>
        <div>
          <Title>50+</Title>
          <p>
            in-depth voter interviews. They shaped our first campaign, which
            asks California for a special session on AI safety.
          </p>
          <p className={styles.small}>
            Source: <Gap>interview log, date</Gap>
          </p>
        </div>
        <div>
          <Title>8</Title>
          <p>
            volunteer Fellows, with an organizer guide for the people who will
            lead new local groups.
          </p>
          <p className={styles.small}>
            Source: <Gap>Fellows roster, date</Gap>
          </p>
        </div>
      </div>
      <p className={cn(styles.moved, styles.pad)}>
        <b>What moved</b>
        <Gap wrap>
          A lawmaker, a commitment or a vote, with the date. If nothing has
          moved yet, say so.
        </Gap>
      </p>
      <div className={cn(styles.grant, styles.pad, styles.small)}>
        <dl>
          {[
            ["Your grant was for", "purpose, in their words"],
            ["Period", "start to end"],
            ["Amount", "$"],
            ["Spent so far", "$"],
            ["Full budget", "link"],
          ].map(([term, detail]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>
                <Gap wrap>{detail}</Gap>
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div className={cn(styles.foot, styles.pinned, styles.pad, styles.small)}>
        <span>
          Report to <Gap>funder name</Gap>
        </span>
        <span>2</span>
      </div>
    </Page>
  );
}

export function ReportLessons() {
  return (
    <Page>
      <div className={styles.lessonPhoto}>
        <Photo name="laugh" className="size-full" />
      </div>
      <div className={cn(styles.learn, styles.pad)}>
        <Title className={styles.section}>We listened first</Title>
        <div>
          <p className={styles.lede}>
            Our first campaign came out of conversations with voters.
          </p>
          <p>
            We held 50+ in-depth interviews. What people told us shaped what we
            asked for: a special session on AI safety in California.
          </p>
          <p>
            <Gap wrap>
              The thing you heard most, in one voter’s own words, used with
              permission.
            </Gap>
          </p>
        </div>
      </div>
      <div className={cn(styles.wrong, styles.pad)}>
        <Title className={styles.section}>What did not work</Title>
        <div className={styles.three}>
          {[
            ["What we tried", "One plan that fell short."],
            ["What happened", "The result, with the number."],
            ["What we changed", "What you do differently now."],
          ].map(([name, detail]) => (
            <p key={name}>
              <b>{name}</b>
              <Gap wrap>{detail}</Gap>
            </p>
          ))}
        </div>
        <div className={cn(styles.foot, styles.small)}>
          <span>
            Report to <Gap>funder name</Gap>
          </span>
          <span>3</span>
        </div>
      </div>
    </Page>
  );
}

export function ReportNext() {
  return (
    <Page className={cn(styles.cover, styles.next)}>
      <div className={cn(styles.run, styles.pad, styles.small)}>
        <span>What comes next</span>
        <span>Sapiens First</span>
      </div>
      <div className={styles.pad}>
        <Title className={styles.nextTitle}>Start the next local group</Title>
        <p className={styles.lede}>
          You can fund an event, a team or a whole first campaign. Here is what
          each one costs.
        </p>
      </div>
      <div className={styles.bars}>
        {(
          [
            ["$1,000", "funds one local group event", 1],
            ["$5,000", "recruits and trains a local group’s founding team", 5],
            ["$10,000", "powers a local group’s first campaign", 10],
          ] as const
        ).map(([amount, meaning, value]) => (
          <div key={amount}>
            <Title>{amount}</Title>
            <p>{meaning}</p>
            <span style={{ "--v": value } as CSSProperties} />
          </div>
        ))}
      </div>
      <div className={cn(styles.close, styles.pad)}>
        <p>
          <b>Come and see it.</b> Call <Gap>name</Gap> at <Gap>phone</Gap> and
          we will take you to a local group event.
        </p>
        <p>
          <b>Ask us anything.</b> Write to <Gap>name, email</Gap>. We will send
          the records behind any number here.
        </p>
      </div>
      <div className={cn(styles.foot, styles.pinned, styles.pad, styles.small)}>
        <span>sapiensfirst.org</span>
        <span>4</span>
      </div>
    </Page>
  );
}

const states = [
  {
    name: "Needs you",
    item: "Approve $5,000",
    gap: false,
    icon: <path d="M0 0h10v10H0z" fill="currentColor" />,
  },
  {
    name: "At risk",
    item: "What could slip, and the plan if it does",
    gap: true,
    icon: <path d="M5 0l5 9.5H0z" fill="currentColor" />,
  },
  {
    name: "Under way",
    item: "What is moving this week",
    gap: true,
    icon: (
      <>
        <circle
          cx="5"
          cy="5"
          r="4.2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path d="M5 .8a4.2 4.2 0 010 8.4z" fill="currentColor" />
      </>
    ),
  },
  {
    name: "Done",
    item: "Organizer guide for new local group leaders",
    gap: false,
    icon: (
      <path
        d="M1 5.4l2.8 2.8L9 1.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
    ),
  },
] as const;

export function MemoPage() {
  return (
    <Page className={styles.memo}>
      <div className={styles.pad}>
        <Title className={styles.memoTitle}>
          Spend $5,000 to start one local group
        </Title>
      </div>
      <div className={styles.ask}>
        <p className={styles.lede}>
          We need a yes from <Gap>name</Gap> by <Gap>day, date</Gap>. The money
          recruits and trains the founding team in <Gap>town</Gap>.
        </p>
        <ul>
          {["Yes", "Yes, with changes", "Not yet"].map((answer) => (
            <li key={answer}>
              <span className={styles.box} />
              {answer}
            </li>
          ))}
        </ul>
      </div>
      <div className={cn(styles.sec, styles.pad)}>
        <Title>Why now</Title>
        <ul>
          <li>
            <b>People turn out.</b> 300–400 came to the San Francisco protest we
            co-organized and fiscally sponsored (
            <u>San Francisco Standard, July 11, 2026</u>).
          </li>
          <li>
            <b>Help is ready.</b> We have 8 volunteer Fellows and an{" "}
            <u>organizer guide</u> for new local group leaders.
          </li>
          <li>
            <b>There is something to do.</b> Our current campaign asks
            California for a special session on AI safety.
          </li>
        </ul>
      </div>
      <div className={cn(styles.sec, styles.pad)}>
        <Title>What we compared</Title>
        <table>
          <thead>
            <tr>
              <th>Cost</th>
              <th>What it pays for</th>
              <th>Our view</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>$1,000</th>
              <td>One local group event</td>
              <td>
                <Gap>Why not this</Gap>
              </td>
            </tr>
            <tr className={styles.pick}>
              <th>
                <mark>$5,000</mark>
              </th>
              <td>Recruiting and training a local group’s founding team</td>
              <td>Recommended</td>
            </tr>
            <tr>
              <th>$10,000</th>
              <td>A local group’s first campaign</td>
              <td>
                <Gap>Why not this</Gap>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className={cn(styles.sec, styles.pad)}>
        <Title>Where things stand</Title>
        <table>
          <thead>
            <tr>
              <th>Status</th>
              <th>Item</th>
              <th>Owner</th>
              <th>By</th>
            </tr>
          </thead>
          <tbody>
            {states.map((state) => (
              <tr key={state.name}>
                <th className={styles.state}>
                  <svg viewBox="0 0 10 10" aria-hidden="true">
                    {state.icon}
                  </svg>
                  {state.name}
                </th>
                <td>{state.gap ? <Gap wrap>{state.item}</Gap> : state.item}</td>
                <td>
                  <Gap>name</Gap>
                </td>
                <td>
                  <Gap>date</Gap>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className={cn(styles.sec, styles.pad)}>
        <Title>If we wait</Title>
        <p>
          <Gap wrap>
            One sentence: what we lose, and the next date we could decide.
          </Gap>
        </p>
      </div>
      <div className={cn(styles.foot, styles.pad, styles.small)}>
        <span>
          Questions: <Gap>name, phone</Gap>
        </span>
        <span>1 of 1</span>
      </div>
    </Page>
  );
}

export function EmailPage() {
  return (
    <div className={styles.sheet}>
      <div className={styles.email}>
        <div className={styles.emailHead}>
          <p className={styles.emailLogo}>
            <Flame />
            Sapiens First
          </p>
          <Title>Got ten minutes for California?</Title>
        </div>
        <div className={styles.emailPhoto}>
          <Photo name="umbrella" className="size-full" />
        </div>
        <div className={styles.emailBody}>
          <p>Hi neighbor,</p>
          <p>
            California can write the rules for AI before AI companies do.{" "}
            <strong>One email and four calls gets us closer.</strong> We wrote
            the scripts. Voicemail counts.
          </p>
          <span className={styles.emailButton}>Take action</span>
          <p>
            Then take a bow.
            <br />
            <Gap>Your name</Gap>, Sapiens First
          </p>
        </div>
        <p className={styles.emailFoot}>
          <Gap>Mailing address</Gap> · <u>Unsubscribe</u>
        </p>
      </div>
    </div>
  );
}
