function connectSources() {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!url) return "'self'";
  const parsed = new URL(url);
  const socket = parsed.protocol === "https:" ? "wss" : "ws";
  return `'self' ${parsed.protocol}//${parsed.host} ${socket}://${parsed.host}`;
}

export function contentSecurityPolicy(frameAncestors: "'self'" | "'none'") {
  const dev = process.env.NODE_ENV === "development";
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self'",
    `connect-src ${connectSources()}`,
    "frame-src https://calendar.google.com https://docs.google.com",
    "form-action 'self' https://accounts.google.com https://discord.com",
    "base-uri 'self'",
    "object-src 'none'",
    `frame-ancestors ${frameAncestors}`,
  ].join("; ");
}
