# Agent instructions for Sapiens First

This is the public website of Sapiens First: a Next.js 16 App Router site in TypeScript with Tailwind CSS v4, shadcn components and Supabase, deployed on Vercel. Contributions arrive as pull requests and are reviewed by the maintainers.

## Commands

| Task             | Command                |
| ---------------- | ---------------------- |
| Install          | `npm ci`               |
| Develop          | `npm run dev`          |
| Unit tests       | `npm test`             |
| Type check       | `npm run typecheck`    |
| Lint             | `npm run lint`         |
| Format           | `npm run format`       |
| Format check     | `npm run format:check` |
| Production build | `npm run build`        |

Before finishing, run `npm run format:check`, `npm run lint`, `npm test`, `npm run build` and `npm run typecheck` (the build generates the route types the type check needs). CI runs the same checks.

## Read before you work on

| Area                                                         | Guide                                          |
| ------------------------------------------------------------ | ---------------------------------------------- |
| Folders, feature map, rendering, request flow, env vars      | [docs/architecture.md](docs/architecture.md)   |
| UI, styling, tokens, components, accessibility               | [docs/design-system.md](docs/design-system.md) |
| Server Actions, Supabase clients, auth, security, migrations | [docs/backend.md](docs/backend.md)             |
| Campaigns, copy, metadata, images                            | [docs/content.md](docs/content.md)             |
| Atlas data and SQL edits                                     | [docs/database.md](docs/database.md)           |
| Pull request process                                         | [CONTRIBUTING.md](CONTRIBUTING.md)             |

## Rules

- **Design system only.** Use tokens and the components in `components/ui` and `components/shared`. No hex colors, arbitrary values or hand-rolled type sizes in pages. Extend a component variant instead of copying classes.
- **Server first.** Server Components by default; `"use client"` only where state or browser APIs are needed.
- **Public forms** validate input, call `passesBotCheck()`, and write through a Supabase database function. See [backend](docs/backend.md).
- **Data:** Supabase is the source of all data, except `/action`, which stores sign-ups and call logs in Convex (`campaigns/california-must-lead`). A Supabase schema change ships as a migration in the same pull request. Never use the service client where the member's own session works.
- **Secrets** never go in code, logs, URLs or tests.
- **Keep it minimal.** Strict TypeScript with no `any`, no code comments, no tiny helper files, no new dependencies without a clear need. Kebab-case file names.
- **Keep docs true.** If a change makes a guide wrong, update the guide in the same pull request.
- **Tests** live in `scripts/`, one `*.test.ts` file per feature, with shared mocks in `scripts/fakes.ts`. New logic, Server Actions and route handlers get tests in the same pull request.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
