import { Heading } from "@/components/shared/heading";
import Image from "next/image";
import Link from "next/link";
import { GoogleSignIn } from "@/components/members/google-sign-in";
import { EmailPasswordForm } from "@/components/members/email-password-form";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/shared/text";
import { ConvexAuthNextjsServerProvider } from "@/lib/convex";

const reasons = [
  "Build a movement that answers to people, not tech kings.",
  "Take part in gatherings, campaigns and training.",
  "Meet other members as our community space opens.",
];

export function JoinView({
  next,
  message,
  emailPassword,
}: {
  next: string;
  message: string | null;
  emailPassword: boolean;
}) {
  return (
    <main
      className="grid border-b-2 border-border-strong md:min-h-[calc(100svh-112px)] md:grid-cols-2"
      aria-labelledby="join-heading"
    >
      <div className="flex flex-col justify-center px-4 py-10 sm:px-10 md:px-10 md:py-14 lg:px-16 xl:px-24">
        <Badge tone="inverse" className="mb-5">
          Join Sapiens First
        </Badge>
        <Heading as="h1" size="xl" id="join-heading">
          Build power.
          <br />
          Put people{" "}
          <span className="ink-underline ink-underline-yellow">first.</span>
        </Heading>
        <Text className="mt-6 max-w-lg">
          Members are the backbone of the pro-human movement. Together we stand
          up to Big Tech and fight for democracy.
        </Text>
        <ul className="mt-6 max-w-lg space-y-2.5">
          {reasons.map((reason) => (
            <li key={reason} className="flex gap-3 leading-snug">
              <span
                aria-hidden="true"
                className="mt-0.5 grid size-5 shrink-0 place-items-center bg-success text-xs font-extrabold text-white"
              >
                ✓
              </span>
              {reason}
            </li>
          ))}
        </ul>

        <p className="mt-6 max-w-lg font-bold">Membership is currently free.</p>

        <div className="mt-8 max-w-lg space-y-5" id="signup">
          <ConvexAuthNextjsServerProvider>
            <GoogleSignIn next={next} />
            {emailPassword && (
              <>
                <Text size="sm" tone="muted" className="text-center">
                  or use email
                </Text>
                <EmailPasswordForm next={next} />
              </>
            )}
          </ConvexAuthNextjsServerProvider>
        </div>
        {message && (
          <p
            role="alert"
            className="mt-4 max-w-lg border-l-4 border-destructive p-3"
          >
            {message}
          </p>
        )}
        <Text size="sm" tone="muted" className="mt-6">
          Takes about three minutes.{" "}
          <Link
            className="text-foreground underline underline-offset-4"
            href="/privacy"
          >
            Privacy policy
          </Link>
        </Text>
      </div>
      <div className="relative min-h-72 border-t-2 border-border-strong sm:min-h-96 md:min-h-0 md:border-t-0 md:border-l-2">
        <Image
          src="/assets/join-raised-hands.jpg"
          alt="People raising clasped hands together at a demonstration"
          fill
          sizes="(max-width: 767px) 100vw, 50vw"
          preload
          className="object-cover object-center"
        />
      </div>
    </main>
  );
}
