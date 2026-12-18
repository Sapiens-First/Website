# Sapiens First website

The public website of [Sapiens First](https://sapiensfirst.org): campaigns, membership, the Atlas of our roles and work, and the special session campaign. Built with Next.js, TypeScript, Tailwind CSS and Supabase, deployed on Vercel.

## Quick start

Requires Node.js 24.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. The site runs without any environment variables; Atlas, sign-in and forms need Supabase values, which maintainers provide when a change needs them.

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
- [Backend](docs/backend.md): Server Actions, Supabase, auth and security
- [Content](docs/content.md): campaigns, copy and images
- [Database](docs/database.md): Atlas data and editing

## License

[MIT](LICENSE)
