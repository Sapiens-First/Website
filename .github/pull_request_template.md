## What changed

<!-- In plain words, as if telling another organizer. -->

## Why

<!-- Who asked for it, or link the issue: "Closes #12". -->

## How to check it

<!-- The page(s) to open and what to look for. -->

## Screenshots

<!-- Before and after, on phone and desktop. Skip if nothing visible changed. -->

## Checklist

Tick what applies and delete the sections that do not. If you are unsure about an item, leave it unticked and say so above; a maintainer will help.

### Every pull request

- [ ] The pull request does one thing, and the title says what it is
- [ ] I opened the changed pages, locally or in the preview deployment, and they work
- [ ] The automated checks on this pull request pass (green tick)

### Pages and design

- [ ] Looks right on a phone (about 375px wide) and on a desktop
- [ ] Uses the existing components and colors from the [design system](https://github.com/Sapiens-First/Website/blob/main/docs/design-system.md); nothing is styled by hand
- [ ] Works with a keyboard: every button and link can be reached with Tab and shows a focus outline
- [ ] Images have alt text, or empty alt text if they are decorative

### Text and campaigns

- [ ] Spelling, punctuation and tone match the rest of the site (see [content](https://github.com/Sapiens-First/Website/blob/main/docs/content.md))
- [ ] Names, dates, numbers and links are checked against the source
- [ ] A new campaign follows [Add a campaign](https://github.com/Sapiens-First/Website/blob/main/docs/content.md#add-a-campaign), including its migration
- [ ] A change to the member agreement bumps `AGREEMENT_VERSION` and was agreed with a maintainer

### Code

- [ ] Tests added or updated in `scripts/` for new logic, Server Actions and route handlers
- [ ] Public forms validate input, run the bot check and write through a database function (see [backend](https://github.com/Sapiens-First/Website/blob/main/docs/backend.md))
- [ ] No secrets, personal data or API keys in code, logs or screenshots
- [ ] No new dependency, or the reason for it is explained above
- [ ] Docs in `docs/` are updated if this change makes them wrong

### Database

- [ ] Schema changes ship as a migration in `supabase/migrations`
- [ ] New tables have row-level security, and public writes go through a database function
