# Contributing

Thank you for helping. There are two ways to change the site.

## Ask for a change

Open an issue with the **Suggest a change** form. Describe what should change in plain words and add screenshots or the exact wording if you have them. A maintainer will reply and either make the change or help you make it.

## Make it yourself

1. **Fork the repository** and create a branch from `main`. Small fixes do not need an issue first; for bigger ideas, open one so we can agree on the approach.
2. **Make the change** following the guides in `docs/`. [AGENTS.md](AGENTS.md) has the short version of the rules; it applies to people too.
3. **Open a pull request** against `main` and fill in the template. Add screenshots for anything visible.
4. **Review.** Automated checks run, an AI reviewer comments, and a maintainer reviews by hand. Reply to comments and push fixes to the same branch. Only maintainers merge.

Developers can run the same checks locally before opening the pull request:

```bash
npm run format:check && npm run lint && npm test && npm run build && npm run typecheck
```

Keep pull requests small and focused on one thing.

## Common changes

### Add or edit a campaign

Follow [Add a campaign](docs/content.md#add-a-campaign). A new campaign needs an entry in `lib/campaigns.ts` and its slug in `convex/schema.ts`, in the same pull request.

### Change a design

Use the tokens and components in the [design system](docs/design-system.md). If something is missing, propose a new variant on the shared component rather than styling one page by hand. Include before and after screenshots at mobile and desktop widths.

### Fix copy

Edit the text where it lives (see [content](docs/content.md)).

### Backend or database changes

Read [backend](docs/backend.md) first. Backend code and schema changes go in `convex/`; test them with `npx convex dev` on your own development deployment. You do not need production access; the production build deploys Convex when your change is merged.

## Standards

The rules in [AGENTS.md](AGENTS.md) apply to everyone. Accessibility is required: labels, keyboard use, visible focus and contrast.

## Security

Do not open public issues for vulnerabilities. See [SECURITY.md](SECURITY.md).

## Conduct

Everyone taking part follows the [Code of Conduct](CODE_OF_CONDUCT.md).
