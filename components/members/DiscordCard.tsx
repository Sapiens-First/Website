import {
  connectDiscord,
  disconnectDiscord,
} from "@/app/(members)/dashboard/discord-actions";
import { getMembershipAccess } from "@/lib/members/access";
import {
  discordConfig,
  discordMember,
  readDiscordLink,
  type DiscordLink,
  type DiscordMember,
} from "@/lib/members/discord";

const notices: Record<string, string> = {
  cancelled: "Discord connection was cancelled.",
  expired: "That connection attempt expired. Please try again.",
  duplicate: "That Discord account is already linked to another member.",
  other: "Disconnect your current Discord account before linking another.",
  unavailable: "Discord is unavailable right now. Please try again.",
};

const discordButton =
  "inline-flex shrink-0 items-center gap-2.5 border-2 border-ink bg-[#5865F2] px-5 py-3 text-sm font-black text-white uppercase transition-colors hover:bg-[#4752C4]";

function DiscordLogo() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 fill-current">
      <path d="M20.32 4.37a19.8 19.8 0 0 0-4.89-1.52.07.07 0 0 0-.08.04c-.21.38-.44.87-.6 1.25a18.27 18.27 0 0 0-5.49 0 12.6 12.6 0 0 0-.62-1.25.08.08 0 0 0-.08-.04 19.74 19.74 0 0 0-4.88 1.52.07.07 0 0 0-.03.03C.53 9.05-.32 13.58.1 18.06a.08.08 0 0 0 .03.06 19.9 19.9 0 0 0 5.99 3.03.08.08 0 0 0 .08-.03c.46-.63.87-1.3 1.23-1.99a.08.08 0 0 0-.04-.1 13.1 13.1 0 0 1-1.87-.9.08.08 0 0 1 0-.12l.37-.3a.07.07 0 0 1 .08-.01c3.93 1.8 8.18 1.8 12.06 0a.07.07 0 0 1 .08.01l.37.3a.08.08 0 0 1 0 .12c-.6.35-1.22.65-1.87.9a.08.08 0 0 0-.04.1c.36.7.77 1.36 1.22 1.99a.08.08 0 0 0 .09.03 19.84 19.84 0 0 0 6-3.03.08.08 0 0 0 .03-.05c.5-5.18-.84-9.68-3.55-13.66a.06.06 0 0 0-.03-.03ZM8.02 15.33c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.96 2.42-2.16 2.42Zm7.97 0c-1.18 0-2.15-1.08-2.15-2.42 0-1.33.95-2.42 2.15-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.95 2.42-2.16 2.42Z" />
    </svg>
  );
}

export async function DiscordCard({ notice }: { notice?: string }) {
  const config = discordConfig();
  const { profile, supabase } = await getMembershipAccess();
  let link: DiscordLink | null = null;
  let member: DiscordMember | null = null;
  let failed = !config;
  if (config) {
    try {
      link = await readDiscordLink(supabase, profile.id);
      if (link) member = await discordMember(config, link.discord_user_id);
    } catch (error) {
      console.error("Discord access check failed", error);
      failed = true;
    }
  }

  const status = failed
    ? "We couldn’t check Discord right now. Refresh to try again."
    : !link
      ? "Connect your Discord account to join the Sapiens First server."
      : member
        ? `Linked as @${link.discord_username}.`
        : `Linked as @${link.discord_username}, but you’re not in the server yet.`;

  return (
    <section
      aria-labelledby="discord-community"
      className="mt-8 flex flex-col gap-5 border-2 border-ink bg-paper p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
    >
      <div>
        <h2
          id="discord-community"
          className="font-display text-3xl font-extrabold uppercase"
        >
          Meet the movement on Discord
        </h2>
        <div role="status" className="mt-2">
          {(notice && Object.hasOwn(notices, notice) && notices[notice]) ||
            status}
          {link && !failed && (
            <form action={disconnectDiscord} className="ml-2 inline">
              <button
                type="submit"
                className="text-sm underline underline-offset-4 hover:text-coral-dark"
              >
                Disconnect
              </button>
            </form>
          )}
        </div>
      </div>
      {!failed &&
        (member ? (
          <a
            href={config?.community}
            target="_blank"
            rel="noopener noreferrer"
            className={discordButton}
          >
            <DiscordLogo />
            Open Discord
          </a>
        ) : (
          <form action={connectDiscord}>
            <button type="submit" className={discordButton}>
              <DiscordLogo />
              {link ? "Join server" : "Connect Discord"}
            </button>
          </form>
        ))}
    </section>
  );
}
