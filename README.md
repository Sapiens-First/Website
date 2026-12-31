# Sapiens First website

The public website of [Sapiens First](https://sapiensfirst.org): campaigns, membership, and the special session campaign. The Atlas of roles and work is in this repository and is not on the public site while it is still in development. Built with Next.js, TypeScript, Tailwind CSS and Convex, deployed on Vercel.

## Quick start

Requires Node.js 24.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. The site runs without any environment variables. Sign-in, forms, and the Atlas code need a Convex deployment: run `npx convex dev` to create your own, or ask a maintainer for access to the development one.

## Checks

```bash
npm run format:check
npm run lint
npm test
npm run build
npm run typecheck
```

Every pull request runs these in CI.

## Documentation

- [Contributing](CONTRIBUTING.md): how to propose a change
- [Architecture](docs/architecture.md): folders, routes, rendering and data flow
- [Design system](docs/design-system.md): tokens, components and frontend rules
- [Backend](docs/backend.md): Convex functions, Server Actions, auth, security, and the Zeffy gift ingest endpoint
- [Content](docs/content.md): campaigns, copy and images
- [Database](docs/database.md): Atlas data and editing

## License

[MIT](LICENSE)
