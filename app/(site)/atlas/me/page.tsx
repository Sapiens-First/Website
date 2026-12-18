import { Heading } from "@/components/shared/heading";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getPublicAccount, requireAccountProfile } from "@/lib/members/access";
import { atlasPublic, pageMetadata } from "@/lib/site";
import { loadPublicAtlas } from "@/lib/atlas/data";
import { loadMyRoles } from "@/lib/atlas/me";
import { circleLayout } from "@/lib/atlas/circles";
import { MyRolesView } from "@/components/atlas/my-roles-view";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/shared/text";
import { Container } from "@/components/shared/container";

export const dynamic = "force-static";

export const metadata: Metadata = atlasPublic
  ? {
      ...pageMetadata({
        title: "My roles",
        description: "Roles linked to your Sapiens First account.",
        path: "/atlas/me",
      }),
      robots: { index: false, follow: false },
    }
  : { robots: { index: false, follow: false } };

export default async function Page() {
  if (!atlasPublic) notFound();
  const { account, unavailable } = await getPublicAccount();
  if (unavailable) {
    return (
      <Container as="main" width="narrow" className="py-16">
        <Badge tone="inverse" className="mb-3">
          Atlas
        </Badge>
        <Heading as="h1" className="normal-case">
          Sign-in is temporarily unavailable
        </Heading>
        <Text className="mt-3">
          You can still explore the map. Try signing in again in a moment.
        </Text>
        <Link
          href="/atlas"
          className="mt-6 inline-flex min-h-11 items-center font-bold underline underline-offset-2"
        >
          Back to Atlas
        </Link>
      </Container>
    );
  }
  if (!account) redirect("/join?next=/atlas/me");
  const signedIn = await requireAccountProfile("/atlas/me");
  const [roles, rows] = await Promise.all([
    loadMyRoles(signedIn.supabase),
    loadPublicAtlas(),
  ]);
  const { nodes } = circleLayout(rows);
  const decorated = roles.map((role) => {
    const node = nodes.get(role.governanceId);
    const circle = nodes.get(role.circleId);
    const above = circle?.parent;
    return {
      ...role,
      hue: circle?.hue ?? node?.hue ?? "var(--color-pink)",
      parentName: above?.parent ? above.row.name : "",
    };
  });
  return (
    <MyRolesView
      name={signedIn.profile.full_name?.trim() || ""}
      email={signedIn.user.email || ""}
      roles={decorated}
    />
  );
}
