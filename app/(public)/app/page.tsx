import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/site";
import { Container } from "@/components/layout/Container";

type Release = {
  date: string;
  version: string;
  notes: string;
  href: string;
  size: string;
  sha256: string;
};

/** Oldest first. Append a release; the last entry is the current version. */
const releases: readonly [Release, ...Release[]] = [
  {
    date: "2026-11-30",
    version: "0.1.0-beta",
    notes:
      "First beta: learning path, sample lessons, Explore and You tabs. More is coming soon.",
    href: "/downloads/sapiensos-0.1.0-beta.apk",
    size: "3.6 MB",
    sha256: "011e16465022cbf3a422610df0e1d7f5edc9120715909949375224a1e326b890",
  },
];

const current = releases[releases.length - 1];

function versionLabel(version: string) {
  return version.replace(/-beta$/, " beta");
}

export const metadata: Metadata = {
  ...pageMetadata({
    title: "SapiensOS",
    description: "Sapiens First's learning app for Android.",
    path: "/app",
  }),
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <>
      <main>
        <Container>
          <div className="mx-auto my-0 flex max-w-2xl flex-col gap-10 pt-24 pr-0 pb-28 pl-0 max-sm:pt-20 max-sm:pr-0 max-sm:pb-20 max-sm:pl-0">
            <h1 className="font-display text-4xl leading-none font-extrabold tracking-tight uppercase">
              SapiensOS
            </h1>
            <div className="flex flex-col gap-4 text-lg leading-relaxed text-ink">
              <h2 className="font-display text-3xl font-extrabold uppercase">
                Current version
              </h2>
              <p>SapiensOS {versionLabel(current.version)}</p>
              <p>
                <a className="text-coral-dark" href={current.href} download>
                  Download for Android ({current.size}, Android 7.0+)
                </a>
              </p>
              <p className="font-mono text-sm leading-relaxed break-all">
                SHA-256 {current.sha256}
              </p>
              <p>
                If Android asks, allow installs from this source. That&apos;s
                installing from unknown sources.
              </p>
              <p>Play Store version coming soon.</p>
              <p>
                Uninstall this copy before installing SapiensOS from Google
                Play. They&apos;re signed differently, and progress on this copy
                won&apos;t carry over.
              </p>
              <p>
                <Link className="text-coral-dark" href="/privacy#sapiensos">
                  SapiensOS privacy
                </Link>
              </p>
            </div>
            <div className="flex flex-col gap-4 text-lg leading-relaxed text-ink">
              <h2 className="font-display text-3xl font-extrabold uppercase">
                Version releases
              </h2>
              <ul className="flex flex-col gap-6">
                {releases
                  .slice()
                  .reverse()
                  .map((release) => (
                    <li
                      key={`${release.date}-${release.version}`}
                      className="flex flex-col gap-2"
                    >
                      <p>
                        {release.date}, {release.version}
                      </p>
                      <p>{release.notes}</p>
                      <p>
                        <a
                          className="text-coral-dark"
                          href={release.href}
                          download
                        >
                          Download
                        </a>
                      </p>
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        </Container>
      </main>
    </>
  );
}
