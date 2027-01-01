# Agent instructions for Sapiens First

This is the public website of Sapiens First: a Next.js 16 App Router site in TypeScript with Tailwind CSS v4, shadcn components and Convex, deployed on Vercel. Contributions arrive as pull requests and are reviewed by the maintainers.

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

| Area                                                     | Guide                                                          |
| -------------------------------------------------------- | -------------------------------------------------------------- |
| Folders, feature map, rendering, request flow, env vars  | [docs/architecture.md](docs/architecture.md)                   |
| UI, styling, tokens, components, accessibility           | [docs/design-system.md](docs/design-system.md)                 |
| Convex functions, Server Actions, auth, security, schema | [docs/backend.md](docs/backend.md)                             |
| Campaigns, copy, metadata, images                        | [docs/content.md](docs/content.md)                             |
| Brand pieces: posters, posts, slides, emails, `/brand`   | [the brand skill](.claude/skills/sapiens-first-brand/SKILL.md) |
| Atlas data and edits                                     | [docs/database.md](docs/database.md)                           |
| Pull request process                                     | [CONTRIBUTING.md](CONTRIBUTING.md)                             |

## Rules

- **Design system only.** Use tokens and the components in `components/ui` and `components/shared`. No hex colors, arbitrary values or hand-rolled type sizes in pages. Extend a component variant instead of copying classes.
- **Server first.** Server Components by default; `"use client"` only where state or browser APIs are needed.
- **Public forms** validate input, call `passesBotCheck()`, and write through a Convex mutation that validates again. See [backend](docs/backend.md).
- **Data:** Convex is the source of all data and of sign-in. Backend code lives in `convex/`; a schema change ships in `convex/schema.ts` in the same pull request. Production pushes Convex before it publishes the site, so every Convex change must keep working for the site already live, and build-time code may not use functions the same pull request adds (see [backend](docs/backend.md)). Functions that act for a member read them from the session, never from an argument. Before editing `convex/`, read `node_modules/convex/docs/` for the installed version.
- **Secrets** never go in code, logs, URLs or tests.
- **Keep it minimal.** Strict TypeScript with no `any`, no code comments, no tiny helper files, no new dependencies without a clear need. Kebab-case file names.
- **Keep docs true.** If a change makes a guide wrong, update the guide in the same pull request.
- **Tests** live in `scripts/`, one `*.test.ts` file per feature, with shared mocks in `scripts/fakes.ts` and repo-walking helpers in `scripts/test-utils.ts`. New logic, Server Actions and route handlers get tests in the same pull request. Do not append feature checks to `scripts/site.test.ts`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
