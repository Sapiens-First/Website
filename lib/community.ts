export const discord = {
  href: "https://discord.gg/hMazxy59ht",
  label: "Join the Discord",
} as const;

export const join = {
  href: discord.href,
  label: discord.label,
  external: true,
  note: "Free. Meet the movement, find your city, and pick up a task.",
} as const;

export const joinLinkProps = join.external
  ? ({ target: "_blank", rel: "noopener noreferrer" } as const)
  : ({} as const);
